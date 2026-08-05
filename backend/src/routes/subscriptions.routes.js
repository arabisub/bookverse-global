const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { requireAuth } = require("../middleware/auth.middleware");

const prisma = new PrismaClient();

// GET /api/subscriptions/me — current subscription status
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const sub = await prisma.subscription.findFirst({
      where: { userId: req.user.id },
      orderBy: { endDate: "desc" },
    });
    if (!sub) return res.json({ active: false });

    const active = sub.status === "ACTIVE" && sub.endDate > new Date();
    res.json({ active, endDate: sub.endDate, autoRenew: sub.autoRenew });
  } catch (err) { next(err); }
});

// POST /api/subscriptions/cancel — turns off auto-renew, keeps access until endDate
router.post("/cancel", requireAuth, async (req, res, next) => {
  try {
    const sub = await prisma.subscription.findFirst({
      where: { userId: req.user.id, status: "ACTIVE" },
      orderBy: { endDate: "desc" },
    });
    if (!sub) return res.status(404).json({ error: "No active subscription found." });

    await prisma.subscription.update({ where: { id: sub.id }, data: { autoRenew: false } });
    res.json({ message: "Auto-renew turned off. Access continues until your period ends." });
  } catch (err) { next(err); }
});

module.exports = router;
