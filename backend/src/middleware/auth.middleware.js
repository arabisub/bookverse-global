const jwt = require("jsonwebtoken");

/** Verifies the JWT and attaches `req.user`. */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Sign in required." });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Session expired. Please sign in again." });
  }
}

/** Restricts a route to one or more roles, e.g. requireRole("ADMIN","SUPERADMIN"). */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You don't have access to this." });
    }
    next();
  };
}

/** Checks the user has an ACTIVE subscription before serving full book content. */
async function requireActiveSubscription(prisma) {
  return async (req, res, next) => {
    const sub = await prisma.subscription.findFirst({
      where: { userId: req.user.id, status: "ACTIVE", endDate: { gt: new Date() } },
      orderBy: { endDate: "desc" },
    });
    if (!sub) {
      return res.status(402).json({ error: "An active subscription is required to read this book." });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole, requireActiveSubscription };
