const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');
const Movie = require('./models/Movie');
const Booking = require('./models/Booking');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cinebook');
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Database connection failed', error);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  try {
    // Clear existing data
    await User.deleteMany();
    await Movie.deleteMany();
    await Booking.deleteMany();

    console.log('Cleared existing data...');

    // Seed Users
    const adminUser = await User.create({
      name: 'CineBook Admin',
      email: 'admin@cinebook.com',
      password: 'admin123', // Will be hashed by save hook
      role: 'admin'
    });

    const userAdmin = await User.create({
      name: 'Ambrosia Gaming',
      email: 'ambrosiagaming90@gmail.com',
      password: 'admin123', // Will be hashed by save hook
      role: 'admin'
    });

    const normalUser = await User.create({
      name: 'John Doe',
      email: 'user@cinebook.com',
      password: 'user123', // Will be hashed by save hook
      role: 'user'
    });

    console.log('Users seeded...');

    // Dynamic dates for shows
    const today = new Date();
    const formatDate = (daysAhead) => {
      const d = new Date(today);
      d.setDate(today.getDate() + daysAhead);
      return d.toISOString().split('T')[0];
    };

    const date1 = formatDate(1); // Tomorrow
    const date2 = formatDate(2); // Day after tomorrow
    const date3 = formatDate(3);

    // Seed Movies
    const movies = [
      {
        name: 'The Dark Knight',
        genre: 'Action, Drama',
        description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        duration: 152,
        releaseDate: new Date('2008-07-18'),
        poster: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=600&auto=format&fit=crop',
        totalSeats: 60,
        shows: [
          { date: date1, time: '11:00 AM', bookedSeats: ['A1', 'A2', 'B3'] },
          { date: date1, time: '03:00 PM', bookedSeats: [] },
          { date: date2, time: '06:30 PM', bookedSeats: ['C4', 'C5'] },
          { date: date3, time: '09:30 PM', bookedSeats: [] }
        ]
      },
      {
        name: 'Inception',
        genre: 'Sci-Fi, Thriller',
        description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project.',
        duration: 148,
        releaseDate: new Date('2010-07-16'),
        poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop',
        totalSeats: 60,
        shows: [
          { date: date1, time: '01:00 PM', bookedSeats: [] },
          { date: date2, time: '04:00 PM', bookedSeats: ['D1', 'D2', 'D3'] },
          { date: date3, time: '07:30 PM', bookedSeats: [] }
        ]
      },
      {
        name: 'Interstellar',
        genre: 'Sci-Fi, Adventure',
        description: 'When Earth becomes uninhabitable, a team of explorers travels through a wormhole in space in an attempt to ensure humanity\'s survival.',
        duration: 169,
        releaseDate: new Date('2014-11-07'),
        poster: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop',
        totalSeats: 60,
        shows: [
          { date: date1, time: '10:00 AM', bookedSeats: [] },
          { date: date2, time: '02:30 PM', bookedSeats: ['F9', 'F10'] },
          { date: date3, time: '08:00 PM', bookedSeats: [] }
        ]
      },
      {
        name: 'Avengers: Endgame',
        genre: 'Action, Adventure',
        description: 'After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more to reverse Thanos\' actions and restore balance.',
        duration: 181,
        releaseDate: new Date('2019-04-26'),
        poster: 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?q=80&w=600&auto=format&fit=crop',
        totalSeats: 60,
        shows: [
          { date: date1, time: '12:00 PM', bookedSeats: [] },
          { date: date1, time: '05:00 PM', bookedSeats: [] },
          { date: date2, time: '08:30 PM', bookedSeats: ['A5', 'A6', 'A7'] }
        ]
      }
    ];

    await Movie.insertMany(movies);
    console.log('Movies seeded...');

    console.log('Data successfully seeded!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
