# BRAC University Parking Management System

A comprehensive, full-stack web application designed to manage parking operations for students, faculty, staff, and visitors at BRAC University. The system streamlines vehicle registration, reservations, and real-time availability tracking while automating fee calculations, fine issuance, and administrative reporting.

## Features
- **User & Vehicle Registration**: Self-service registration for students, faculty, staff, and visitors, along with vehicle and parking permit management.
- **Real-Time Slot Availability**: Live, color-coded zone and slot status monitoring, reflecting immediate physical occupancy.
- **Date-Bounded Reservations**: Users can reserve parking slots up to 7 days in advance, with built-in conflict prevention for overlapping time windows.
- **Check-In/Out & Automated Fees**: Automated tracking of entry and exit times with dynamic fee calculation based on role and duration.
- **Fines & Online Payments**: System-issued fines for parking violations and a payment portal for settling both fines and regular parking fees.
- **Notifications**: Real-time alerts for reservation confirmations, expiring permits, and newly issued fines.
- **Admin Dashboard & Reports**: Comprehensive tools for user management, slot maintenance, forced cancellations, and analytical reports on system usage and revenue.
- **BRAC-Themed UI**: A professional, responsive, and cohesive design system matching BRAC University's brand identity.

## Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens) with HttpOnly cookies

## Project Structure
- `Database/` — Contains database schema definitions and initial seed data SQL files.
- `Backend/` — Node.js Express server housing the REST API, middleware, and raw SQL queries.
- `Frontend/` — React application with pages, components, and services for interacting with the backend.

## Prerequisites
- **Node.js** (v18.0 or higher recommended)
- **npm** (comes with Node.js)
- **XAMPP** (or any local MySQL server with phpMyAdmin)
- A code editor (like VS Code)

## Setup Instructions

### 1. Database Setup
1. Open the XAMPP Control Panel and start the **MySQL** module.
2. Navigate to `http://localhost/phpmyadmin` in your browser.
3. Create a new database named exactly: `brac_parking`.
4. Select the `brac_parking` database, go to the "Import" tab, and import the `Database/schema.sql` file.
5. Once the schema is created, import the `Database/seed.sql` file in the same way to populate the database with initial test data.

### 2. Backend Setup
1. Open a terminal and navigate to the Backend directory:
   ```bash
   cd Backend
   ```
2. Copy the example environment file to create your own configuration:
   ```bash
   cp .env.example .env
   ```
3. Open the `.env` file and fill in the following values:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=brac_parking

   JWT_SECRET=supersecretjwtkey_change_in_production
   PORT=5000
   ```
4. Install the backend dependencies:
   ```bash
   npm install
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *A successful startup will show a message like `Server running on port 5000`.*

### 3. Frontend Setup
1. Open a new terminal and navigate to the Frontend directory:
   ```bash
   cd Frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the local URL provided (usually `http://localhost:5173`).

## Default Test Accounts

**Important Note:** While `Database/seed.sql` inserts test accounts for all roles (student, faculty, staff, visitor, admin), the password hashes provided in the seed data are **placeholders** and will not work for logging in directly.

To test the system, you must register new accounts of each role via the public **Register** page. 

*To gain admin access, register a standard user and then manually change their `role` column to `'admin'` directly in the `brac_parking.Users` table via phpMyAdmin.*

## API Overview

The Backend provides a RESTful API accessible under `/api/...`. The main endpoint groups include:
- `/api/auth` — Registration, login, logout, and session validation.
- `/api/vehicles` — Vehicle registration and management.
- `/api/permits` — Permit issuance, renewal, and cancellation.
- `/api/zones` — Zone creation, updates, and summary retrieval.
- `/api/slots` — Slot management and real-time availability checks.
- `/api/reservations` — Making and cancelling date-bounded slot reservations.
- `/api/records` — Vehicle check-in and check-out operations.
- `/api/fines` — Fine issuance and tracking.
- `/api/payments` — Payment processing for fines and parking fees.
- `/api/notifications` — Retrieving and acknowledging user alerts.
- `/api/reports` — Admin-only metrics for system usage, revenue, and occupancy.
- `/api/admin` — User role and status management.

## Academic Context
This project was developed as a course project for CSE370 (Database Systems) at BRAC University by Group 262-070, led by Sadid Ahmed.

## License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
