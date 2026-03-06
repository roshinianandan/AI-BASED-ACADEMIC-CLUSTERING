# 🎓 AI-Based Academic Performance Clustering System

A full-stack MERN web application that clusters students into performance groups using rule-based AI logic, with dashboards, suggestions, and an AI-powered chatbot.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Bootstrap 5, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT (JSON Web Tokens) |
| AI Chatbot | Anthropic Claude API |

---

## 📁 Project Structure

```
academic-clustering/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── recordController.js
│   │   └── chatbotController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   └── AcademicRecord.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── records.js
│   │   └── chatbot.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Navbar.js
        │   └── LoadingSpinner.js
        ├── context/
        │   └── AuthContext.js
        ├── pages/
        │   ├── Login.js
        │   ├── admin/
        │   │   ├── AdminDashboard.js
        │   │   └── ManageUsers.js
        │   ├── faculty/
        │   │   ├── FacultyDashboard.js
        │   │   └── ManageRecords.js
        │   └── student/
        │       ├── StudentDashboard.js
        │       ├── MyRecords.js
        │       ├── Suggestions.js
        │       └── Chatbot.js
        ├── utils/
        │   └── api.js
        ├── App.js
        ├── App.css
        └── index.js
```

---

## ⚙️ Features

### 🔐 Authentication
- JWT-based login system
- Role-based access: **Admin**, **Faculty**, **Student**
- Protected routes per role

### 👤 User Management (Admin)
- Add / Edit / Delete users
- Filter by role, search by name/email/ID
- View user stats

### 📋 Academic Records (Faculty)
- Add, update, delete student records
- Each record: Student ID, Department, Term, Attendance, CGPA, Internal Marks, Backlogs
- Auto-calculated performance cluster

### 📊 Performance Clustering (AI Logic)
| Cluster | Criteria |
|---------|----------|
| **A – High Performer** | CGPA ≥ 8 AND Attendance ≥ 75% AND Internal ≥ 70 AND Backlogs = 0 |
| **B – Medium Performer** | CGPA ≥ 6.5 AND Attendance ≥ 65% AND Backlogs ≤ 1 |
| **C – Low Performer** | All other cases |

### 🎓 Student Dashboard
- KPI cards: Attendance, CGPA, Internal Marks, Backlogs
- Visual cluster badge
- Academic summary
- Progress bars with targets

### 💡 Suggestions Engine
- Auto-generated personalized suggestions per metric
- Improvement roadmap per cluster
- Performance metrics with target lines

### 🤖 AI Chatbot
- Powered by Anthropic Claude API
- Specialized academic advisor persona (AcadBot)
- Suggested questions
- Full conversation history

---

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and setup Backend

```bash
cd backend
npm install
```

Edit `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/academic_clustering
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
```

Start backend:
```bash
npm run dev     # development (with nodemon)
npm start       # production
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on: http://localhost:3000
Backend API runs on: http://localhost:5000

### 3. Initialize Demo Data

Visit http://localhost:3000/login and click **⚡ Initialize Demo Data** to create the first admin account.

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@academic.com | admin123 |
| Faculty | faculty@academic.com | faculty123 |
| Student | student@academic.com | student123 |

*Faculty and Student demo accounts can be created by Admin after seeding.*

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/seed` | Seed admin |

### Users (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| POST | `/api/users` | Create user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| GET | `/api/users/stats` | User statistics |

### Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/records` | Get all records (Admin/Faculty) |
| GET | `/api/records/my-records` | Student's own records |
| GET | `/api/records/stats` | Cluster statistics |
| POST | `/api/records` | Create record (Faculty/Admin) |
| PUT | `/api/records/:id` | Update record (Faculty/Admin) |
| DELETE | `/api/records/:id` | Delete record (Faculty/Admin) |

### Chatbot
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chatbot/chat` | Send message to AI |
| GET | `/api/chatbot/suggestions` | Get suggested questions |

---

## 🏗️ Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=strong_random_secret_here
```

### Build Frontend
```bash
cd frontend
npm run build
```

Then serve the `build/` folder with your backend or a static host (Vercel, Netlify, etc.).

---

## 📄 License
MIT License — Free to use for academic and educational purposes.
