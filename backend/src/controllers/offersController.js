const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const newForm = async (req, res) => {
  const section = await prisma.section.findUnique({ where: { id: req.params.sectionId } });
  if (!section) return res.redirect('/admin');
  res.render('offer-form', { offer: null, section, admin: req.admin, error: null });
};

const create = async (req, res) => {
  const { sectionId } = req.params;
  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) return res.redirect('/admin');

  const data = buildOfferData(req.body);
  if (!data.title) {
    return res.render('offer-form', { offer: null, section, admin: req.admin, error: 'Title is required.' });
  }

  await prisma.offer.create({ data: { ...data, sectionId } });
  res.redirect('/admin');
};

const editForm = async (req, res) => {
  const offer = await prisma.offer.findUnique({
    where: { id: req.params.id },
    include: { section: true },
  });
  if (!offer) return res.redirect('/admin');
  res.render('offer-form', { offer, section: offer.section, admin: req.admin, error: null });
};

const update = async (req, res) => {
  const offer = await prisma.offer.findUnique({
    where: { id: req.params.id },
    include: { section: true },
  });
  if (!offer) return res.redirect('/admin');

  const data = buildOfferData(req.body);
  if (!data.title) {
    return res.render('offer-form', { offer, section: offer.section, admin: req.admin, error: 'Title is required.' });
  }

  await prisma.offer.update({ where: { id: req.params.id }, data });
  res.redirect('/admin');
};

const publish = async (req, res) => {
  await prisma.offer.update({
    where: { id: req.params.id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
  });
  res.redirect('/admin');
};

const unpublish = async (req, res) => {
  await prisma.offer.update({
    where: { id: req.params.id },
    data: { status: 'DRAFT', publishedAt: null },
  });
  res.redirect('/admin');
};

const remove = async (req, res) => {
  await prisma.offer.delete({ where: { id: req.params.id } });
  res.redirect('/admin');
};

const preview = async (req, res) => {
  const offer = await prisma.offer.findUnique({
    where: { id: req.params.id },
    include: { section: true },
  });
  if (!offer) return res.redirect('/admin');
  res.render('offer-preview', { offer, section: offer.section, isAdmin: true });
};

const reorder = async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
  await Promise.all(
    ids.map((id, index) => prisma.offer.update({ where: { id }, data: { sortOrder: index } }))
  );
  res.json({ ok: true });
};

function buildOfferData(body) {
  const {
    title, badge, contentType, textContent, imageUrl, imageAlt,
    videoUrl, clickAction, clickUrl, price, currency, sortOrder,
  } = body;

  return {
    title: title?.trim() || '',
    badge: badge?.trim() || null,
    contentType: contentType || 'TEXT',
    textContent: textContent?.trim() || null,
    imageUrl: imageUrl?.trim() || null,
    imageAlt: imageAlt?.trim() || null,
    videoUrl: videoUrl?.trim() || null,
    clickAction: clickAction || 'CONTACT_FORM',
    clickUrl: clickAction === 'EXTERNAL_URL' ? (clickUrl?.trim() || null) : null,
    price: price ? parseInt(price, 10) : null,
    currency: currency || 'EUR',
    sortOrder: parseInt(sortOrder, 10) || 0,
  };
}

module.exports = { newForm, create, editForm, update, publish, unpublish, remove, preview, reorder };
