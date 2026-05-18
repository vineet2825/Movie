import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Tag, Calendar } from 'lucide-react';

export const getPosterUrl = (poster) => {
  if (!poster) return 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600&auto=format&fit=crop';
  if (poster.startsWith('http')) {
    return poster;
  }
  const baseUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api', '') 
    : (import.meta.env.DEV ? 'http://localhost:5000' : '');
  return `${baseUrl}${poster}`;
};

const MovieCard = ({ movie }) => {
  const { _id, name, poster, genre, duration, releaseDate } = movie;

  const formatDuration = (mins) => {
    const hrs = Math.floor(mins / 60);
    const m = mins % 60;
    return hrs > 0 ? `${hrs}h ${m}m` : `${m}m`;
  };

  const releaseYear = releaseDate ? new Date(releaseDate).getFullYear() : 'N/A';

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden glass glass-hover group">
      {/* Poster */}
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={getPosterUrl(poster)}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
        
        {/* Genre Tag inside Poster (Top Left) */}
        <span className="absolute top-3 left-3 bg-brand-red/90 text-white text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full shadow-md backdrop-blur-sm">
          {genre.split(',')[0]}
        </span>
      </div>

      {/* Info */}
      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-bold line-clamp-1 group-hover:text-brand-yellow transition-colors duration-200" title={name}>
            {name}
          </h3>
          
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-brand-red" />
              {formatDuration(duration)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-brand-red" />
              {releaseYear}
            </span>
          </div>
          
          <p className="text-xs text-zinc-400 line-clamp-2">
            {genre}
          </p>
        </div>

        <Link
          to={`/movies/${_id}`}
          className="block text-center w-full bg-zinc-800 group-hover:bg-brand-red text-white py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all group-hover:shadow-lg group-hover:shadow-brand-red/10"
        >
          Book Ticket
        </Link>
      </div>
    </div>
  );
};

export default MovieCard;
