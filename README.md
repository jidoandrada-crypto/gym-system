# Gym Management System

A full-stack gym management application for membership plans, camera monitoring, maintenance tracking, and financial records.

## Features

- Admin login
- Plan management
- Camera location overview
- Maintenance schedules
- Equipment guides
- Fault reporting procedures
- Member records
- Check-in records
- Payment records
- Expense records
- Responsive gym-themed interface

## Demo Account

```text
Username: admin
Password: password
```

## Project Structure

```text
gym-system/
├── backend/       # Spring Boot REST API
├── frontend/      # React + TypeScript + Vite interface
├── cloudflare/    # Cloudflare deployment configuration
└── .github/       # GitHub configuration
```

## Frontend Setup

### Requirements

- Node.js 18 or newer
- npm

### Run locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production build

```bash
cd frontend
npm run build
```

The generated files will be available in `frontend/dist`.

## Backend Setup

### Requirements

- Java 17 or newer
- Maven

### Run locally

```bash
cd backend
mvn spring-boot:run
```

The backend uses the Spring Boot application in `src/main/java/com/gym/GymApplication.java`.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- CSS

### Backend

- Java
- Spring Boot
- Maven
- Docker

## Deployment

Deployment folders are included for:

- **GitHub:** `.github/`
- **Cloudflare:** `cloudflare/`

## License

This project is for development and educational use.
