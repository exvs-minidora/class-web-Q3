var express = require('express');

var router = express.Router();

router.get('/new', function(req, res) {
  res.render('items/form', {
    title: '新規追加',
    item: {
      event: '',
      amount: '',
      type: 'income',
      memo: '',
      createdAt: new Date()
    },
    action: '/items',
    method: 'POST',
    submitText: '追加する'
  });
});

router.post('/', async function(req, res, next) {
  const prisma = req.prisma;
  const userId = req.session.user.id;
  const { event, amount, type, memo, date } = req.body;

  const parsedAmount = parseInt(amount, 10);
  if (!parsedAmount || !type) {
    return res.redirect('/dashboard');
  }

  try {
    const createdAt = date ? new Date(date) : new Date();
    await prisma.item.create({
      data: {
        event,
        amount: parsedAmount,
        type: type === 'expense' ? 'expense' : 'income',
        memo: memo || null,
        createdAt,
        userid: userId
      }
    });
    res.redirect('/dashboard');
  } catch (err) {
    next(err);
  }
});

router.get('/detail', async function(req, res, next) {
  const prisma = req.prisma;
  const userId = req.session.user.id;
  const itemId = parseInt(req.query.id, 10);

  if (!itemId) {
    return res.redirect('/dashboard');
  }

  try {
    const item = await prisma.item.findFirst({
      where: { id: itemId, userid: userId }
    });
    if (!item) {
      return res.redirect('/dashboard');
    }
    res.render('items/detail', { title: '詳細', item });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/edit', async function(req, res, next) {
  const prisma = req.prisma;
  const userId = req.session.user.id;
  const itemId = parseInt(req.params.id, 10);

  try {
    const item = await prisma.item.findFirst({
      where: { id: itemId, userid: userId }
    });
    if (!item) {
      return res.redirect('/dashboard');
    }

    res.render('items/form', {
      title: '編集',
      item,
      action: `/items/${itemId}/edit`,
      method: 'POST',
      submitText: '更新する'
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/edit', async function(req, res, next) {
  const prisma = req.prisma;
  const userId = req.session.user.id;
  const itemId = parseInt(req.params.id, 10);
  const { event, amount, type, memo, date } = req.body;
  const parsedAmount = parseInt(amount, 10);

  if (!parsedAmount || !type) {
    return res.redirect('/dashboard');
  }

  try {
    const createdAt = date ? new Date(date) : undefined;
    await prisma.item.updateMany({
      where: { id: itemId, userid: userId },
      data: {
        event,
        amount: parsedAmount,
        type: type === 'expense' ? 'expense' : 'income',
        memo: memo || null,
        ...(createdAt ? { createdAt } : {})
      }
    });
    res.redirect('/dashboard');
  } catch (err) {
    next(err);
  }
});

router.post('/:id/delete', async function(req, res, next) {
  const prisma = req.prisma;
  const userId = req.session.user.id;
  const itemId = parseInt(req.params.id, 10);

  try {
    await prisma.item.deleteMany({ where: { id: itemId, userid: userId } });
    res.redirect('/dashboard');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
