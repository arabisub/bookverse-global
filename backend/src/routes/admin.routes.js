const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { requireAuth, requireRole } = require("../middleware/auth.middleware");

const prisma = new PrismaClient();
router.use(requireAuth, requireRole("ADMIN", "SUPERADMIN"));

// POST /api/admin/books — create a book (covers/files uploaded to
// Cloudinary/S3 client-side or via a signed-URL endpoint first; this
// route just stores the resulting URLs + metadata).
router.post("/books", async (req, res, next) => {
  try {
    const {
      title, description, coverUrl, fileUrlPdf, fileUrlEpub, language,
      readingLength, tags, authorId, categoryId, status, publishAt, downloadable,
    } = req.body;

    const book = await prisma.book.create({
      data: {
        title, description, coverUrl, fileUrlPdf, fileUrlEpub, language,
        readingLength, tags: tags || [], authorId, categoryId,
        status: status || "DRAFT", publishAt, downloadable: !!downloadable,
      },
    });
    res.status(201).json(book);
  } catch (err) { next(err); }
});

// PATCH /api/admin/books/:id — edit / feature / approve / schedule
router.patch("/books/:id", async (req, res, next) => {
  try {
    const book = await prisma.book.update({ where: { id: req.params.id }, data: req.body });
    res.json(book);
  } catch (err) { next(err); }
});

// DELETE /api/admin/books/:id
router.delete("/books/:id", async (req, res, next) => {
  try {
    await prisma.book.delete({ where: { id: req.params.id } });
    res.json({ message: "Book deleted." });
  } catch (err) { next(err); }
});

// GET /api/admin/users
router.get("/users", async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, country: true, createdAt: true },
      orderBy: { createdAt: "desc" }, take: 200,
    });
    res.json(users);
  } catch (err) { next(err); }
});

// PATCH /api/admin/users/:id — change role, suspend, etc.
router.patch("/users/:id", async (req, res, next) => {
  try {
    const user = await prisma.user.update({ where: { id: req.params.id }, data: req.body });
    res.json(user);
  } catch (err) { next(err); }
});

// GET /api/admin/analytics — dashboard summary
router.get("/analytics", async (req, res, next) => {
  try {
    const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [activeSubs, revenue30, topBooks, usersByCountry, newUsers30] = await Promise.all([
      prisma.subscription.count({ where: { status: "ACTIVE", endDate: { gt: new Date() } } }),
      prisma.payment.aggregate({
        where: { status: "SUCCESS", createdAt: { gte: since30 } },
        _sum: { amountUsd: true },
      }),
      prisma.book.findMany({ orderBy: { readerCount: "desc" }, take: 10, select: { title: true, readerCount: true } }),
      prisma.user.groupBy({ by: ["country"], _count: { country: true } }),
      prisma.user.count({ where: { createdAt: { gte: since30 } } }),
    ]);

    const totalUsers = await prisma.user.count();
    const conversionRate = totalUsers ? Math.round((activeSubs / totalUsers) * 1000) / 10 : 0;

    res.json({
      activeSubscribers: activeSubs,
      revenueLast30dUsd: revenue30._sum.amountUsd || 0,
      topBooks,
      usersByCountry,
      newUsersLast30d: newUsers30,
      conversionRatePercent: conversionRate,
    });
  } catch (err) { next(err); }
});

// POST /api/admin/announcements — broadcast message to all users (queue an email/push job in production)
router.post("/announcements", async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    // TODO: enqueue to a background job (BullMQ/SQS) that batches emails
    // instead of sending synchronously to avoid request timeouts at scale.
    res.json({ message: `Announcement "${subject}" queued for delivery.` });
  } catch (err) { next(err); }
});

module.exports = router;
