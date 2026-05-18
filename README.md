# CineBook – Movie Ticket Booking System

CineBook is a fully responsive, modern, and production-ready Movie Ticket Booking System built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js). Inspired by cinematic platforms like Netflix and BookMyShow, it features premium glassmorphism layouts, subtle hover animations, custom scrollbars, and dynamic state tracking.

---

## 🎬 Key Features

### 👤 User Panel
* **Responsive Landing:** Premium carousel sliders showcasing top-trending spotlight movies, dynamic movie cards with duration and genre chips, search queries, and genre filter tags.
* **Airtight JWT Auth:** Secure password encryption using `bcryptjs` and route protection.
* **Interactive Seat Selector:** Beautiful visual seat map grid (Green = Available, Red = Booked, Gray = Selected) matching theater specifications.
* **Instant Bookings:** Prevents seat double-booking, records transactions, and updates showtime seat maps automatically.
* **Ticket PDF Generator:** Generates a high-quality physical admit card containing ticket details, status stamp, and mock verification barcode using `jspdf`.
* **Member Dashboard:** Real-time ticket history, quick cancellation (recycles seats instantly!), and profile details updates.

### 👑 Admin Dashboard
* **Metrics Analytics:** High-fidelity metrics cards presenting Total Revenue, Global Bookings count, Active Movies in Catalog, and Total registered User base.
* **Active Movie CRUD:** Dynamic movie creation, edit forms (with Multer image upload support), active show management, and catalog deletion.
* **Showtimes Management:** Add and manage date/time slots directly nested inside each movie document.
* **Global Bookings Index:** Complete administrative audit trail of bookings with inline support to cancel confirmations.
* **User Permission Index:** List of registered users with timestamp indexing and admin role identifiers.

---

## 🛠️ Tech Stack

* **Frontend:** React.js, React Router DOM, Axios, Context API, Tailwind CSS, Lucide Icons, jsPDF, React Hot Toast
* **Backend:** Node.js, Express.js, Multer (Local Image Storage)
* **Database:** MongoDB, Mongoose
* **Auth:** JSON Web Tokens (JWT), Bcrypt.js

---

## 📂 Project Folder Structure

```
CineBook/
├── backend/
│   ├── config/          # DB connection configuration
│   ├── controllers/     # API route controllers
│   ├── middleware/      # Auth, admin, and upload middleware
│   ├── models/          # MongoDB Mongoose schemas
│   ├── routes/          # Express API route endpoints
│   ├── uploads/         # Local folder for poster images
│   ├── .env             # Backend variables
│   ├── server.js        # Main API entrypoint
│   └── seed.js          # DB seeding file
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Footer, MovieCard, SeatMap
│   │   ├── context/     # AuthContext state provider
│   │   ├── pages/       # Home, Login, Register, Dashboards
│   │   ├── services/    # Axios API client
│   │   ├── App.jsx      # Global Router & Routing
│   │   ├── index.css    # Tailwind styles & premium animations
│   │   └── main.jsx     # Root mount point
│   ├── tailwind.config.js
│   └── postcss.config.js
```

---

## 🚀 Getting Started

### 📋 Prerequisites
* **Node.js** (v16+) installed.
* **MongoDB** (Local Community Server running on `127.0.0.1:27017` or a MongoDB Atlas connection string).

---

### 1️⃣ Backend Setup
1. Open a terminal in `backend/` folder:
   ```bash
   cd backend
   ```
2. The dependencies are already configured. Double check by running:
   ```bash
   npm install
   ```
3. Configure environment variables in `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/cinebook
   JWT_SECRET=supersecretkey123
   ```
4. **Database Seeding:** Initialize your database with gorgeous mock movies, dates, and ready-to-test user credentials by executing the seed script:
   ```bash
   node seed.js
   ```
5. Launch the backend API server:
   ```bash
   npm run start
   ```
   *(Or `npm run dev` if you have nodemon globally installed)*

---

### 2️⃣ Frontend Setup
1. Open another terminal in `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Ensure dependencies are correctly set up:
   ```bash
   npm install
   ```
3. Create a `.env` configuration file inside `frontend/` if you are using custom ports:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Run the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.

---

## 🔐 Credentials for Testing

Use these seeded accounts to sign in immediately after running `node seed.js`:

| Role | Email Address | Password |
|---|---|---|
| **Admin** | `admin@cinebook.com` | `admin123` |
| **User** | `user@cinebook.com` | `user123` |

---

## 💡 Notes on Image Uploads
* The application is pre-configured with **Multer** for file handling.
* Posters uploaded by the Admin are saved in `backend/uploads/` and served statically via the backend at `http://localhost:5000/uploads/`.
* Seeded movies use premium landscape and portrait backdrops directly from Unsplash.
