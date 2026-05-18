const User = require('../models/User');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard metrics & analytics reports
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getBookingReports = async (req, res) => {
  try {
    const totalBookingsCount = await Booking.countDocuments();
    const totalUsersCount = await User.countDocuments({ role: 'user' });
    const totalMoviesCount = await Movie.countDocuments();

    // Calculate total revenue from confirmed bookings
    const confirmedBookings = await Booking.find({ status: 'confirmed' });
    const totalRevenue = confirmedBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);

    // Get all bookings with populated details
    const allBookings = await Booking.find({})
      .populate('user', 'name email')
      .populate('movie', 'name poster genre')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      analytics: {
        totalBookings: totalBookingsCount,
        totalUsers: totalUsersCount,
        totalMovies: totalMoviesCount,
        totalRevenue: totalRevenue,
      },
      bookings: allBookings,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new user or admin (Admin Only)
// @route   POST /api/admin/users
// @access  Private/Admin
const createUserOrAdmin = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please add all fields' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getBookingReports,
  createUserOrAdmin,
};
