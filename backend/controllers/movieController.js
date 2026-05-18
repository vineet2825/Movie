const Movie = require('../models/Movie');

// @desc    Get all movies (supports filtering, search, pagination)
// @route   GET /api/movies
// @access  Public
const getAllMovies = async (req, res) => {
  try {
    const { genre, search, page = 1, limit = 8 } = req.query;

    const query = {};

    // Filter by genre
    if (genre && genre !== 'All') {
      query.genre = { $regex: genre, $options: 'i' };
    }

    // Filter by search query (name)
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const count = await Movie.countDocuments(query);
    
    const movies = await Movie.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      movies,
      page: Number(page),
      pages: Math.ceil(count / Number(limit)),
      total: count,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single movie details
// @route   GET /api/movies/:id
// @access  Public
const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    res.status(200).json({ success: true, movie });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new movie
// @route   POST /api/movies
// @access  Private/Admin
const createMovie = async (req, res) => {
  try {
    const { name, genre, description, duration, releaseDate, totalSeats, shows } = req.body;

    if (!name || !genre || !description || !duration || !releaseDate) {
      return res.status(400).json({ success: false, message: 'Please add all required fields' });
    }

    let poster = '/uploads/default-poster.jpg';
    if (req.file) {
      poster = `/uploads/${req.file.filename}`;
    }

    // Parse shows if passed as a JSON string
    let parsedShows = [];
    if (shows) {
      try {
        parsedShows = typeof shows === 'string' ? JSON.parse(shows) : shows;
      } catch (err) {
        console.error('Error parsing shows', err);
      }
    }

    const movie = new Movie({
      name,
      genre,
      description,
      duration,
      releaseDate,
      totalSeats: totalSeats || 60,
      poster,
      shows: parsedShows,
    });

    const createdMovie = await movie.save();
    res.status(201).json({ success: true, movie: createdMovie });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update an existing movie
// @route   PUT /api/movies/:id
// @access  Private/Admin
const updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    const { name, genre, description, duration, releaseDate, totalSeats, shows } = req.body;

    movie.name = name || movie.name;
    movie.genre = genre || movie.genre;
    movie.description = description || movie.description;
    movie.duration = duration || movie.duration;
    movie.releaseDate = releaseDate || movie.releaseDate;
    movie.totalSeats = totalSeats || movie.totalSeats;

    if (req.file) {
      movie.poster = `/uploads/${req.file.filename}`;
    }

    if (shows) {
      try {
        movie.shows = typeof shows === 'string' ? JSON.parse(shows) : shows;
      } catch (err) {
        console.error('Error parsing shows', err);
      }
    }

    const updatedMovie = await movie.save();
    res.status(200).json({ success: true, movie: updatedMovie });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a movie
// @route   DELETE /api/movies/:id
// @access  Private/Admin
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    await Movie.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Movie removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add showtime to a movie
// @route   POST /api/movies/:id/shows
// @access  Private/Admin
const addShowTime = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    const { date, time } = req.body;

    if (!date || !time) {
      return res.status(400).json({ success: false, message: 'Please add date and time' });
    }

    movie.shows.push({
      date,
      time,
      bookedSeats: [],
    });

    await movie.save();
    res.status(200).json({ success: true, movie });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  addShowTime,
};
