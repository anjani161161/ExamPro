# ExamPro - Online Examination & Result Management System

## Overview

ExamPro is a full-stack MERN-based Online Examination and Result Management System designed for educational institutions, coaching centers, and academic organizations.

The platform supports three user roles:

* Student
* Teacher
* Admin

Students can attempt exams, view results, and track performance.

Teachers can create exams, manage questions, publish results, and monitor student performance.

Admins can manage users, exams, analytics, and overall system operations.

---

## Features

### Authentication

* JWT Authentication
* Secure Login & Registration
* Role-Based Access Control
* Protected Routes

### Student Module

* Dashboard
* Available Exams
* Exam Attempt System
* Auto Evaluation
* Leaderboard
* Results
* Profile Management

### Teacher Module

* Dashboard
* Create Exams
* Manage Exams
* Question Bank
* Student Results
* Publish Results
* Attendance Tracking

### Admin Module

* Dashboard Analytics
* Manage Students
* Manage Teachers
* Manage Exams
* System Statistics
* Result Management

---

## Tech Stack

### Frontend

* React.js
* Vite
* React Router
* Axios
* Context API

### Backend

* Node.js
* Express.js
* JWT
* bcrypt

### Database

* MongoDB Atlas
* Mongoose

---

## Folder Structure

ExamPro/

├── frontend/

├── backend/

├── README.md

└── .gitignore

---

## Environment Variables

### Backend (.env)

PORT=5000

MONGODB_URI=YOUR_MONGODB_ATLAS_URI

JWT_SECRET=YOUR_SECRET_KEY

CORS_ORIGIN=http://localhost:5173

### Frontend (.env)

VITE_API_BASE_URL=http://localhost:5000/api

---

## Installation

### Backend

cd backend

npm install

npm run dev

### Frontend

cd frontend

npm install

npm run dev

---

## Deployment

### Frontend

Deploy on Vercel

### Backend

Deploy on Render

### Database

MongoDB Atlas

---

## Future Enhancements

* PDF Result Export
* CSV Export
* Email Notifications
* AI-Based Exam Analytics
* Multi-Institute Support

---

## Author

Inkunika Rana
B.Tech Computer Science And Engeneering