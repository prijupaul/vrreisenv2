const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const oc = require('../controllers/offersController');

router.use(requireAuth);

router.get('/sections/:sectionId/offers/new', oc.newForm);
router.post('/sections/:sectionId/offers', oc.create);
router.get('/offers/:id/edit', oc.editForm);
router.post('/offers/:id', oc.update);
router.post('/offers/:id/publish', oc.publish);
router.post('/offers/:id/unpublish', oc.unpublish);
router.post('/offers/:id/delete', oc.remove);
router.get('/offers/:id/preview', oc.preview);
router.post('/sections/:sectionId/offers/reorder', oc.reorder);

module.exports = router;
