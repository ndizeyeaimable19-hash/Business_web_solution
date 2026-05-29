/**
 * Auth Routes
 * /api/auth
 */

const express = require('express');
const router = express.Router();
const { register, login, logout, getMe, checkSession, requestOtp, verifyOtpAndReset } = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const { validateLogin, validateRegister } = require('../middleware/validationMiddleware');

router.post('/register',        validateRegister, register);
router.post('/login',           validateLogin,    login);
router.post('/logout',          isAuthenticated,  logout);
router.get('/me',               isAuthenticated,  getMe);
router.get('/check',                              checkSession);
router.post('/forgot-password',                   requestOtp);
router.post('/reset-password',                    verifyOtpAndReset);

module.exports = router;
