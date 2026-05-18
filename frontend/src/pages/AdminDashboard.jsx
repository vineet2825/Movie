import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { getPosterUrl } from '../components/MovieCard';
import {
  Film,
  Plus,
  Trash2,
  Edit,
  Clock,
  Calendar,
  DollarSign,
  Ticket,
  Users,
  LayoutDashboard,
  TrendingUp,
  X,
  Upload,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, movies, bookings, users
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  // User Form Modal States
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');

  // Movie Form Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [movieName, setMovieName] = useState('');
  const [movieGenre, setMovieGenre] = useState('');
  const [movieDesc, setMovieDesc] = useState('');
  const [movieDuration, setMovieDuration] = useState('');
  const [movieReleaseDate, setMovieReleaseDate] = useState('');
  const [movieTotalSeats, setMovieTotalSeats] = useState(60);
  const [moviePosterFile, setMoviePosterFile] = useState(null);
  
  // Showtime Inputs Inside Modal
  const [showsList, setShowsList] = useState([]); // Array of { date: '', time: '' }
  const [newShowDate, setNewShowDate] = useState('');
  const [newShowTime, setNewShowTime] = useState('');

  // Open Add User Modal
  const openAddUserModal = () => {
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
    setNewUserRole('user');
    setShowUserModal(true);
  };

  // User Form Submit
  const handleUserSubmit = async (e) => {
    e.preventDefault();

    if (!newUserName || !newUserEmail || !newUserPassword || !newUserRole) {
      return toast.error('Please fill in all required fields');
    }

    if (newUserPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    try {
      const res = await API.post('/admin/users', {
        name: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole,
      });

      if (res.data.success) {
        toast.success(`${newUserRole === 'admin' ? 'Admin' : 'User'} created successfully!`);
        setShowUserModal(false);
        fetchDashboardData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create user');
    }
  };

  // Initial Fetches
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const analyticsRes = await API.get('/admin/dashboard');
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.analytics);
        setBookings(analyticsRes.data.bookings);
      }

      const moviesRes = await API.get('/movies?limit=100');
      if (moviesRes.data.success) {
        setMovies(moviesRes.data.movies);
      }

      const usersRes = await API.get('/admin/users');
      if (usersRes.data.success) {
        setUsers(usersRes.data.users);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking? This will remove booked seats from the show.')) {
      try {
        const res = await API.put(`/bookings/${bookingId}/cancel`);
        if (res.data.success) {
          toast.success('Booking cancelled successfully');
          fetchDashboardData(); // Refresh metrics
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Cancellation failed');
      }
    }
  };

  // Add a Showtime to the current list
  const handleAddShowToList = () => {
    if (!newShowDate || !newShowTime) {
      return toast.error('Please specify both date and time for showtime');
    }
    setShowsList([...showsList, { date: newShowDate, time: newShowTime, bookedSeats: [] }]);
    setNewShowDate('');
    setNewShowTime('');
  };

  // Remove a Showtime from the current list
  const handleRemoveShowFromList = (index) => {
    setShowsList(showsList.filter((_, idx) => idx !== index));
  };

  // Open Add Movie Modal
  const openAddMovieModal = () => {
    setEditingMovieId(null);
    setMovieName('');
    setMovieGenre('');
    setMovieDesc('');
    setMovieDuration('');
    setMovieReleaseDate('');
    setMovieTotalSeats(60);
    setMoviePosterFile(null);
    setShowsList([]);
    setShowModal(true);
  };

  // Open Edit Movie Modal
  const openEditMovieModal = (movie) => {
    setEditingMovieId(movie._id);
    setMovieName(movie.name);
    setMovieGenre(movie.genre);
    setMovieDesc(movie.description);
    setMovieDuration(movie.duration);
    setMovieReleaseDate(movie.releaseDate ? movie.releaseDate.split('T')[0] : '');
    setMovieTotalSeats(movie.totalSeats || 60);
    setMoviePosterFile(null);
    setShowsList(movie.shows || []);
    setShowModal(true);
  };

  // Delete Movie
  const handleDeleteMovie = async (movieId) => {
    if (window.confirm('Are you sure you want to delete this movie? This action is permanent.')) {
      try {
        const res = await API.delete(`/movies/${movieId}`);
        if (res.data.success) {
          toast.success('Movie deleted successfully');
          fetchDashboardData();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete movie');
      }
    }
  };

  // Movie Form Submit (Add/Edit)
  const handleMovieSubmit = async (e) => {
    e.preventDefault();

    if (!movieName || !movieGenre || !movieDesc || !movieDuration || !movieReleaseDate) {
      return toast.error('Please fill in all required fields');
    }

    const formData = new FormData();
    formData.append('name', movieName);
    formData.append('genre', movieGenre);
    formData.append('description', movieDesc);
    formData.append('duration', movieDuration);
    formData.append('releaseDate', movieReleaseDate);
    formData.append('totalSeats', movieTotalSeats);
    formData.append('shows', JSON.stringify(showsList));

    if (moviePosterFile) {
      formData.append('poster', moviePosterFile);
    }

    try {
      let res;
      if (editingMovieId) {
        res = await API.put(`/movies/${editingMovieId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await API.post('/movies', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      if (res.data.success) {
        toast.success(editingMovieId ? 'Movie updated successfully' : 'Movie added successfully');
        setShowModal(false);
        fetchDashboardData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Top Title and Nav Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">Admin Panel</h1>
          <p className="text-zinc-550 text-sm">Control theater catalogs, bookings, and monitor global analytics</p>
        </div>

        {/* Global tab options */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'analytics', label: 'Analytics Dashboard', icon: LayoutDashboard },
            { id: 'movies', label: 'Manage Movies', icon: Film },
            { id: 'bookings', label: 'Global Bookings', icon: Ticket },
            { id: 'users', label: 'User Index', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-brand-red text-white shadow shadow-brand-red/10'
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-red"></div>
        </div>
      ) : (
        <div className="space-y-12">
          {/* 1. Analytics Tab */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-8">
              {/* Analytics Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    title: 'Total Revenue',
                    value: `₹${analytics.totalRevenue.toFixed(2)}`,
                    icon: DollarSign,
                    color: 'text-green-500 bg-green-500/10'
                  },
                  {
                    title: 'Global Bookings',
                    value: analytics.totalBookings,
                    icon: Ticket,
                    color: 'text-brand-red bg-brand-red/10'
                  },
                  {
                    title: 'Active Movies',
                    value: analytics.totalMovies,
                    icon: Film,
                    color: 'text-brand-yellow bg-brand-yellow/10'
                  },
                  {
                    title: 'Registered Users',
                    value: analytics.totalUsers,
                    icon: Users,
                    color: 'text-cyan-500 bg-cyan-500/10'
                  }
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.title} className="glass p-6 rounded-3xl flex items-center justify-between border border-white/5">
                      <div className="space-y-2">
                        <span className="text-zinc-550 text-xs font-bold uppercase tracking-wider">{card.title}</span>
                        <h3 className="text-3xl font-black text-white">{card.value}</h3>
                      </div>
                      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${card.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Bookings Panel */}
              <div className="glass rounded-3xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-brand-red" />
                  Recent Booking Activity
                </h3>
                {bookings.length > 0 ? (
                  <div className="overflow-x-auto pb-2">
                    <table className="w-full text-left border-collapse text-xs text-zinc-400">
                      <thead>
                        <tr className="border-b border-white/5 text-zinc-550">
                          <th className="py-3 font-bold uppercase">Movie</th>
                          <th className="py-3 font-bold uppercase">Client</th>
                          <th className="py-3 font-bold uppercase">Show Date</th>
                          <th className="py-3 font-bold uppercase">Showtime</th>
                          <th className="py-3 font-bold uppercase">Seats</th>
                          <th className="py-3 font-bold uppercase">Total Price</th>
                          <th className="py-3 font-bold uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.slice(0, 5).map((booking) => (
                          <tr key={booking._id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-4 font-bold text-white">{booking.movie?.name || 'Deleted'}</td>
                            <td className="py-4">{booking.user?.name} ({booking.user?.email})</td>
                            <td className="py-4">{new Date(booking.showDate).toLocaleDateString()}</td>
                            <td className="py-4">{booking.showTime}</td>
                            <td className="py-4 font-mono text-zinc-300">{booking.seats.join(', ')}</td>
                            <td className="py-4 text-brand-yellow font-bold">₹{booking.totalPrice.toFixed(2)}</td>
                            <td className="py-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                  booking.status === 'confirmed'
                                    ? 'bg-green-500/10 text-green-400'
                                    : 'bg-red-500/10 text-red-400'
                                }`}
                              >
                                {booking.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-zinc-650 text-sm py-4">No recent bookings found.</p>
                )}
              </div>
            </div>
          )}

          {/* 2. Movies CRUD Tab */}
          {activeTab === 'movies' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <Film className="h-5 w-5 text-brand-red" />
                  Active Catalog
                </h2>
                <button
                  onClick={openAddMovieModal}
                  className="bg-brand-red hover:bg-brand-accent text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 shadow"
                >
                  <Plus className="h-4 w-4" />
                  Add New Movie
                </button>
              </div>

              {movies.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {movies.map((movie) => (
                    <div key={movie._id} className="glass rounded-3xl overflow-hidden flex flex-col justify-between glass-hover border border-white/5">
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <img src={getPosterUrl(movie.poster)} alt={movie.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                      </div>
                      <div className="p-5 space-y-4 flex-grow flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <h3 className="text-base font-bold text-white line-clamp-1">{movie.name}</h3>
                          <span className="text-[10px] uppercase font-bold text-zinc-550">{movie.genre}</span>
                          <div className="flex gap-4 text-[10px] text-zinc-400">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{movie.duration}m</span>
                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{movie.shows?.length || 0} Shows</span>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-white/5">
                          <button
                            onClick={() => openEditMovieModal(movie)}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 flex-1 justify-center"
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMovie(movie._id)}
                            className="border border-red-500/10 hover:border-red-500 hover:bg-red-500/10 text-red-400 px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 flex-1 justify-center"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass p-12 rounded-3xl text-center space-y-4">
                  <AlertCircle className="h-10 w-10 text-zinc-700 mx-auto" />
                  <p className="text-zinc-550">No movies found in catalog.</p>
                </div>
              )}
            </div>
          )}

          {/* 3. Global Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
                <Ticket className="h-5 w-5 text-brand-red" />
                Global Booking Reports
              </h2>

              {bookings.length > 0 ? (
                <div className="glass rounded-3xl p-6 overflow-hidden border border-white/5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs text-zinc-400">
                      <thead>
                        <tr className="border-b border-white/5 text-zinc-550">
                          <th className="py-3 font-bold uppercase">Ticket ID</th>
                          <th className="py-3 font-bold uppercase">Movie</th>
                          <th className="py-3 font-bold uppercase">Customer</th>
                          <th className="py-3 font-bold uppercase">Date</th>
                          <th className="py-3 font-bold uppercase">Time</th>
                          <th className="py-3 font-bold uppercase">Seats</th>
                          <th className="py-3 font-bold uppercase">Price</th>
                          <th className="py-3 font-bold uppercase">Status</th>
                          <th className="py-3 font-bold uppercase text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((booking) => (
                          <tr key={booking._id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-4 font-mono font-bold text-brand-yellow">{booking.ticketId}</td>
                            <td className="py-4 font-bold text-white">{booking.movie?.name || 'Deleted'}</td>
                            <td className="py-4">{booking.user?.name || 'Deleted User'}<br />({booking.user?.email || 'N/A'})</td>
                            <td className="py-4">{new Date(booking.showDate).toLocaleDateString()}</td>
                            <td className="py-4">{booking.showTime}</td>
                            <td className="py-4 font-mono text-zinc-300">{booking.seats.join(', ')}</td>
                            <td className="py-4 text-white font-bold">₹{booking.totalPrice.toFixed(2)}</td>
                            <td className="py-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                  booking.status === 'confirmed'
                                    ? 'bg-green-500/10 text-green-400'
                                    : 'bg-red-500/10 text-red-400'
                                }`}
                              >
                                {booking.status}
                              </span>
                            </td>
                            <td className="py-4 text-center">
                              {booking.status === 'confirmed' && (
                                <button
                                  onClick={() => handleCancelBooking(booking._id)}
                                  className="border border-red-500/20 hover:border-red-500 hover:bg-red-500/10 text-red-400 px-3 py-1 rounded-lg font-bold text-[10px] transition-all"
                                >
                                  Cancel Booking
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="glass p-12 rounded-3xl text-center text-zinc-550">No tickets found.</div>
              )}
            </div>
          )}

          {/* 4. Registered Users Tab */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand-red" />
                  User Register List
                </h2>
                <button
                  onClick={openAddUserModal}
                  className="bg-brand-red hover:bg-brand-accent text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 shadow"
                >
                  <Plus className="h-4 w-4" />
                  Create User / Admin
                </button>
              </div>

              {users.length > 0 ? (
                <div className="glass rounded-3xl p-6 overflow-hidden border border-white/5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs text-zinc-400">
                      <thead>
                        <tr className="border-b border-white/5 text-zinc-550">
                          <th className="py-3 font-bold uppercase">Customer ID</th>
                          <th className="py-3 font-bold uppercase">Name</th>
                          <th className="py-3 font-bold uppercase">Email Address</th>
                          <th className="py-3 font-bold uppercase">Permission Role</th>
                          <th className="py-3 font-bold uppercase">Joined Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-4 font-mono text-zinc-550">{user._id}</td>
                            <td className="py-4 font-bold text-white">{user.name}</td>
                            <td className="py-4">{user.email}</td>
                            <td className="py-4">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                  user.role === 'admin'
                                    ? 'bg-brand-red/10 text-brand-red border border-brand-red/20'
                                    : 'bg-zinc-800 text-zinc-400'
                                }`}
                              >
                                {user.role}
                              </span>
                            </td>
                            <td className="py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="glass p-12 rounded-3xl text-center text-zinc-550">No users found.</div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Movie Form Add/Edit Dialog Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-md px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-2xl glass p-8 rounded-3xl border border-white/10 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 text-zinc-500 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>

            <h3 className="text-xl font-black text-white uppercase border-b border-white/5 pb-4">
              {editingMovieId ? 'Update Movie Details' : 'Add New Movie Details'}
            </h3>

            <form onSubmit={handleMovieSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                {/* Movie Name */}
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Movie Name *</label>
                  <input
                    type="text"
                    required
                    value={movieName}
                    onChange={(e) => setMovieName(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Genre */}
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Genres * (comma separated)</label>
                  <input
                    type="text"
                    required
                    placeholder="Action, Sci-Fi"
                    value={movieGenre}
                    onChange={(e) => setMovieGenre(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Duration */}
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Duration * (in minutes)</label>
                  <input
                    type="number"
                    required
                    placeholder="120"
                    value={movieDuration}
                    onChange={(e) => setMovieDuration(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Release Date */}
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Release Date *</label>
                  <input
                    type="date"
                    required
                    value={movieReleaseDate}
                    onChange={(e) => setMovieReleaseDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Total Seats */}
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Total Seats Layout</label>
                  <input
                    type="number"
                    required
                    value={movieTotalSeats}
                    onChange={(e) => setMovieTotalSeats(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Poster File */}
                <div className="space-y-1.5 col-span-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Poster Image Upload</label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setMoviePosterFile(e.target.files[0])}
                      className="hidden"
                      id="poster-upload"
                    />
                    <label
                      htmlFor="poster-upload"
                      className="w-full flex items-center justify-center gap-2 border border-dashed border-white/10 rounded-2xl px-4 py-3 text-sm text-zinc-400 hover:border-brand-red hover:text-white cursor-pointer transition-all bg-zinc-950"
                    >
                      <Upload className="h-4 w-4" />
                      {moviePosterFile ? moviePosterFile.name : 'Choose File'}
                    </label>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Movie Summary / Description *</label>
                  <textarea
                    required
                    rows="3"
                    value={movieDesc}
                    onChange={(e) => setMovieDesc(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>
              </div>

              {/* Showtimes Management Section */}
              <div className="border-t border-white/5 pt-6 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Manage Scheduled Showtimes</h4>
                
                {/* Current show list */}
                {showsList.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {showsList.map((show, idx) => (
                      <div key={idx} className="bg-zinc-900 border border-white/5 text-xs text-zinc-300 px-3 py-1.5 rounded-xl flex items-center gap-2">
                        <span>{new Date(show.date).toLocaleDateString()} @ {show.time}</span>
                        <button type="button" onClick={() => handleRemoveShowFromList(idx)} className="text-brand-red hover:text-white">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-600 font-medium">No shows scheduled yet. Add some showtimes below.</p>
                )}

                {/* Add Show Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end bg-zinc-950/40 p-4 rounded-2xl border border-white/5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Show Date</label>
                    <input
                      type="date"
                      value={newShowDate}
                      onChange={(e) => setNewShowDate(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:border-brand-red outline-none text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Show Time</label>
                    <input
                      type="text"
                      placeholder="06:30 PM"
                      value={newShowTime}
                      onChange={(e) => setNewShowTime(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:border-brand-red outline-none text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddShowToList}
                    className="bg-zinc-800 hover:bg-brand-red hover:text-white text-zinc-300 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Showtime
                  </button>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-6 border-t border-white/5 justify-end text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="border border-zinc-700 hover:bg-zinc-800 text-zinc-300 hover:text-white px-6 py-3 rounded-2xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-red hover:bg-brand-accent text-white px-8 py-3 rounded-2xl transition-all shadow shadow-brand-red/10"
                >
                  Save Movie
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Form Add Dialog Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-md px-4 py-8 overflow-y-auto">
          <div className="w-full max-w-md glass p-8 rounded-3xl border border-white/10 shadow-2xl relative space-y-6">
            <button
              onClick={() => setShowUserModal(false)}
              className="absolute top-5 right-5 text-zinc-500 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>

            <h3 className="text-xl font-black text-white uppercase border-b border-white/5 pb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-brand-red" />
              Create Account
            </h3>

            <form onSubmit={handleUserSubmit} className="space-y-6">
              <div className="space-y-4 text-sm">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                  />
                </div>

                {/* Account Role */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Account Role *</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white cursor-pointer"
                  >
                    <option value="user">User (Standard Member)</option>
                    <option value="admin">Admin (Full Permissions)</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/5 justify-end text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="border border-zinc-700 hover:bg-zinc-800 text-zinc-300 hover:text-white px-6 py-3 rounded-2xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-red hover:bg-brand-accent text-white px-8 py-3 rounded-2xl transition-all shadow shadow-brand-red/10"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
