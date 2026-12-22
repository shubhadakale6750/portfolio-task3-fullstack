
const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const db = require("./database/db");

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

const publicPath = path.join(__dirname, "../public");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Email validation
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate contact fields
function validateContact(body) {
    const { name, email, subject, message } = body;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof subject !== "string" ||
        typeof message !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !subject.trim() ||
        !message.trim()
    ) {
        return "All fields are required.";
    }

    if (!validEmail(email.trim())) {
        return "Invalid email address.";
    }

    return null;
}

// API Home Route
app.get("/api", (req, res) => {
    res.json({
        success: true,
        project: "Portfolio REST API",
        message: "Portfolio API is running successfully!",
        endpoints: [
            "POST /api/contacts",
            "GET /api/contacts",
            "GET /api/contacts/:id",
            "PUT /api/contacts/:id",
            "DELETE /api/contacts/:id"
        ]
    });
});

// CREATE Contact
app.post("/api/contacts", (req, res, next) => {
    try {
        const error = validateContact(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        const { name, email, subject, message } = req.body;

        const result = db.prepare(`
            INSERT INTO contacts (name, email, subject, message)
            VALUES (?, ?, ?, ?)
        `).run(
            name.trim(),
            email.trim(),
            subject.trim(),
            message.trim()
        );

        res.status(201).json({
            success: true,
            message: "Contact saved successfully!",
            contactId: result.lastInsertRowid
        });

    } catch (error) {
        next(error);
    }
});

// READ All Contacts
app.get("/api/contacts", (req, res, next) => {
    try {
        const contacts = db.prepare(`
            SELECT * FROM contacts
            ORDER BY created_at DESC
        `).all();

        res.json({
            success: true,
            totalContacts: contacts.length,
            data: contacts
        });

    } catch (error) {
        next(error);
    }
});

// READ Single Contact
app.get("/api/contacts/:id", (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const contact = db.prepare(
            "SELECT * FROM contacts WHERE id = ?"
        ).get(id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: "Contact not found."
            });
        }

        res.json({
            success: true,
            data: contact
        });

    } catch (error) {
        next(error);
    }
});

// UPDATE Contact
app.put("/api/contacts/:id", (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const error = validateContact(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        const { name, email, subject, message } = req.body;

        const result = db.prepare(`
            UPDATE contacts
            SET name = ?, email = ?, subject = ?, message = ?
            WHERE id = ?
        `).run(
            name.trim(),
            email.trim(),
            subject.trim(),
            message.trim(),
            id
        );

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact not found."
            });
        }

        res.json({
            success: true,
            message: "Contact updated successfully!"
        });

    } catch (error) {
        next(error);
    }
});

// DELETE Contact
app.delete("/api/contacts/:id", (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const result = db.prepare(
            "DELETE FROM contacts WHERE id = ?"
        ).run(id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Contact not found."
            });
        }

        res.json({
            success: true,
            message: "Contact deleted successfully!"
        });

    } catch (error) {
        next(error);
    }
});

// Serve Portfolio Website
app.use(express.static(publicPath));

// Error handling
app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
