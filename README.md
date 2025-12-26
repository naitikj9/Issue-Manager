# Campus Issue Reporting System

A full-stack React Native (Expo) mobile application for reporting and managing campus issues.

## Tech Stack

- **Frontend:** React Native (Expo) with Expo Router
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **Authentication:** JWT

## Features

### Student Features
- User registration & login
- Create issues with Title, Description, Category, and optional Photo
- View all issues raised by them
- Track issue status (Open, In Progress, Resolved)
- Filter issues by category and status

### Admin Features
- View all reported issues
- Dashboard with statistics (Total, Open, In Progress, Resolved)
- Update issue status and add remarks
- Delete issues

## Categories
- Electrical
- Water
- Internet
- Infrastructure

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/register | Register new student |
| POST | /api/login | Login user |
| GET | /api/user | Get current user |
| POST | /api/issues | Create new issue |
| GET | /api/issues | Get all issues (with filters) |
| GET | /api/issues/:id | Get single issue |
| PUT | /api/issues/:id | Update issue (admin) |
| DELETE | /api/issues/:id | Delete issue (admin) |
| GET | /api/stats | Get statistics (admin) |

## Credentials

### Admin Login
- Email: `admin@test.com`
- Password: `admin123`

### Student
- Register via the app

## Running Locally

### Backend
```bash
cd backend
npm install
node server.js
```

### Frontend
```bash
cd frontend
yarn install
yarn expo start
```
