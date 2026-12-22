# Portfolio REST API Documentation

## Base URLs

### Local Development

```text
http://localhost:3000
```



### Live Deployment

```text
https://portfolio-task3-fullstack.onrender.com
```

## API Overview

**Method:** GET

**Endpoint:** `/api`

Returns project information and available API endpoints.

### Success Response – 200

```json
{
  "success": true,
  "project": "Portfolio REST API",
  "message": "Portfolio API is running successfully!",
  "endpoints": [
    "POST /api/contacts",
    "GET /api/contacts",
    "GET /api/contacts/:id",
    "PUT /api/contacts/:id",
    "DELETE /api/contacts/:id"
  ]
}
```

---

## 1. Create Contact

**Method:** POST

**Endpoint:** `/api/contacts`

Creates a new contact record in the SQLite database.

### Request Body

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "subject": "Portfolio Inquiry",
  "message": "Hello, I am interested in your work."
}
```

### Success Response – 201

```json
{
  "success": true,
  "message": "Contact saved successfully!",
  "contactId": 1
}
```

### Error Responses

- 400 – All fields are required.
- 400 – Invalid email address.
- 500 – Internal server error.

---

## 2. Get All Contacts

**Method:** GET

**Endpoint:** `/api/contacts`

Retrieves all contact records.

### Success Response – 200

```json
{
  "success": true,
  "totalContacts": 1,
  "data": [
    {
      "id": 1,
      "name": "Test User",
      "email": "test@example.com",
      "subject": "Portfolio Inquiry",
      "message": "Hello, I am interested in your work.",
      "created_at": "2026-12-21 10:00:00"
    }
  ]
}
```

---

## 3. Get Contact by ID

**Method:** GET

**Endpoint:** `/api/contacts/:id`

Retrieves a specific contact using its ID.

### Example

```text
/api/contacts/1
```

### Success Response – 200

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "subject": "Portfolio Inquiry",
    "message": "Hello, I am interested in your work.",
    "created_at": "2026-12-21 10:00:00"
  }
}
```

### Error Responses

- 400 – Invalid contact ID.
- 404 – Contact not found.

---

## 4. Update Contact

**Method:** PUT

**Endpoint:** `/api/contacts/:id`

Updates an existing contact record.

### Request Body

```json
{
  "name": "Updated User",
  "email": "updated@example.com",
  "subject": "Updated Inquiry",
  "message": "The contact information has been updated."
}
```

### Success Response – 200

```json
{
  "success": true,
  "message": "Contact updated successfully!"
}
```

### Error Responses

- 400 – Invalid contact ID.
- 400 – All fields are required.
- 400 – Invalid email address.
- 404 – Contact not found.

---

## 5. Delete Contact

**Method:** DELETE

**Endpoint:** `/api/contacts/:id`

Deletes a contact record using its ID.

### Example

```text
/api/contacts/1
```

### Success Response – 200

```json
{
  "success": true,
  "message": "Contact deleted successfully!"
}
```

### Error Responses

- 400 – Invalid contact ID.
- 404 – Contact not found.

---

## Input Validation

The API validates:

- Required contact fields.
- Valid email address format.
- Positive integer contact IDs.
- Existence of contact records before updating or deleting.

## HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Request successful |
| 201 | Contact created |
| 400 | Invalid input |
| 404 | Contact not found |
| 500 | Internal server error |

## Database

SQLite is used for storing contact information through the `better-sqlite3` package.

The database table is named `contacts`.
