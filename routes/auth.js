var express = require('express');
var bcrypt = require('bcryptjs');

var router = express.Router();

router.get('/login', async function(req, res) {
  const { error, next: nextUrl } = req.query;
  res.render('auth/login', { title: 'ログイン', error, nextUrl: nextUrl || '' });
});

router.post('/login', async function(req, res, next) {
  const prisma = req.prisma;
  const { email, password } = req.body;
  const nextUrl = req.query.next || req.body.next || '/dashboard';

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.redirect(`/auth/login?error=${encodeURIComponent('メールアドレスまたはパスワードが正しくありません。')}`);
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.redirect(`/auth/login?error=${encodeURIComponent('メールアドレスまたはパスワードが正しくありません。')}`);
    }

    req.session.user = { id: user.id, email: user.email };
    return res.redirect(nextUrl || '/dashboard');
  } catch (err) {
    return next(err);
  }
});

router.get('/register', async function(req, res) {
  const { error } = req.query;
  res.render('auth/register', { title: '新規登録', error });
});

router.post('/register', async function(req, res, next) {
  const prisma = req.prisma;
  const { email, password } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.redirect(`/auth/register?error=${encodeURIComponent('このメールアドレスは既に登録されています。')}`);
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed }
    });

    req.session.user = { id: user.id, email: user.email };
    return res.redirect('/dashboard');
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', function(req, res) {
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
});

module.exports = router;
