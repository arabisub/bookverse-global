const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { requireAuth, requireActiveSubscription } = require("../middleware/auth.middleware");

const prisma = new PrismaClient();

// GET /api/books?category=&q=&featured=&sort=
router.get("/", async (req, res, next) => {
  try {
    const { category, q, featured, sort } = req.query;
    const where = {
      status: "PUBLISHED",
      ...(category && category !== "All" ? { category: { slug: category } } : {}),
      ...(featured ? { featured: true } : {}),
      ...(q ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { author: { name: { contains: q, mode: "insensitive" } } },
        ],
      } : {}),
    };
    const orderBy =
      sort === "popular" ? { readerCount: "desc" } :
      sort === "rating" ? { rating: "desc" } :
      { createdAt: "desc" };

    const books = await prisma.book.findMany({
      where, orderBy, include: { author: true, category: true },
      take: 60,
    });
    res.json(books);
  } catch (err) { next(err); }
});

// GET /api/books/:id  — public preview: metadata + first 2 paragraphs only
router.get("/:id", async (req, res, next) => {
  try {
    const book = await prisma.book.findUnique({
      where: { id: req.params.id },
      include: { author: true, category: true },
    });
    if (!book || book.status !== "PUBLISHED") return res.status(404).json({ error: "Book not found." });

    // NOTE: full manuscript text should be stored separately (e.g. S3) and only
    // the first two paragraphs fetched here for the public preview endpoint.
    res.json({ ...book, previewOnly: true });
  } catch (err) { next(err); }
});

// GET /api/books/:id/read — full content, subscribers only
router.get(
  "/:id/read",
  requireAuth,
  requireActiveSubscription(prisma),
  async (req, res, next) => {
    try {
      const book = await prisma.book.findUnique({ where: { id: req.params.id } });
      if (!book) return res.status(404).json({ error: "Book not found." });

      await prisma.readingHistory.create({ data: { userId: req.user.id, bookId: book.id } });
      await prisma.book.update({ where: { id: book.id }, data: { readerCount: { increment: 1 } } });

      // In production: stream the signed S3/Cloudinary URL for the protected
      // PDF/EPUB rather than raw file contents, and set download headers
      // according to book.downloadable.
      res.json({ fileUrlPdf: book.fileUrlPdf, fileUrlEpub: book.fileUrlEpub, downloadable: book.downloadable });
    } catch (err) { next(err); }
  }
);

// POST /api/books/:id/favorite
router.post("/:id/favorite", requireAuth, async (req, res, next) => {
  try {
    await prisma.favorite.upsert({
      where: { userId_bookId: { userId: req.user.id, bookId: req.params.id } },
      update: {},
      create: { userId: req.user.id, bookId: req.params.id },
    });
    res.json({ message: "Added to favorites." });
  } catch (err) { next(err); }
});

// POST /api/books/:id/progress  { percentage, lastPage }
router.post("/:id/progress", requireAuth, async (req, res, next) => {
  try {
    const { percentage, lastPage } = req.body;
    const progress = await prisma.readingProgress.upsert({
      where: { userId_bookId: { userId: req.user.id, bookId: req.params.id } },
      update: { percentage, lastPage },
      create: { userId: req.user.id, bookId: req.params.id, percentage, lastPage },
    });
    res.json(progress);
  } catch (err) { next(err); }
});

module.exports = router;
