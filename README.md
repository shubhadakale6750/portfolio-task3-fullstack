

# Portfolio Full-Stack Application

A responsive personal portfolio website with a REST API, contact management, user authentication, and password reset functionality.

## Project Overview

This project combines a frontend portfolio website with a Node.js and Express.js backend. It uses PostgreSQL for persistent database storage and provides contact management and authentication features.

## Live URLs

- **Task 4 Frontend:** https://portfolio-task3-fullstack-b0u81rptf-shubhu5.vercel.app/
- **Backend API:** https://portfolio-task3-fullstack.onrender.com

## Technologies Used

- HTML5, CSS3, JavaScript
- Node.js and Express.js
- PostgreSQL
- bcryptjs
- express-session
- connect-pg-simple
- CORS
- Resend Email API
- Vercel and Render

## Features

### Task 3 – Portfolio and Contact Management

- Responsive portfolio website.
- Contact form connected to backend.
- Create, Read, Update, and Delete contact records.
- Email and required-field validation.
- REST API integration.

### Task 4 – Authentication System

- User registration.
- User login and logout.
- Password hashing using bcryptjs.
- Session management using express-session.
- PostgreSQL-based session storage.
- Protected user profile route.
- Forgot password functionality.
- Password reset using time-limited tokens.
- Password reset email delivery using Resend.
- Input validation and error handling.

## Project Structure

```text
portfolio-task3-fullstack/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── server.js
│   └── database/
│       └── db.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/shubhadakale6750/portfolio-task3-fullstack.git
```

2. Open the project folder:

```bash
cd portfolio-task3-fullstack
```

3. Install dependencies:

```bash
npm install
```

4. Configure environment variables in `backend/.env`:

```env
PORT=3000
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_strong_session_secret
NODE_ENV=development
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_verified_sender_email
FRONTEND_URL=http://localhost:3000
```

Do not upload `.env` files or secret credentials to GitHub.

5. Start the backend:

```bash
npm start
```

## API Endpoints

### Contact APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contacts` | Create contact |
| GET | `/api/contacts` | Get all contacts |
| GET | `/api/contacts/:id` | Get contact by ID |
| PUT | `/api/contacts/:id` | Update contact |
| DELETE | `/api/contacts/:id` | Delete contact |

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Login user |
| POST | `/api/logout` | Logout user |
| GET | `/api/profile` | Get protected user profile |
| POST | `/api/forgot-password` | Request password reset |
| POST | `/api/reset-password` | Reset password |

## Database

The application uses PostgreSQL.

### Tables

- **contacts:** Stores contact form submissions.
- **users:** Stores registered user details and hashed passwords.
- **password_resets:** Stores hashed reset tokens and their expiration times.
- **sessions:** Stores user session information.

Database tables are initialized automatically when the backend starts.

## Security Measures

- Passwords are hashed using bcryptjs.
- Reset tokens are stored as SHA-256 hashes.
- Reset tokens expire after a limited time.
- Sessions are stored in PostgreSQL.
- HTTP-only session cookies are used.
- Session IDs are regenerated after successful login and registration.
- Protected routes require an authenticated session.
- Input validation and error handling are implemented.

## Authentication Flow

1. **Registration:** A new user submits their name, email, and password. The backend validates the input, hashes the password using bcryptjs, and stores the user in PostgreSQL.
2. **Login:** The user submits their email and password. The backend verifies the credentials and creates an authenticated session.
3. **Session Management:** Session information is stored in PostgreSQL using connect-pg-simple. The browser sends the session cookie with authenticated requests.
4. **Protected Routes:** The `/api/profile` route checks whether the user has an authenticated session. Unauthenticated requests are rejected.
5. **Logout:** The logout endpoint destroys the current session.
6. **Forgot Password:** The user submits their registered email address. A password reset token is generated and sent by email using Resend.
7. **Password Reset:** The backend verifies the reset token and its expiration, hashes the new password, updates the database, and invalidates the reset token.

## Testing

The following features have been tested:

- User registration.
- User login and logout.
- Protected profile access.
- Access denial after logout.
- Forgot password email.
- Password reset.
- Login using the new password.
- Contact form submission.
- Contact CRUD operations.

## Deployment

- Frontend hosted on Vercel.
- Backend hosted on Render.
- Database hosted on Render PostgreSQL.

## Author

Portfolio Full-Stack Project

## Task 5 – Project Management System

A full-stack project management application with complete CRUD functionality.

### Features
- Create new projects.
- View all projects.
- Update existing projects.
- Delete projects.
- Search projects by keyword.
- Filter projects by category.
- Pagination with 5 projects per page.
- Loading and error handling.
- PostgreSQL database integration.

### Live URLs
- Frontend: https://portfolio-task5-frontend.vercel.app/
- Backend API: https://portfolio-task5-backend.onrender.com

### Technologies Used
- HTML5, CSS3, JavaScript
- Node.js and Express.js
- PostgreSQL
- REST API
- Vercel and Render

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create project |
| GET | `/api/projects` | Get projects with search, filter and pagination |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Architecture Overview
The frontend is built using HTML, CSS and JavaScript and communicates with the Node.js/Express backend through REST APIs. The backend handles project CRUD operations and stores project data in PostgreSQL. The frontend is deployed on Vercel and the backend is deployed on Render.

### Setup Instructions

1. Clone the repository:
   `git clone -b task5-crud https://github.com/shubhadakale6750/portfolio-task3-fullstack.git`

2. Open the project folder:
   `cd portfolio-task3-fullstack`

3. Install dependencies:
   `npm install`

4. Create `backend/.env` and configure:
   - `PORT=3000`
   - `DATABASE_URL=your_postgresql_connection_string`
   - `SESSION_SECRET=your_strong_session_secret`
   - `NODE_ENV=development`

5. Start the application:
   `npm start`

6. Open `http://localhost:3000` in your browser.

The Express server serves the frontend from the public folder and handles REST API requests. PostgreSQL stores project data persistently.

Do not upload `.env` files or secret credentials to GitHub.

