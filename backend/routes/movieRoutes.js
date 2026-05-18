const express = require('express');
const router = express.Router();
const {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  addShowTime,
} = require('../controllers/movieController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getAllMovies);
router.get('/:id', getMovieById);

// Admin-only protected routes
router.post('/', protect, admin, upload.single('poster'), createMovie);
router.put('/:id', protect, admin, upload.single('poster'), updateMovie);
router.delete('/:id', protect, admin, deleteMovie);
router.post('/:id/shows', protect, admin, addShowTime);

module.exports = router;
