# 🏥 Hospital Waste Management System

A full-stack web application to monitor, manage, and optimize waste collection within hospitals.

---

## 📋 Tech Stack

| Layer      | Technology                         |
|------------|-------------------------------------|
| Frontend   | React.js, React Router DOM, Axios   |
| Backend    | Node.js, Express.js                 |
| Database   | MySQL (mysql2, connection pooling)  |
| Auth       | JWT Authentication                  |
| Styling    | Custom CSS (Hospital Theme)         |

---

## 🗂️ Project Structure

```
hospital-waste-management/
├── backend/
│   ├── config/           # Database configuration
│   ├── controllers/      # Route handlers
│   ├── database/         # SQL schema + seed script
│   ├── middleware/        # JWT auth middleware
│   ├── models/
│   ├── routes/           # Express routes
│   ├── services/         # Notification service
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/      # Auth context
    │   ├── layouts/      # MainLayout (Sidebar + Topbar)
    │   ├── pages/        # All 7 pages
    │   ├── services/     # Axios API service
    │   ├── styles/       # Global CSS
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── .env.example
```

---

## ⚙️ Setup Instructions

### Step 1 — MySQL Database Setup

1. Open MySQL Workbench or your MySQL client.
2. Run the SQL script to create the database, tables, and seed data:

```sql
SOURCE /path/to/hospital-waste-management/backend/database/database.sql;
```

Or use the command line:

```bash
mysql -u root -p < backend/database/database.sql
```

Or use the Node seed script (after setting up `.env`):

```bash
cd backend
npm install
npm run seed
```

---

### Step 2 — Backend Setup

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Edit .env with your MySQL credentials
#    Open .env and update:
#    DB_HOST=localhost
#    DB_USER=root
#    DB_PASSWORD=your_password
#    DB_NAME=hospital_waste_management
#    JWT_SECRET=change_this_to_a_long_random_string

# 4. Start the development server
npm run dev
```

Backend will run at: **http://localhost:5000**

---

### Step 3 — Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Start the development server
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

## 🔐 Default Login Credentials

| Field    | Value      |
|----------|------------|
| Username | `admin`    |
| Password | `password` |

---

## 🌐 API Endpoints

### Authentication
| Method | Endpoint            | Description   |
|--------|---------------------|---------------|
| POST   | `/api/auth/login`   | Admin login   |
| POST   | `/api/auth/logout`  | Logout        |
| GET    | `/api/auth/me`      | Get current user |

### Dashboard
| Method | Endpoint          | Description         |
|--------|-------------------|---------------------|
| GET    | `/api/dashboard`  | Get summary stats   |

### Bins
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| GET    | `/api/bins`           | Get all bins    |
| POST   | `/api/bins`           | Create bin      |
| PUT    | `/api/bins/:id`       | Update bin      |
| DELETE | `/api/bins/:id`       | Delete bin      |
| POST   | `/api/bins/:id/assign`| Assign staff    |

### Wards
| Method | Endpoint         | Description    |
|--------|------------------|----------------|
| GET    | `/api/wards`     | Get all wards  |
| POST   | `/api/wards`     | Create ward    |
| PUT    | `/api/wards/:id` | Update ward    |
| DELETE | `/api/wards/:id` | Delete ward    |

### Staff
| Method | Endpoint                   | Description         |
|--------|----------------------------|---------------------|
| GET    | `/api/staff`               | Get all staff       |
| POST   | `/api/staff`               | Add staff           |
| PUT    | `/api/staff/:id`           | Update staff        |
| DELETE | `/api/staff/:id`           | Delete staff        |
| POST   | `/api/staff/:id/clean`     | Mark bin as cleaned |
| POST   | `/api/staff/:id/assign-bin`| Assign bin to staff |

### Pickup History
| Method | Endpoint       | Description           |
|--------|----------------|-----------------------|
| GET    | `/api/pickups` | Get all pickup logs   |
| POST   | `/api/pickups` | Create pickup record  |

### Notifications
| Method | Endpoint                            | Description          |
|--------|-------------------------------------|----------------------|
| GET    | `/api/notifications`                | Get all notifications|
| GET    | `/api/notifications/unread-count`   | Get unread count     |
| PATCH  | `/api/notifications/:id/read`       | Mark one as read     |
| PATCH  | `/api/notifications/mark-all-read`  | Mark all as read     |

---

## 🎨 UI Pages

| Page             | Path             | Description                          |
|------------------|------------------|--------------------------------------|
| Login            | `/login`         | JWT-secured admin login              |
| Dashboard        | `/dashboard`     | Stats, critical alerts, recent logs  |
| Bin Management   | `/bins`          | Full CRUD, fill-level color coding   |
| Ward Management  | `/wards`         | Full CRUD with bin count             |
| Staff Management | `/staff`         | Full CRUD, mark cleaned, assign bin  |
| Pickup History   | `/pickups`       | Full log with search & filter        |
| Notifications    | `/notifications` | Color-coded alerts with mark-as-read |

---

## 🔔 Fill Level Color Logic

| Level     | Color  | Status   |
|-----------|--------|----------|
| ≥ 80%     | 🔴 Red    | Critical |
| 70% – 79% | 🟡 Yellow | Warning  |
| < 70%     | 🔵 Blue   | Normal   |

---

## 🗃️ Database Tables

| Table            | Description                      |
|------------------|----------------------------------|
| `users`          | Admin login accounts             |
| `wards`          | Hospital ward information        |
| `staff`          | Waste collection staff           |
| `bins`           | Waste bins with fill levels      |
| `pickup_history` | Record of all bin cleanings      |
| `notifications`  | System-generated alerts          |

---

## 📦 Sample Data Included

- ✅ 1 Admin user (admin/password)
- ✅ 10 Wards
- ✅ 20 Staff Members
- ✅ 50 Bins
- ✅ 100 Pickup History Records
- ✅ 25 Notifications (critical, warning, info)

---

## 🛠️ Environment Variables

### Backend `.env`
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=hospital_waste_management
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Production Build

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
NODE_ENV=production npm start
```

---

## 📞 Support

For issues, check that:
1. MySQL is running and credentials in `.env` are correct
2. Both backend (port 5000) and frontend (port 5173) are running
3. The database SQL script ran successfully
4. JWT_SECRET is set in backend `.env`
