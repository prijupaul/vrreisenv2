const express = require('express');
const router = express.Router();
const { loginForm, login, logout } = require('../controllers/authController');

router.get('/admin/login', loginForm);
router.post('/admin/login', login);
router.post('/admin/logout', logout);

module.exports = router;
