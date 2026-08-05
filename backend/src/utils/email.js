// Swap this out for a real provider: Resend, SendGrid, Postmark, or AWS SES.
// Keeping a single sendEmail() choke point makes it a one-line change later.

async function sendEmail({ to, subject, html }) {
  // const resend = new Resend(process.env.RESEND_API_KEY);
  // await resend.emails.send({ from: "BookVerse <hello@bookverseglobal.com>", to, subject, html });
  console.log(`[email stub] to=${to} subject="${subject}"`);
}

function sendVerificationEmail(to, token) {
  const link = `${process.env.CLIENT_URL}/verify?token=${token}`;
  return sendEmail({
    to, subject: "Verify your BookVerse Global account",
    html: `<p>Welcome to BookVerse Global. Confirm your email to start reading:</p><p><a href="${link}">${link}</a></p>`,
  });
}

function sendResetEmail(to, token) {
  const link = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  return sendEmail({
    to, subject: "Reset your BookVerse Global password",
    html: `<p>Reset your password here (expires in 1 hour):</p><p><a href="${link}">${link}</a></p>`,
  });
}

function sendReceiptEmail(to, payment) {
  return sendEmail({
    to, subject: "You're subscribed — welcome to BookVerse Global",
    html: `<p>Your subscription is active for the next 30 days. Every book, unlimited reading. Enjoy!</p>`,
  });
}

module.exports = { sendEmail, sendVerificationEmail, sendResetEmail, sendReceiptEmail };
