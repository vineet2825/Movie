import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getPosterUrl } from '../components/MovieCard';
import SeatMap from '../components/SeatMap';
import { Clock, Tag, Calendar, User, ShoppingBag, CreditCard, ChevronRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  // Booking States
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [ticketPrice] = useState(250); // Standard ticket price in Rupees
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/movies/${id}`);
        if (res.data.success) {
          setMovie(res.data.movie);

          // Auto select first date and time if shows exist
          const shows = res.data.movie.shows || [];
          if (shows.length > 0) {
            setSelectedDate(shows[0].date);
            setSelectedTime(shows[0].time);
          }
        }
      } catch (error) {
        console.error('Error fetching movie details:', error);
        toast.error('Failed to load movie details');
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-dark">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-red"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Movie Not Found</h2>
        <Link to="/" className="text-brand-red hover:underline">Back to Home</Link>
      </div>
    );
  }

  // Get unique dates
  const uniqueDates = [...new Set(movie.shows.map((s) => s.date))];

  // Get times for the selected date
  const availableTimes = movie.shows
    .filter((s) => s.date === selectedDate)
    .map((s) => s.time);

  // Find the selected showtime to pull bookedSeats
  const selectedShow = movie.shows.find(
    (s) => s.date === selectedDate && s.time === selectedTime
  );
  const bookedSeats = selectedShow ? selectedShow.bookedSeats : [];

  // Toggle seat in selection array
  const handleSeatClick = (seatId) => {
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatId));
    } else {
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const handleBookTickets = async () => {
    if (!user) {
      toast.error('Please login first to book tickets.');
      return navigate('/login');
    }

    if (!selectedDate || !selectedTime) {
      return toast.error('Please select show date and time');
    }

    if (!selectedSeats.length) {
      return toast.error('Please select at least one seat');
    }

    const totalPrice = selectedSeats.length * ticketPrice;

    try {
      const res = await API.post('/bookings', {
        movieId: movie._id,
        showDate: selectedDate,
        showTime: selectedTime,
        seats: selectedSeats,
        totalPrice,
      });

      if (res.data.success) {
        setCreatedBooking(res.data.booking);
        setBookingSuccess(true);
        toast.success('Tickets booked successfully!');
        
        // Refresh local movie shows state to show booked seats immediately
        const updatedShows = movie.shows.map((show) => {
          if (show.date === selectedDate && show.time === selectedTime) {
            return {
              ...show,
              bookedSeats: [...show.bookedSeats, ...selectedSeats],
            };
          }
          return show;
        });
        setMovie({ ...movie, shows: updatedShows });
        setSelectedSeats([]);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    }
  };

  const formatDuration = (mins) => {
    const hrs = Math.floor(mins / 60);
    const m = mins % 60;
    return hrs > 0 ? `${hrs}h ${m}m` : `${m}m`;
  };

  return (
    <div className="pb-20 space-y-12">
      {/* Movie Hero Banner Background */}
      <div className="relative h-[45vh] md:h-[55vh] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center filter blur-sm scale-105"
          style={{ backgroundImage: `url(${getPosterUrl(movie.poster)})` }}
        />
        <div className="absolute inset-0 bg-zinc-950/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent" />

        {/* Content Overlay */}
        <div className="absolute inset-0 flex flex-col justify-end max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="flex flex-col md:flex-row items-end gap-8">
            {/* Poster Card */}
            <div className="hidden md:block w-52 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10 transform -translate-y-4">
              <img src={getPosterUrl(movie.poster)} alt={movie.name} className="w-full h-full object-cover" />
            </div>

            {/* Meta Info */}
            <div className="flex-grow space-y-4">
              <div className="flex flex-wrap gap-2">
                {movie.genre.split(',').map((g) => (
                  <span key={g} className="bg-brand-red text-white text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-full">
                    {g.trim()}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white leading-none">
                {movie.name}
              </h1>

              <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-brand-red" />
                  {formatDuration(movie.duration)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-brand-red" />
                  {new Date(movie.releaseDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Description & Seat Selection */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description card */}
            <div className="glass p-6 rounded-3xl space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-white">About the Movie</h2>
              <p className="text-zinc-400 text-sm leading-relaxed">{movie.description}</p>
            </div>

            {/* Show schedule & Seat selection */}
            {movie.shows.length > 0 ? (
              <div className="glass p-6 rounded-3xl space-y-8">
                <h2 className="text-xl font-bold tracking-tight text-white">Select Seats & Timing</h2>

                {/* Show Date Selectors */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Select Show Date</span>
                  <div className="flex flex-wrap gap-2">
                    {uniqueDates.map((date) => (
                      <button
                        key={date}
                        onClick={() => {
                          setSelectedDate(date);
                          setSelectedSeats([]);
                          // Auto select first time for the date
                          const times = movie.shows.filter((s) => s.date === date).map((s) => s.time);
                          if (times.length > 0) setSelectedTime(times[0]);
                        }}
                        className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all ${
                          selectedDate === date
                            ? 'bg-brand-red text-white shadow-lg shadow-brand-red/10'
                            : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        {new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Show Time Selectors */}
                {selectedDate && (
                  <div className="space-y-3">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Select Show Time</span>
                    <div className="flex flex-wrap gap-2">
                      {availableTimes.map((time) => (
                        <button
                          key={time}
                          onClick={() => {
                            setSelectedTime(time);
                            setSelectedSeats([]);
                          }}
                          className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all ${
                            selectedTime === time
                              ? 'bg-brand-red text-white shadow-lg'
                              : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Seatmap */}
                {selectedDate && selectedTime && (
                  <div className="border-t border-white/5 pt-8">
                    <SeatMap
                      bookedSeats={bookedSeats}
                      selectedSeats={selectedSeats}
                      onSeatClick={handleSeatClick}
                      totalSeats={movie.totalSeats}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="glass p-8 rounded-3xl text-center text-zinc-500">
                No active showtimes scheduled for this movie. Check back later!
              </div>
            )}
          </div>

          {/* Right Column: Checkout Summary Sticky Card */}
          <div className="space-y-6">
            <div className="glass p-6 rounded-3xl space-y-6 sticky top-24">
              <h3 className="text-lg font-bold tracking-tight text-white border-b border-white/5 pb-4">
                Booking Summary
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Movie</span>
                  <span className="text-white font-semibold">{movie.name}</span>
                </div>
                {selectedDate && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Date</span>
                    <span className="text-white font-medium">
                      {new Date(selectedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                )}
                {selectedTime && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Time</span>
                    <span className="text-white font-medium">{selectedTime}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-zinc-400">Ticket Price</span>
                  <span className="text-white font-medium">₹{ticketPrice.toFixed(2)} / seat</span>
                </div>
                <div className="flex justify-between items-start border-t border-white/5 pt-4">
                  <span className="text-zinc-400">Selected Seats</span>
                  <span className="text-brand-yellow font-bold text-right max-w-[150px] flex flex-wrap gap-1 justify-end">
                    {selectedSeats.length > 0 ? (
                      selectedSeats.map((s) => (
                        <span key={s} className="bg-zinc-800 border border-white/5 text-xs px-2 py-0.5 rounded">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-650 font-normal">None selected</span>
                    )}
                  </span>
                </div>
              </div>

              {/* Total Summary */}
              <div className="border-t border-white/5 pt-4 flex justify-between items-center">
                <span className="text-base font-bold text-white">Total Amount</span>
                <span className="text-2xl font-black text-brand-yellow">
                  ₹{(selectedSeats.length * ticketPrice).toFixed(2)}
                </span>
              </div>

              <button
                onClick={handleBookTickets}
                disabled={!selectedSeats.length}
                className="w-full bg-brand-red hover:bg-brand-accent disabled:bg-zinc-800/80 disabled:text-zinc-550 text-white py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all shadow-lg hover:shadow-brand-red/10 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                Confirm & Book Tickets ({selectedSeats.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Success Dialog Modal Popup */}
      {bookingSuccess && createdBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-md px-4">
          <div className="w-full max-w-lg glass p-8 rounded-3xl border border-brand-red/20 shadow-2xl relative overflow-hidden text-center space-y-6">
            <div className="absolute -top-12 -left-12 h-32 w-32 rounded-full bg-green-500/10 blur-2xl" />
            <div className="absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-brand-yellow/5 blur-2xl" />

            <div className="flex justify-center">
              <div className="h-16 w-16 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight text-white">Booking Confirmed!</h2>
              <p className="text-sm text-zinc-400">
                Your movie ticket for <strong className="text-white">{movie.name}</strong> has been successfully booked.
              </p>
            </div>

            {/* Ticket Card View */}
            <div className="bg-zinc-900 border border-white/5 rounded-2xl p-5 text-left text-sm space-y-4 max-w-sm mx-auto">
              <div className="border-b border-white/5 pb-3">
                <span className="text-[10px] uppercase font-bold text-zinc-500">Ticket ID</span>
                <p className="font-mono text-xs font-bold text-brand-yellow mt-0.5">{createdBooking.ticketId}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Show Date</span>
                  <p className="font-semibold text-white">{new Date(createdBooking.showDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Show Time</span>
                  <p className="font-semibold text-white">{createdBooking.showTime}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Selected Seats</span>
                  <p className="font-mono font-bold text-white">{createdBooking.seats.join(', ')}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Total Price</span>
                  <p className="font-bold text-brand-yellow">₹{createdBooking.totalPrice.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 justify-center pt-4">
              <button
                onClick={() => {
                  setBookingSuccess(false);
                  navigate('/dashboard');
                }}
                className="w-full sm:w-auto bg-brand-red hover:bg-brand-accent text-white px-6 py-3 rounded-full text-xs font-bold transition-all shadow-md"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => setBookingSuccess(false)}
                className="w-full sm:w-auto border border-zinc-700 hover:bg-zinc-800 text-zinc-300 hover:text-white px-6 py-3 rounded-full text-xs font-bold transition-all"
              >
                Book More Tickets
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
