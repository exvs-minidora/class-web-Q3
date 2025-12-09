var express = require('express');

var router = express.Router();

router.get('/', async function(req, res, next) {
  const prisma = req.prisma;
  const userId = req.session.user.id;
  const typeFilter = (req.query.type || 'all').toLowerCase();
  const startDate = req.query.startDate;
  const endDate = req.query.endDate;

  const where = { userid: userId };
  if (typeFilter === 'income' || typeFilter === 'expense') {
    where.type = { equals: typeFilter, mode: 'insensitive' };
  }
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }

  try {
    const items = await prisma.item.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });

    const totals = items.reduce(
      (acc, item) => {
        const normalizedType = (item.type || '').toLowerCase();
        if (normalizedType === 'income') {
          acc.income += item.amount;
        } else if (normalizedType === 'expense') {
          acc.expense += item.amount;
        }
        return acc;
      },
      { income: 0, expense: 0 }
    );

    const balance = totals.income - totals.expense;

    res.render('dashboard', {
      title: 'ダッシュボード',
      items,
      totals,
      balance,
      filters: {
        type: typeFilter,
        startDate: startDate || '',
        endDate: endDate || ''
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
