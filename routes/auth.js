const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('username').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 })
  ],
  authController.register
);

router.post('/login', authController.login);

router.post('/logout', authenticate, authController.logout);

router.delete('/delete', authenticate, authController.deleteAccount);

router.get('/users', authenticate, requireRole('admin'), authController.getAllUsers);

module.exports = router;
