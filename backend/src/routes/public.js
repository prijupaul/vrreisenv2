const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const OFFER_SELECT = {
  id: true, title: true, badge: true, contentType: true,
  textContent: true, imageUrl: true, imageAlt: true, videoUrl: true,
  clickAction: true, clickUrl: true, price: true, currency: true, sortOrder: true,
};

router.get('/sections', async (req, res) => {
  try {
    const sections = await prisma.section.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true, title: true, displayFormat: true,
        offers: {
          where: { status: 'PUBLISHED' },
          orderBy: { sortOrder: 'asc' },
          select: OFFER_SELECT,
        },
      },
    });
    res.json({ sections });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load sections.' });
  }
});

router.get('/preview/section/:token', async (req, res) => {
  try {
    const section = await prisma.section.findUnique({
      where: { previewToken: req.params.token },
      include: { offers: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!section) return res.status(404).json({ error: 'Not found.' });
    res.render('section-preview', { section, isAdmin: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load preview.' });
  }
});

router.get('/preview/offer/:token', async (req, res) => {
  try {
    const offer = await prisma.offer.findUnique({
      where: { previewToken: req.params.token },
      include: { section: true },
    });
    if (!offer) return res.status(404).json({ error: 'Not found.' });
    res.render('offer-preview', { offer, section: offer.section, isAdmin: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load preview.' });
  }
});

module.exports = router;
