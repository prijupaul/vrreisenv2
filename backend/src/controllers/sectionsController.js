const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const list = async (req, res) => {
  const sections = await prisma.section.findMany({
    orderBy: { sortOrder: 'asc' },
    include: {
      offers: { orderBy: { sortOrder: 'asc' } },
    },
  });
  res.render('dashboard', { sections, admin: req.admin });
};

const newForm = (req, res) => {
  res.render('section-form', { section: null, admin: req.admin, error: null });
};

const create = async (req, res) => {
  const { title, displayFormat, sortOrder } = req.body;
  if (!title?.trim()) {
    return res.render('section-form', { section: null, admin: req.admin, error: 'Title is required.' });
  }
  await prisma.section.create({
    data: {
      title: title.trim(),
      displayFormat: displayFormat || 'LIST',
      sortOrder: parseInt(sortOrder, 10) || 0,
    },
  });
  res.redirect('/admin');
};

const editForm = async (req, res) => {
  const section = await prisma.section.findUnique({ where: { id: req.params.id } });
  if (!section) return res.redirect('/admin');
  res.render('section-form', { section, admin: req.admin, error: null });
};

const update = async (req, res) => {
  const { title, displayFormat, sortOrder } = req.body;
  if (!title?.trim()) {
    const section = await prisma.section.findUnique({ where: { id: req.params.id } });
    return res.render('section-form', { section, admin: req.admin, error: 'Title is required.' });
  }
  await prisma.section.update({
    where: { id: req.params.id },
    data: {
      title: title.trim(),
      displayFormat: displayFormat || 'LIST',
      sortOrder: parseInt(sortOrder, 10) || 0,
    },
  });
  res.redirect('/admin');
};

const publish = async (req, res) => {
  await prisma.section.update({
    where: { id: req.params.id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
  });
  res.redirect('/admin');
};

const unpublish = async (req, res) => {
  await prisma.section.update({
    where: { id: req.params.id },
    data: { status: 'DRAFT', publishedAt: null },
  });
  res.redirect('/admin');
};

const remove = async (req, res) => {
  await prisma.section.delete({ where: { id: req.params.id } });
  res.redirect('/admin');
};

const preview = async (req, res) => {
  const section = await prisma.section.findUnique({
    where: { id: req.params.id },
    include: { offers: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!section) return res.redirect('/admin');
  res.render('section-preview', { section, isAdmin: true });
};

const reorder = async (req, res) => {
  const { ids } = req.body; // array of section IDs in new order
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
  await Promise.all(
    ids.map((id, index) => prisma.section.update({ where: { id }, data: { sortOrder: index } }))
  );
  res.json({ ok: true });
};

module.exports = { list, newForm, create, editForm, update, publish, unpublish, remove, preview, reorder };
