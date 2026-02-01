# Laravel 11 + React CRUD System

A modern **full-stack CRUD application** built with **Laravel 11, React (Vite), MySQL, and Docker**, designed to demonstrate real-world backend and frontend architecture, authentication, roles, and permissions.

This project is intended as a **portfolio-ready system**, following best practices and using up-to-date technologies.

---

## 🚀 Tech Stack

### Backend
- Laravel 11
- Laravel Sanctum (API authentication)
- MySQL
- Role-Based Access Control (RBAC)
- REST API
- Docker

### Frontend
- React + Vite
- React Router
- Axios
- Tailwind CSS
- Context API (Auth & Permissions)
- Docker

---

## 🧱 Architecture

```text
[ React (Vite) ]
        |
        v
[ Laravel 11 API ]
        |
        v
[ MySQL Database ]
```

The frontend and backend are fully decoupled and communicate through a REST API secured with Sanctum tokens.

---

## 🔐 Authentication & Authorization

- Token-based authentication using Laravel Sanctum

- Role-based access control (RBAC)

- Permissions enforced at:

  - API route level (can:permission)

  - Controller policies

  - Frontend route protection

  - UI visibility (buttons, menus)

Example permissions:

products.view
products.create
products.edit
products.delete

---

## 📦 Features

- User authentication (login / logout)

- Roles & permissions system

- Protected API routes

- Products CRUD

- Dashboard for authenticated users

- Permission-based UI rendering

- Dockerized local development

---

## 📁 Project Structure

project-root/
├── backend/        # Laravel 11 API
├── frontend/       # React + Vite
├── docker-compose.yml
└── README.md

---

## 🌍 Environment Variables

- Backend (backend/.env)
APP_NAME=Laravel
APP_ENV=local
APP_KEY=
APP_DEBUG=true

DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=laravel
DB_USERNAME=root
DB_PASSWORD=root

SANCTUM_STATEFUL_DOMAINS=localhost

- Frontend (frontend/.env)
VITE_API_URL=http://localhost:8000/api


---

## 📌 .env files are not committed — see .env.example.

---

## 🐳 Local Development (Docker)
Build and run everything
docker compose up --build

---

## Services included:

Laravel API

- React frontend

- MySQL database

---

## 🌱 Database Seeding

Seeders included for:

- Roles

- Permissions

- Demo admin user

Run:

docker compose exec backend php artisan migrate --seed

---

## 🎯 Purpose

This project was built to demonstrate:

- Modern Laravel (v11) API development

- Secure auth with Sanctum

- Clean RBAC implementation

- React + Vite frontend architecture

- Docker-based workflows

- Real-world full-stack integration

---

## 👨‍💻 Author

Developed as a professional portfolio project, focused on clarity, maintainability, and best practices.

---

## 🛣️ Possible Improvements

- Pagination & filters

- Activity logs

- Unit & feature tests

- Multi-role users

- Refresh tokens

- CI/CD pipeline