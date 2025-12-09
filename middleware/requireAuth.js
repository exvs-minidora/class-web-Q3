module.exports = function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    const nextUrl = encodeURIComponent(req.originalUrl || '/dashboard');
    return res.redirect(`/auth/login?next=${nextUrl}`);
  }
  return next();
};
