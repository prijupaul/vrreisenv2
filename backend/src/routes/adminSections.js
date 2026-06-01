const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const sc = require('../controllers/sectionsController');

router.use(requireAuth);

router.get('/', sc.list);
router.get('/sections/new', sc.newForm);
router.post('/sections', sc.create);
router.get('/sections/:id/edit', sc.editForm);
router.post('/sections/:id', sc.update);
router.post('/sections/:id/publish', sc.publish);
router.post('/sections/:id/unpublish', sc.unpublish);
router.post('/sections/:id/delete', sc.remove);
router.get('/sections/:id/preview', sc.preview);
router.post('/sections/reorder', sc.reorder);

module.exports = router;
