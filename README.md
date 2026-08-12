# Military Asset Management System

An enterprise-style Military Asset Management System built using React, Node.js, Express.js, and PostgreSQL (Neon). The system provides centralized visibility and control over military assets such as weapons, vehicles, and ammunition across multiple military bases.

## Project Overview

The Military Asset Management System is designed to manage and track critical military equipment across different bases.

The application provides:

- Real-time inventory visibility
- Purchase tracking
- Base-to-base asset transfers
- Personnel assignments
- Asset expenditures
- Role-Based Access Control (RBAC)
- JWT-based authentication
- Password hashing using bcryptjs
- Centralized audit logging
- Dashboard inventory calculations
- PostgreSQL transactional data management

---

## Technology Stack

### Frontend

- React.js
- Vite
- React Router
- Vanilla CSS
- Lucide React
- JavaScript (ES6+)

### Backend

- Node.js
- Express.js
- JavaScript ES Modules
- JWT
- bcryptjs
- Helmet
- CORS

### Database

- PostgreSQL
- Neon PostgreSQL
- node-postgres (`pg`)

### Development Tools

- Visual Studio Code
- Postman
- Git & GitHub
- npm

---


                    ┌──────────────────────┐
                    │      React Frontend  │
                    │        (Vite)        │
                    └──────────┬───────────┘
                               │
                               │ HTTP / REST API
                               ▼
                    ┌──────────────────────┐
                    │    Express Backend   │
                    │       Node.js        │
                    └──────────┬───────────┘
                               │
                 ┌─────────────┼─────────────┐
                 │             │             │
                 ▼             ▼             ▼
             JWT Auth        RBAC       Business Logic
                 │             │             │
                 └─────────────┼─────────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   Neon PostgreSQL    │
                    │      Database        │
                    └──────────────────────┘