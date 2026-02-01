## Expense Analysis Server

### MySQL schema

Run this once to create the database and table:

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

### Environment variables

Create a `.env` file in the `server` folder:

```bash
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=expense_analysis
```


