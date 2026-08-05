const router = require("express").Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { PrismaClient } = require("@prisma/client");
const { sendVerificationEmail, sendResetEmail } = require("../utils/email");

const prisma = new PrismaClient();

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { email, password, name, country } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    const verifyToken = crypto.randomBytes(32).toString("hex");

    const user = await prisma.user.create({
      data: { email, passwordHash, name, country, verifyToken },
    });

    await sendVerificationEmail(user.email, verifyToken);
    res.status(201).json({ message: "Account created. Check your email to verify." });
  } catch (err) { next(err); }
});

// GET /api/auth/verify/:token
router.get("/verify/:token", async (req, res, next) => {
  try {
    const user = await prisma.user.findFirst({ where: { verifyToken: req.params.token } });
    if (!user) return res.status(400).json({ error: "Invalid or expired verification link." });

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, verifyToken: null },
    });
    res.json({ message: "Email verified. You can now sign in." });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Incorrect email or password." });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Incorrect email or password." });
    if (!user.emailVerified) return res.status(403).json({ error: "Please verify your email first." });

    res.json({ token: signToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
});

// POST /api/auth/google  { idToken }  — verify with Google's tokeninfo endpoint in production
router.post("/google", async (req, res, next) => {
  try {
    // TODO: verify req.body.idToken with google-auth-library, extract email/sub/name
    res.status(501).json({ error: "Google login: wire up google-auth-library verification here." });
  } catch (err) { next(err); }
});

// POST /api/auth/apple  { identityToken }
router.post("/apple", async (req, res, next) => {
  try {
    // TODO: verify Apple identityToken (JWT signed by Apple) using apple-signin-auth
    res.status(501).json({ error: "Apple login: wire up apple-signin-auth verification here." });
  } catch (err) { next(err); }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    // Always respond the same way to avoid leaking which emails are registered
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken, resetTokenExp: new Date(Date.now() + 60 * 60 * 1000) },
      });
      await sendResetEmail(user.email, resetToken);
    }
    res.json({ message: "If that email exists, a reset link has been sent." });
  } catch (err) { next(err); }
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const user = await prisma.user.findFirst({
      where: { resetToken: token, resetTokenExp: { gt: new Date() } },
    });
    if (!user) return res.status(400).json({ error: "Invalid or expired reset link." });

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExp: null },
    });
    res.json({ message: "Password updated. You can now sign in." });
  } catch (err) { next(err); }
});

module.exports = router;
