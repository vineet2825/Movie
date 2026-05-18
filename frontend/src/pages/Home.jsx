import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import MovieCard from '../components/MovieCard';
import { Search, Film, Calendar, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [genres, setGenres] = useState(['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure']);

  // Hero Slider State
  const [currentSlide, setCurrentSlide] = useState(0);
  const heroBanners = [
    {
      title: 'The Dark Knight',
      subtitle: 'Why So Serious?',
      description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
      image: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=1600&auto=format&fit=crop',
      id: 'seeded-1'
    },
    {
      title: 'Interstellar',
      subtitle: 'Mankind was born on Earth. It was never meant to die here.',
      description: 'When Earth becomes uninhabitable, a team of explorers travels through a wormhole in space in an attempt to ensure humanity\'s survival.',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1600&auto=format&fit=crop',
      id: 'seeded-2'
    },
    {
      title: 'Inception',
      subtitle: 'Your mind is the scene of the crime.',
      description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
      image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1600&auto=format&fit=crop',
      id: 'seeded-3'
    }
  ];

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/movies?limit=20`);
        if (res.data.success) {
          setMovies(res.data.movies);
        }
      } catch (error) {
        console.error('Error fetching movies:', error);
        toast.error('Failed to load movies');
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  // Slide Interval
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroBanners.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(slideInterval);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === heroBanners.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? heroBanners.length - 1 : prev - 1));
  };

  // Filter movies based on search and genre
  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGenre = selectedGenre === 'All' || movie.genre.toLowerCase().includes(selectedGenre.toLowerCase());
    return matchesSearch && matchesGenre;
  });

  // Split into Trending and Upcoming mock sections
  const trendingMovies = filteredMovies.slice(0, 4);
  const upcomingMovies = filteredMovies.slice(2, 6);

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section Banner Slider */}
      <div className="relative h-[70vh] md:h-[80vh] w-full overflow-hidden">
        {heroBanners.map((slide, index) => (
          <div
            key={slide.title}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.image})` }}
            />
            {/* Dark Cinematic Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent" />
            
            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-16 max-w-4xl space-y-6">
              <span className="text-brand-yellow font-black tracking-widest text-xs md:text-sm uppercase bg-zinc-900/80 w-max px-3 py-1.5 rounded-md border border-white/5">
                CineBook Spotlight
              </span>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-tight">
                {slide.title}
              </h1>
              <p className="text-brand-red font-bold text-lg md:text-xl">
                {slide.subtitle}
              </p>
              <p className="text-zinc-300 text-sm md:text-base line-clamp-3 max-w-xl">
                {slide.description}
              </p>
              <div className="pt-4">
                <Link
                  to="/movies"
                  className="bg-brand-red hover:bg-brand-accent text-white px-8 py-3.5 rounded-full font-bold tracking-wide transition-all shadow-lg shadow-brand-red/20 transform hover:-translate-y-0.5 inline-block"
                >
                  Book Tickets Now
                </Link>
              </div>
            </div>
          </div>
        ))}

        {/* Slider Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full glass flex items-center justify-center hover:bg-brand-red hover:text-white transition-colors"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full glass flex items-center justify-center hover:bg-brand-red hover:text-white transition-colors"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {heroBanners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'w-8 bg-brand-red' : 'w-2.5 bg-zinc-500/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Browse & Search Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Search and Filters Bar */}
        <div className="glass p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search movie name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-brand-red focus:ring-1 focus:ring-brand-red outline-none transition-all placeholder:text-zinc-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedGenre === genre
                    ? 'bg-brand-red text-white shadow-md shadow-brand-red/10'
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-red"></div>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Trending Section */}
            {trendingMovies.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <Star className="h-6 w-6 text-brand-yellow fill-brand-yellow animate-pulse" />
                  <h2 className="text-2xl font-black tracking-tight text-white uppercase">
                    Trending Movies
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {trendingMovies.map((movie) => (
                    <MovieCard key={movie._id} movie={movie} />
                  ))}
                </div>
              </div>
            )}

            {/* Upcoming Section */}
            {upcomingMovies.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-6 w-6 text-brand-red" />
                  <h2 className="text-2xl font-black tracking-tight text-white uppercase">
                    Upcoming Blockbusters
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {upcomingMovies.map((movie) => (
                    <MovieCard key={movie._id} movie={movie} />
                  ))}
                </div>
              </div>
            )}

            {filteredMovies.length === 0 && (
              <div className="text-center py-20 space-y-4">
                <Film className="h-12 w-12 text-zinc-700 mx-auto" />
                <p className="text-zinc-500 font-medium">No movies found matching your search.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
