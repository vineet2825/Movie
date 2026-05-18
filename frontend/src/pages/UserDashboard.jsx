import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getPosterUrl } from '../components/MovieCard';
import { jsPDF } from 'jspdf';
import {
  User,
  ShoppingBag,
  Download,
  Trash2,
  Lock,
  Mail,
  Edit2,
  Calendar,
  Clock,
  Ticket,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const { user, updateProfile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' or 'profile'

  // Profile Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const res = await API.get('/bookings/my-bookings');
        if (res.data.success) {
          setBookings(res.data.bookings);
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
        toast.error('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking? The seats will be freed and made available to others.')) {
      try {
        const res = await API.put(`/bookings/${bookingId}/cancel`);
        if (res.data.success) {
          toast.success('Booking cancelled successfully');
          setBookings(
            bookings.map((b) =>
              b._id === bookingId ? { ...b, status: 'cancelled' } : b
            )
          );
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Cancellation failed');
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name || !email) {
      return toast.error('Name and Email are required');
    }

    if (password && password !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    try {
      setUpdatingProfile(true);
      const res = await updateProfile(name, email, password, confirmPassword);
      if (res.success) {
        toast.success('Profile updated successfully!');
        setPassword('');
        setConfirmPassword('');
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleDownloadPDF = (booking) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a6' // Compact ticket size
      });

      // Background
      doc.setFillColor(10, 10, 12);
      doc.rect(0, 0, 105, 148, 'F');

      // Top Red Bar Header
      doc.setFillColor(229, 9, 20);
      doc.rect(0, 0, 105, 18, 'F');

      // Header Text
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('CINEBOOK ADMIT ONE', 52.5, 11, { align: 'center' });

      // Ticket ID Section
      doc.setTextColor(160, 160, 160);
      doc.setFontSize(8);
      doc.text('TICKET ID', 10, 28);
      doc.setTextColor(245, 197, 24); // Gold Color
      doc.setFontSize(10);
      doc.setFont('courier', 'bold');
      doc.text(booking.ticketId, 10, 33);

      // Movie Details
      doc.setTextColor(160, 160, 160);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('MOVIE', 10, 45);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(booking.movie.name, 10, 51);

      // Date / Time
      doc.setTextColor(160, 160, 160);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('DATE & TIME', 10, 63);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      const showDateStr = new Date(booking.showDate).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      doc.text(`${showDateStr} @ ${booking.showTime}`, 10, 68);

      // Seats
      doc.setTextColor(160, 160, 160);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('SEATS', 10, 80);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('courier', 'bold');
      doc.text(booking.seats.join(', '), 10, 86);

      // Ticket Price
      doc.setTextColor(160, 160, 160);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('TOTAL AMOUNT', 10, 98);
      doc.setTextColor(245, 197, 24);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Rs. ${booking.totalPrice.toFixed(2)}`, 10, 104);

      // Status
      const isConfirmed = booking.status === 'confirmed';
      doc.setFillColor(isConfirmed ? 22 : 220, isConfirmed ? 163 : 38, isConfirmed ? 74 : 38);
      doc.rect(10, 112, 85, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.text(booking.status.toUpperCase(), 52.5, 117, { align: 'center' });

      // Mock Barcode lines
      doc.setDrawColor(255, 255, 255);
      let barcodeX = 15;
      for (let i = 0; i < 25; i++) {
        const strokeWidth = Math.random() > 0.45 ? 0.75 : 0.25;
        const gapWidth = Math.random() * 2.5 + 0.8;
        doc.setLineWidth(strokeWidth);
        doc.line(barcodeX, 126, barcodeX, 140);
        barcodeX += gapWidth;
        if (barcodeX > 90) break;
      }

      doc.save(`CineBook-Ticket-${booking.ticketId}.pdf`);
      toast.success('Ticket PDF downloaded!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF ticket');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side Sidebar Panel Controls */}
        <div className="space-y-4 col-span-1">
          <div className="glass p-6 rounded-3xl space-y-6">
            {/* User Profile Summary */}
            <div className="flex items-center gap-4 border-b border-white/5 pb-6">
              <div className="h-12 w-12 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center">
                <User className="h-6 w-6 text-brand-red" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-base font-bold text-white leading-none">{user?.name}</h4>
                <span className="text-xs text-zinc-500 font-medium">Standard Member</span>
              </div>
            </div>

            {/* Selection Toggles */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center gap-3 w-full text-left px-4 py-3 rounded-2xl text-sm font-bold tracking-wide transition-all ${
                  activeTab === 'bookings'
                    ? 'bg-brand-red text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <Ticket className="h-4 w-4" />
                My Bookings
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 w-full text-left px-4 py-3 rounded-2xl text-sm font-bold tracking-wide transition-all ${
                  activeTab === 'profile'
                    ? 'bg-brand-red text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <Edit2 className="h-4 w-4" />
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Main Details Area */}
        <div className="lg:col-span-3">
          {activeTab === 'bookings' ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
                <ShoppingBag className="h-6 w-6 text-brand-red" />
                Booking History
              </h2>

              {loading ? (
                <div className="flex justify-center py-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-brand-red"></div>
                </div>
              ) : bookings.length > 0 ? (
                <div className="space-y-6">
                  {bookings.map((booking) => (
                    <div
                      key={booking._id}
                      className="glass rounded-3xl p-6 flex flex-col md:flex-row items-center gap-6 glass-hover"
                    >
                      {/* Movie Image Poster */}
                      <div className="w-24 md:w-28 aspect-[2/3] rounded-2xl overflow-hidden shadow border border-white/5 flex-shrink-0">
                        <img
                          src={getPosterUrl(booking.movie?.poster)}
                          alt={booking.movie?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Ticket Details */}
                      <div className="flex-grow space-y-4 w-full text-center md:text-left">
                        <div className="flex flex-col md:flex-row items-center justify-between border-b border-white/5 pb-3 gap-2">
                          <h3 className="text-xl font-bold text-white">{booking.movie?.name || 'Deleted Movie'}</h3>
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              booking.status === 'confirmed'
                                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                          <div>
                            <span className="text-zinc-500 uppercase font-bold text-[10px]">Showtime Date</span>
                            <div className="flex items-center gap-1.5 text-zinc-300 font-semibold mt-1 justify-center md:justify-start">
                              <Calendar className="h-3.5 w-3.5 text-brand-red" />
                              {new Date(booking.showDate).toLocaleDateString()}
                            </div>
                          </div>

                          <div>
                            <span className="text-zinc-500 uppercase font-bold text-[10px]">Showtime Time</span>
                            <div className="flex items-center gap-1.5 text-zinc-300 font-semibold mt-1 justify-center md:justify-start">
                              <Clock className="h-3.5 w-3.5 text-brand-red" />
                              {booking.showTime}
                            </div>
                          </div>

                          <div>
                            <span className="text-zinc-500 uppercase font-bold text-[10px]">Booked Seats</span>
                            <p className="font-mono text-zinc-200 font-bold mt-1 text-sm">{booking.seats.join(', ')}</p>
                          </div>

                          <div>
                            <span className="text-zinc-500 uppercase font-bold text-[10px]">Paid Price</span>
                            <p className="text-brand-yellow font-black mt-1 text-sm">₹{booking.totalPrice.toFixed(2)}</p>
                          </div>
                        </div>

                        {/* Actions */}
                        {booking.status === 'confirmed' && (
                          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/5 justify-center md:justify-start">
                            <button
                              onClick={() => handleDownloadPDF(booking)}
                              className="bg-brand-red hover:bg-brand-accent text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download Ticket PDF
                            </button>

                            <button
                              onClick={() => handleCancelBooking(booking._id)}
                              className="border border-red-500/20 hover:border-red-500 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Cancel Booking
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass p-12 rounded-3xl text-center space-y-4">
                  <AlertCircle className="h-10 w-10 text-zinc-700 mx-auto" />
                  <p className="text-zinc-500 font-medium">You have not booked any tickets yet.</p>
                  <Link
                    to="/movies"
                    className="inline-block bg-brand-red text-white text-xs font-bold px-6 py-3 rounded-full hover:bg-brand-accent transition-colors"
                  >
                    Browse Movies Now
                  </Link>
                </div>
              )}
            </div>
          ) : (
            /* Profile Tab */
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2.5">
                <Edit2 className="h-6 w-6 text-brand-red" />
                Profile Settings
              </h2>

              <div className="glass p-8 rounded-3xl max-w-2xl relative overflow-hidden">
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-550" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-550" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">New Password (Optional)</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-550" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                        />
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Confirm New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-550" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={updatingProfile}
                    className="bg-brand-red hover:bg-brand-accent text-white px-8 py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all shadow shadow-brand-red/10 inline-block disabled:bg-zinc-800"
                  >
                    {updatingProfile ? 'Saving Changes...' : 'Save Settings'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
