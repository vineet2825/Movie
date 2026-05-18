const Booking = require('../models/Booking');
const Movie = require('../models/Movie');

// @desc    Book a ticket (reserve seats)
// @route   POST /api/bookings
// @access  Private
const bookTicket = async (req, res) => {
  try {
    const { movieId, showDate, showTime, seats, totalPrice } = req.body;

    if (!movieId || !showDate || !showTime || !seats || !seats.length || !totalPrice) {
      return res.status(400).json({ success: false, message: 'Please provide all booking details' });
    }

    // Find the movie
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    // Find the specific show
    const show = movie.shows.find(
      (s) => s.date === showDate && s.time === showTime
    );

    if (!show) {
      return res.status(404).json({ success: false, message: 'Selected show timing not found for this movie' });
    }

    // Check if any of the selected seats are already booked
    const doubleBooked = seats.filter((seat) => show.bookedSeats.includes(seat));
    if (doubleBooked.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Seats ${doubleBooked.join(', ')} are already booked. Please choose other seats.`,
      });
    }

    // Reserve seats: add them to bookedSeats
    show.bookedSeats.push(...seats);
    await movie.save();

    // Generate unique Ticket ID
    const ticketId = `CB-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;

    // Create the booking
    const booking = new Booking({
      user: req.user.id,
      movie: movieId,
      showDate,
      showTime,
      seats,
      totalPrice,
      ticketId,
      status: 'confirmed',
    });

    const savedBooking = await booking.save();
    
    // Populate movie details to return complete booking
    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('movie', 'name poster genre duration')
      .populate('user', 'name email');

    res.status(201).json({ success: true, booking: populatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get bookings of the logged-in user
// @route   GET /api/bookings/my-bookings
// @access  Private
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('movie', 'name poster genre duration')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ensure the booking belongs to the user OR is an admin
    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
    }

    // Find the movie and remove booked seats from showtime
    const movie = await Movie.findById(booking.movie);
    if (movie) {
      const show = movie.shows.find(
        (s) => s.date === booking.showDate && s.time === booking.showTime
      );

      if (show) {
        // Filter out the seats that were booked
        show.bookedSeats = show.bookedSeats.filter(
          (seat) => !booking.seats.includes(seat)
        );
        await movie.save();
      }
    }

    booking.status = 'cancelled';
    const updatedBooking = await booking.save();

    res.status(200).json({ success: true, booking: updatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  bookTicket,
  getUserBookings,
  cancelBooking,
};
