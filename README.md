
# Expense Tracker

Expense Tracker is a full-stack web application that helps you record, categorize, and analyze your expenses. It features a React frontend and a Node.js/Express backend with a MySQL database.

## Features
- Add, view, and categorize expenses
- Analyze spending patterns
- Modern, responsive UI (React + Vite)
- RESTful API backend (Express)
- MySQL database for persistent storage

---

## Getting Started (Local Development)

Follow these steps to run the project locally:

### 1. Clone the repository

```bash
git clone <repo-url>
cd expense-tracker
```

### 2. Set up the MySQL Database

Start your MySQL server, then run the following SQL to create the database and table:

```sql
CREATE DATABASE IF NOT EXISTS expense_analysis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE expense_analysis;
CREATE TABLE IF NOT EXISTS expenses (
	id INT AUTO_INCREMENT PRIMARY KEY,
	date DATE NOT NULL,
	reason VARCHAR(255),
	category VARCHAR(255),
	description TEXT,
	amount DECIMAL(10,2) NOT NULL,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. Configure Environment Variables

Create a `.env` file in the `server` directory with the following content (edit values as needed):

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=expense_analysis
```

### 4. Install Dependencies

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd ../client
npm install
```

### 5. Run the Applications

#### Start the Backend API
```bash
cd server
npm run dev
# or: npm start
```
The backend will run on `http://localhost:4000` by default.

#### Start the Frontend
```bash
cd client
npm run dev
```
The frontend will run on `http://localhost:5173` by default.

---

## API & Frontend Configuration

The frontend expects the backend API at `http://localhost:4000/api` by default. To change this, create a `.env` file in the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

---

## Folder Structure

- `client/` — React frontend (Vite)
- `server/` — Express backend API

---

## License
MIT