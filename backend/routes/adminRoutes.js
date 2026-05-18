const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getBookingReports,
  createUserOrAdmin,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Admin protected routes
router.get('/users', protect, admin, getAllUsers);
router.post('/users', protect, admin, createUserOrAdmin);
router.get('/dashboard', protect, admin, getBookingReports);

module.exports = router;
