import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, Film, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      return toast.error('Please fill in all fields');
    }

    if (password !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    if (password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    try {
      setLoading(true);
      const res = await register(name, email, password, confirmPassword);
      if (res.success) {
        toast.success('Registration successful! Welcome to CineBook.');
        if (email.toLowerCase().includes('admin@cinebook.com')) {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      toast.error('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md glass p-8 rounded-3xl space-y-8 shadow-2xl relative overflow-hidden">
        {/* Spot Light Overlay */}
        <div className="absolute -top-24 -left-24 h-48 w-48 rounded-full bg-brand-red/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-48 w-48 rounded-full bg-brand-yellow/5 blur-3xl pointer-events-none" />

        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="h-12 w-12 bg-brand-red/10 rounded-2xl flex items-center justify-center border border-brand-red/20 shadow-inner">
              <Film className="h-6 w-6 text-brand-red" />
            </div>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-white">Create Account</h2>
          <p className="text-sm text-zinc-500">Register now to book seats and buy movie tickets</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Full Name Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all placeholder:text-zinc-650 text-white"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all placeholder:text-zinc-650 text-white"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-12 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all placeholder:text-zinc-650 text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-550 hover:text-zinc-350 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-12 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all placeholder:text-zinc-650 text-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-red hover:bg-brand-accent disabled:bg-zinc-800 text-white py-3.5 rounded-2xl text-sm font-bold tracking-wide transition-all shadow-lg hover:shadow-brand-red/10 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Registering...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-sm text-zinc-500 border-t border-white/5 pt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-red hover:underline font-semibold">
            Login Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
