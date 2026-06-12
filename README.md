# 🔄 SkillSwap — Peer Skill Exchange Platform

A full-stack MERN web application where users list skills they can teach and want to learn. The platform automatically matches users and lets them send swap requests, schedule sessions, and rate each other.

---

## 📁 Project Structure

```
skillswap/
├── server/                   ← Node.js + Express backend
│   ├── config/db.js          ← MongoDB connection
│   ├── controllers/          ← Business logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── requestController.js
│   │   ├── sessionController.js
│   │   └── reviewController.js
│   ├── middleware/
│   │   ├── authMiddleware.js  ← JWT verify (protect)
│   │   ├── roleMiddleware.js  ← isAdmin RBAC
│   │   └── errorMiddleware.js ← Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── SwapRequest.js
│   │   ├── SwapSession.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── requestRoutes.js
│   │   ├── sessionRoutes.js
│   │   └── reviewRoutes.js
│   ├── utils/
│   │   ├── generateToken.js   ← JWT sign helper
│   │   └── calcAvgRating.js   ← Recalculate user avg rating
│   ├── .env                   ← ⚠️ Set your MONGO_URI here
│   └── server.js              ← Express app entry point
│
└── client/                   ← React + Vite + Tailwind frontend
    ├── src/
    │   ├── api/               ← Axios API call functions
    │   ├── components/        ← Reusable UI components
    │   ├── context/           ← AuthContext (global user state)
    │   ├── pages/             ← All page components
    │   └── App.jsx            ← Routes
    ├── index.html
    └── vite.config.js         ← Proxy /api → localhost:5000
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### Step 1 — Configure Environment

Edit `server/.env`:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/skillswap
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

Get your MONGO_URI from: https://cloud.mongodb.com → Clusters → Connect → Connect your application

### Step 2 — Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### Step 3 — Run Both Servers

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd server
npm run dev        # runs on http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev        # runs on http://localhost:5173
```

Open your browser at: **http://localhost:5173**

---

## 🔑 API Endpoints

### Auth  `/api/auth`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login → returns JWT |
| GET  | `/me` | Get logged-in user (Protected) |

### Users  `/api/users`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/matches` | Get matched users (Protected) |
| GET | `/:id` | Get public profile |
| PUT | `/profile` | Update own profile (Protected) |
| GET | `/` | All users (Admin only) |
| PUT | `/:id/toggle` | Activate/deactivate (Admin only) |

### Swap Requests  `/api/requests`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Send swap request (Protected) |
| GET | `/sent` | Your sent requests |
| GET | `/received` | Requests you received |
| PUT | `/:id/accept` | Accept → creates session |
| PUT | `/:id/reject` | Reject request |

### Sessions  `/api/sessions`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Your sessions |
| PUT | `/:id/schedule` | Set date/time/platform |
| PUT | `/:id/complete` | Mark as completed |

### Reviews  `/api/reviews`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Submit review (Protected) |
| GET | `/:userId` | Get reviews for a user |

---

## 🗄️ Database Schemas

### User
- `name`, `email` (unique), `password` (bcrypt hashed)
- `role`: 'user' | 'admin'
- `canTeach[]`, `wantToLearn[]` — skill arrays
- `avgRating`, `bio`, `profilePic`, `location`, `isActive`

### SwapRequest
- `sender` → User ref, `receiver` → User ref
- `skillOffered`, `skillWanted`, `message`
- `status`: 'pending' | 'accepted' | 'rejected'

### SwapSession  (created when request accepted)
- `request` → SwapRequest ref, `userA`, `userB`
- `scheduledAt`, `platform`, `meetLink`
- `status`: 'scheduled' | 'completed' | 'cancelled'

### Review
- `session`, `reviewer`, `reviewee` → refs
- `rating` (1-5), `comment`

---

## 🧑‍💻 How the Matching Engine Works

```javascript
// Finds users where EITHER:
// - their canTeach intersects with my wantToLearn
// - their wantToLearn intersects with my canTeach
User.find({
  _id: { $ne: myId },
  isActive: true,
  $or: [
    { canTeach: { $in: me.wantToLearn } },
    { wantToLearn: { $in: me.canTeach } },
  ]
})
```

---

## 🔒 Auth Flow

1. User registers/logins → server returns JWT token
2. Token stored in `localStorage`
3. Axios interceptor attaches `Authorization: Bearer <token>` to every request
4. `protect` middleware verifies token on protected routes
5. `isAdmin` middleware checks `user.role === 'admin'` for admin routes

---

## 🎨 Pages Overview

| Page | Route | Description |
|------|-------|-------------|
| Register | `/register` | Create account |
| Login | `/login` | Sign in |
| Dashboard | `/dashboard` | Stats overview + quick links |
| Browse | `/browse` | Grid of matched users, searchable |
| My Profile | `/profile` | Edit bio, pic, skills |
| Public Profile | `/profile/:id` | View anyone's profile + send request |
| Requests | `/requests` | Sent/received tabs, accept/reject |
| Sessions | `/sessions` | Upcoming/past, schedule, complete, review |
| Admin Panel | `/admin` | User management + platform stats |

---

## 🌟 Key Concepts Demonstrated

- **JWT Authentication** with bcrypt password hashing
- **RBAC** (Role-Based Access Control) — user vs admin
- **Matching engine** using MongoDB `$in` array queries
- **Request lifecycle** — pending → accepted → session created
- **Session lifecycle** — scheduled → completed → review unlocked
- **Auto average rating** recalculation on each new review
- **React Context** for global auth state
- **Axios interceptors** for automatic auth headers
- **Protected Routes** — redirect to login if not authenticated
- **Proxy setup** in Vite to avoid CORS during development

---

## 💡 Create an Admin Account

After registering, manually update the role in MongoDB Atlas:
1. Open MongoDB Atlas → Browse Collections → users
2. Find your user → click Edit → set `role` to `"admin"`
3. Refresh your app — you'll see the Admin link in navbar

---

## 🚢 Deployment

**Backend on Render.com:**
1. Push code to GitHub
2. Create new Web Service on Render
3. Set root directory to `server`
4. Add environment variables (MONGO_URI, JWT_SECRET)
5. Build command: `npm install`, Start command: `npm start`

**Frontend on Vercel:**
1. Create project on Vercel from GitHub
2. Set root directory to `client`
3. Add env variable: `VITE_API_URL=https://your-render-url.onrender.com`
4. Update `axiosInstance.js` baseURL to use `import.meta.env.VITE_API_URL`
