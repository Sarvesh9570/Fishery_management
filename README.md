# Fishery Management System

This is a full-stack Fishery Management System built with Next.js (Frontend), Express.js (Backend), and MySQL (Database).

## Features

- User authentication (Register/Login) with JWT.
- Two user roles: Fisherman and Buyer.
- **Fisherman Dashboard:** CRUD operations for fish records (name, type, price, quantity, image_url).
- **Buyer Dashboard:** View available fish, place orders.
- **Buyer Orders:** View personal order history.
- Role-based access control for routes.
- Minimal and clean UI with Tailwind CSS.
- Input validation on both frontend and backend.
- Simple success/error alerts.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, React, Tailwind CSS
- **Backend:** Express.js, Node.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)

## Setup Instructions

Follow these steps to set up and run the project locally.

### 1. Database Setup

1.  Ensure you have MySQL installed and running.
2.  Create a new database named `fishery_management`.
3.  Execute the SQL script to create tables:

    ```sql
    -- Create users table
    CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('fisherman', 'buyer') NOT NULL
    );

    -- Create fish table
    CREATE TABLE fish (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        quantity INT NOT NULL,
        image_url VARCHAR(255),
        created_by INT NOT NULL,
        FOREIGN KEY (created_by) REFERENCES users(id)
    );

    -- Create orders table
    CREATE TABLE orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        fish_id INT NOT NULL,
        buyer_id INT NOT NULL,
        quantity INT NOT NULL,
        total_price DECIMAL(10, 2) NOT NULL,
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (fish_id) REFERENCES fish(id),
        FOREIGN KEY (buyer_id) REFERENCES users(id)
    );
    ```

### 2. Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the `backend` directory based on `.env.example`:
    ```
    PORT=5000
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=password
    DB_NAME=fishery_management
    JWT_SECRET=supersecretjwtkey
    ```
    *Replace `password` with your MySQL root password if applicable.*

4.  Start the backend server:
    ```bash
    npm run dev
    ```

### 3. Frontend Setup

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env.local` file in the `frontend` directory based on `.env.example`:
    ```
    NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
    ```

4.  Start the frontend development server:
    ```bash
    npm run dev
    ```

## Usage

- Open your browser to `http://localhost:3000`.
- Register as a Fisherman or Buyer.
- Login with your registered credentials.
- Explore the dashboards and manage fish/orders based on your role.
