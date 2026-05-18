import React, { useState, useEffect } from 'react';
import API from '../services/api';
import MovieCard from '../components/MovieCard';
import { Search, Film, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Movies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const genres = ['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure'];

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/movies?genre=${selectedGenre}&search=${searchTerm}&page=${page}&limit=8`);
      if (res.data.success) {
        setMovies(res.data.movies);
        setPage(res.data.page);
        setTotalPages(res.data.pages);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load movies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, [selectedGenre, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchMovies();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Title */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="text-4xl font-black text-white tracking-tight uppercase">Explore Movie Catalog</h1>
        <p className="text-sm text-zinc-550">Find your favorite blockbusters, browse active shows, and book premium seats instantly.</p>
      </div>

      {/* Search & Filters */}
      <div className="glass p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search movies and press Enter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-950/80 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all placeholder:text-zinc-600 text-white"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => {
                setSelectedGenre(genre);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedGenre === genre
                  ? 'bg-brand-red text-white shadow shadow-brand-red/10'
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-red"></div>
        </div>
      ) : movies.length > 0 ? (
        <div className="space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 text-sm font-bold text-zinc-400">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="h-10 w-10 rounded-xl bg-zinc-900 flex items-center justify-center hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-zinc-900 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <span>
                Page <span className="text-white">{page}</span> of {totalPages}
              </span>

              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="h-10 w-10 rounded-xl bg-zinc-900 flex items-center justify-center hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-zinc-900 transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="glass p-16 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
          <AlertCircle className="h-10 w-10 text-zinc-700 mx-auto" />
          <p className="text-zinc-550 font-medium">No movies found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default Movies;
