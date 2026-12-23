# Portfolio Full-Stack Application

A full-stack personal portfolio website with a REST API, contact management, and user authentication system.

## Project Overview

This project combines a responsive portfolio frontend with a Node.js and Express.js backend. It uses SQLite for database storage and provides contact management and user authentication features.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- SQLite
- better-sqlite3
- bcryptjs
- express-session
- CORS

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
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Features

### Portfolio and Contact Management (Task 3)

- Responsive portfolio website.
- Contact form connected to the backend.
- Create, Read, Update, and Delete contact records.
- SQLite database integration.
- Email and required-field validation.
- Error handling and JSON API responses.

### Authentication and Database Integration (Task 4)

- User registration (Sign Up).
- User login and logout.
- Password hashing using bcryptjs.
- Session management using express-session.
- Protected profile route.
- Forgot password functionality.
- Password reset using a time-limited reset token.
- Input validation and error handling.
- User and password reset information stored in SQLite.

## Installation

1. Clone the repository:

```bash
git clone https://github.com/shubhadakale6750/portfolio-task3-fullstack.git
```

2. Navigate to the project folder:

```bash
cd portfolio-task3-fullstack
```

3. Install dependencies:

```bash
npm install
```

4. Configure environment variables in a `.env` file:

```env
PORT=3000
SESSION_SECRET=your-strong-random-secret
NODE_ENV=development
```

5. Start the server:

```bash
npm start
```

6. Open the application:

```text
http://localhost:3000
```

The SQLite database tables are created automatically when the server starts.

## API Endpoints

### Contact APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/contacts | Create a contact |
| GET | /api/contacts | Get all contacts |
| GET | /api/contacts/:id | Get contact by ID |
| PUT | /api/contacts/:id | Update a contact |
| DELETE | /api/contacts/:id | Delete a contact |

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register a new user |
| POST | /api/login | Login user |
| POST | /api/logout | Logout user |
| GET | /api/profile | Get protected user profile |
| POST | /api/forgot-password | Request password reset |
| POST | /api/reset-password | Reset user password |

## Authentication Flow

1. A new user registers with name, email, and password.
2. The password is hashed using bcryptjs before being stored.
3. The user logs in using their registered email and password.
4. The backend verifies the password and creates a session.
5. The protected profile route checks whether the user is logged in.
6. The logout endpoint destroys the active session.
7. A user can request a password reset using their registered email.
8. A time-limited reset token is used to set a new password.

## Database

The application uses SQLite through better-sqlite3.

### Contacts Table

| Column | Data Type | Constraint |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| name | TEXT | NOT NULL |
| email | TEXT | NOT NULL |
| subject | TEXT | NOT NULL |
| message | TEXT | NOT NULL |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

### Users Table

| Column | Data Type | Constraint |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| name | TEXT | NOT NULL |
| email | TEXT | UNIQUE, NOT NULL |
| password | TEXT | NOT NULL |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

### Password Resets Table

| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| user_id | INTEGER | Associated user |
| token_hash | TEXT | Hashed reset token |
| expires_at | DATETIME | Token expiration time |
| created_at | DATETIME | Creation timestamp |

## Security Measures

- Passwords are hashed using bcryptjs.
- Password reset tokens are stored as SHA-256 hashes.
- Reset tokens expire after 15 minutes and are deleted after successful use.
- Sessions use HTTP-only cookies.
- Production cookies are configured with Secure and SameSite settings.
- Session IDs are regenerated after successful registration and login.
- Protected routes require an authenticated session.
- Input validation and error handling are implemented.

**Deployment note:** Configure a strong SESSION_SECRET and a persistent session store before production deployment. The default express-session MemoryStore is suitable only for local development and testing. Production password reset also requires an email delivery service; the current reset-token display is for development testing only.

## Testing

The following features have been tested locally:

- User registration.
- User login.
- Protected profile access.
- Logout and access denial after logout.
- Forgot password request.
- Password reset.
- Login using the new password.
- Contact form submission.
- Contact CRUD API operations.
- Input validation and error handling.

## Author

Portfolio Full-Stack Project
