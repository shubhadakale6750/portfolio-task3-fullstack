## API Documentation

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for complete API details.
# Portfolio Full-Stack REST API

A full-stack personal portfolio website built using HTML, CSS, JavaScript, Node.js, Express.js, and SQLite.

## Project Overview

This project combines a responsive portfolio frontend with a REST API backend. The contact form submits user information to the backend, which validates and stores the information in an SQLite database.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- SQLite
- better-sqlite3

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

- Portfolio website frontend
- Contact form integration with backend
- Create, Read, Update, and Delete contact records
- SQLite database integration
- Email and required-field validation
- Error handling with appropriate HTTP status codes
- JSON API responses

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

4. Start the server:

   ```bash
   npm start
   ```

5. Open the application:

   ```text
   http://localhost:3000
   ```

The SQLite database and contacts table are created automatically when the server starts.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/contacts | Create a contact |
| GET | /api/contacts | Get all contacts |
| GET | /api/contacts/:id | Get contact by ID |
| PUT | /api/contacts/:id | Update a contact |
| DELETE | /api/contacts/:id | Delete a contact |

## Sample Request

POST `/api/contacts`

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "subject": "Portfolio Contact",
  "message": "Testing contact form"
}
```

## Database

The project uses SQLite through the better-sqlite3 package.

The contacts table has the following structure:

| Column | Data Type | Constraint |
|---|---|---|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| name | TEXT | NOT NULL |
| email | TEXT | NOT NULL |
| subject | TEXT | NOT NULL |
| message | TEXT | NOT NULL |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

The database and contacts table are created automatically when the backend server starts.



## Validation and Error Handling

- All contact fields are required.
- Email addresses are validated.
- Invalid contact IDs return an appropriate error.
- Missing contacts return HTTP 404.
- Invalid input returns HTTP 400.
- Server errors return HTTP 500.

## Testing

The following operations have been tested locally:

- Create contact
- Get all contacts
- Get contact by ID
- Update contact
- Delete contact
- Invalid email validation
- Invalid contact ID validation

## Author

Portfolio REST API Project
