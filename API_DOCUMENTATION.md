

# Portfolio Backend API Documentation

**Base URL**

```text
https://portfolio-task3-fullstack.onrender.com
```

All API requests and responses use JSON unless otherwise specified.

## 1. Contact Management APIs

### Create Contact

- **Method:** POST
- **Endpoint:** `/api/contacts`

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "subject": "Portfolio Inquiry",
  "message": "Hello, I am interested in your work."
}
```

### Get All Contacts

- **Method:** GET
- **Endpoint:** `/api/contacts`

Returns the stored contact records.

### Get Contact by ID

- **Method:** GET
- **Endpoint:** `/api/contacts/:id`

### Update Contact

- **Method:** PUT
- **Endpoint:** `/api/contacts/:id`

### Delete Contact

- **Method:** DELETE
- **Endpoint:** `/api/contacts/:id`

## 2. Authentication APIs

### User Registration

- **Method:** POST
- **Endpoint:** `/api/register`

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "your_password"
}
```

Creates a new user account. Passwords are hashed before storage.

### User Login

- **Method:** POST
- **Endpoint:** `/api/login`

Request body:

```json
{
  "email": "test@example.com",
  "password": "your_password"
}
```

Authenticates the user and creates a session.

### User Logout

- **Method:** POST
- **Endpoint:** `/api/logout`

Destroys the current user session.

### Protected User Profile

- **Method:** GET
- **Endpoint:** `/api/profile`

Requires a valid authenticated session.

If the user is not logged in, access is denied.

### Forgot Password

- **Method:** POST
- **Endpoint:** `/api/forgot-password`

Request body:

```json
{
  "email": "test@example.com"
}
```

Sends password reset instructions using the Resend email service.



### Reset Password

- **Method:** POST
- **Endpoint:** `/api/reset-password`

Request body:

```json
{
  "email": "test@example.com",
  "token": "reset_token_received_by_email",
  "newPassword": "NewPassword123"
}
```

**Requirements:**
- Valid registered email address.
- Valid, non-expired reset token.
- New password must contain at least 8 characters.

On success, the password is updated and reset tokens for that user are deleted.

### Authentication Request Flow

1. Register using `POST /api/register`.
2. Login using `POST /api/login`.
3. After successful login, the server creates a session and sends a session cookie.
4. Include the session cookie in subsequent authenticated requests.
5. Access `GET /api/profile` to retrieve the logged-in user's profile.
6. Use `POST /api/logout` to destroy the current session.

For frontend requests, use `credentials: "include"` so the browser sends session cookies with API requests.

## 3. Authentication and Sessions

- Authentication uses express-session.
- Session data is stored in PostgreSQL using connect-pg-simple.
- Passwords are hashed using bcryptjs.
- Protected routes require a valid session.
- Session cookies are sent with credentials enabled.

## 4. Database

PostgreSQL is used for persistent data storage.

Database tables:

- `contacts`
- `users`
- `password_resets`
- `sessions`

Tables are initialized automatically when the backend starts.

## 5. Error Handling

The API returns appropriate HTTP status codes and JSON error messages for invalid input, authentication failures, missing records, and server errors.

## 6. Deployment

**Frontend:**  
https://portfolio-task3-fullstack-b0u81rptf-shubhu5.vercel.app/

**Backend:**  
https://portfolio-task3-fullstack.onrender.com

**Source Code:**  
https://github.com/shubhadakale6750/portfolio-task3-fullstack

