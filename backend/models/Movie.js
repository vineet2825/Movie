const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
  date: {
    type: String, // format YYYY-MM-DD
    required: true,
  },
  time: {
    type: String, // format HH:MM or 12-hour format e.g. "06:30 PM"
    required: true,
  },
  bookedSeats: {
    type: [String], // Array of booked seats e.g., ["A1", "B4"]
    default: [],
  }
});

const movieSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a movie name'],
      trim: true,
    },
    poster: {
      type: String, // Path to stored poster image
      default: '/uploads/default-poster.jpg',
    },
    genre: {
      type: String,
      required: [true, 'Please add a genre'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    duration: {
      type: Number, // in minutes
      required: [true, 'Please add duration in minutes'],
    },
    releaseDate: {
      type: Date,
      required: [true, 'Please add a release date'],
    },
    totalSeats: {
      type: Number,
      default: 60, // Standard seat count (e.g. Rows A-F, 10 seats each)
    },
    shows: {
      type: [showSchema],
      default: [],
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
