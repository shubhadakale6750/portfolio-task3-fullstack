
const crypto = require("crypto");
const express = require("express");
const { Resend } = require("resend");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);

dotenv.config({ path: path.join(__dirname, ".env") });

const resend = new Resend(process.env.RESEND_API_KEY);

const { db, initializeDatabase } = require("./database/db");

const app = express();

const PORT = process.env.PORT || 3000;
const publicPath = path.join(__dirname, "../public");
const isProduction = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);

app.use(cors({
    origin: [
        "https://portfolio-task3-fullstack.vercel.app",
        "https://portfolio-task3-fullstack-b0u81rptf-shubhu5.vercel.app",
        "https://portfolio-task5-frontend.vercel.app"
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Configuration
app.use(session({
    store: new PgSession({
        pool: db,
        tableName: "sessions",
        createTableIfMissing: true
    }),
    name: "portfolio.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 1000 * 60 * 60
    }
}));

// Email Validation
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Contact Validation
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
app.post("/api/contacts", async (req, res, next) => {
    try {
        const error = validateContact(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        const { name, email, subject, message } = req.body;

        const result = await db.query(`
            INSERT INTO contacts (name, email, subject, message)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `, [
            name.trim(),
            email.trim(),
            subject.trim(),
            message.trim()
        ]);

        res.status(201).json({
            success: true,
            message: "Contact saved successfully!",
            contactId: result.rows[0].id
        });

    } catch (error) {
        next(error);
    }
});

// READ All Contacts
app.get("/api/contacts", async (req, res, next) => {
    try {
        const result = await db.query(`
            SELECT * FROM contacts
            ORDER BY created_at DESC
        `);

        const contacts = result.rows;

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
app.get("/api/contacts/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const result = await db.query(
            "SELECT * FROM contacts WHERE id = $1",
            [id]
        );

        const contact = result.rows[0];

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
app.put("/api/contacts/:id", async (req, res, next) => {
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

        const result = await db.query(`
            UPDATE contacts
            SET name = $1, email = $2, subject = $3, message = $4
            WHERE id = $5
        `, [
            name.trim(),
            email.trim(),
            subject.trim(),
            message.trim(),
            id
        ]);

        if (result.rowCount === 0) {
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
app.delete("/api/contacts/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact ID."
            });
        }

        const result = await db.query(
            "DELETE FROM contacts WHERE id = $1",
            [id]
        );

        if (result.rowCount === 0) {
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

// Protected Route Middleware
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    next();
}

// USER REGISTRATION
app.post("/api/register", async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (!validEmail(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingResult = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        const existingUser = existingResult.rows[0];

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        const hashedPassword = bcrypt.hashSync(password, 12);

        const result = await db.query(`
            INSERT INTO users (name, email, password)
            VALUES ($1, $2, $3)
            RETURNING id
        `, [
            name.trim(),
            normalizedEmail,
            hashedPassword
        ]);

        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.userId = result.rows[0].id;

            res.status(201).json({
                success: true,
                message: "Registration successful!"
            });
        });

    } catch (error) {
        next(error);
    }
});

// USER LOGIN
app.post("/api/login", async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [normalizedEmail]
        );

        const user = result.rows[0];

        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.userId = user.id;

            res.json({
                success: true,
                message: "Login successful!",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        });

    } catch (error) {
        next(error);
    }
});

// PROTECTED USER PROFILE
app.get("/api/profile", requireLogin, async (req, res, next) => {
    try {
        const result = await db.query(`
            SELECT id, name, email, created_at
            FROM users
            WHERE id = $1
        `, [req.session.userId]);

        const user = result.rows[0];

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.json({
            success: true,
            user
        });

    } catch (error) {
        next(error);
    }
});

// USER LOGOUT
app.post("/api/logout", (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie("portfolio.sid", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax"
        });

        res.json({
            success: true,
            message: "Logout successful!"
        });
    });
});

// FORGOT PASSWORD
app.post("/api/forgot-password", async (req, res, next) => {
    try {
        const { email } = req.body;

        if (typeof email !== "string" || !validEmail(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Valid email address is required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        console.log("FORGOT PASSWORD ROUTE REACHED");

        const userResult = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        const user = userResult.rows[0];

        console.log("USER FOUND:", !!user);

        if (!user) {
            return res.json({
                success: true,
                message: "If the account exists, reset instructions will be sent."
            });
        }

        const token = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto.createHash("sha256")
            .update(token)
            .digest("hex");

        const expiresAt = new Date(
            Date.now() + 15 * 60 * 1000
        );

        await db.query(
            "DELETE FROM password_resets WHERE user_id = $1",
            [user.id]
        );

        await db.query(`
            INSERT INTO password_resets (user_id, token_hash, expires_at)
            VALUES ($1, $2, $3)
        `, [user.id, tokenHash, expiresAt]);

        const resetLink =
            `${process.env.FRONTEND_URL}/?resetToken=${token}&email=${encodeURIComponent(normalizedEmail)}#auth`;

        const { data, error } = await resend.emails.send({
            from: `Portfolio Support <${process.env.RESEND_FROM_EMAIL}>`,
            to: [normalizedEmail],
            subject: "Reset Your Portfolio Account Password",
            text: `Hello,

Use this link to reset your password:
${resetLink}

This link expires in 15 minutes.`,
            html: `
                <h2>Password Reset Request</h2>
                <p>Click the link below to reset your password.</p>
                <p><a href="${resetLink}">Reset My Password</a></p>
                <p>This link expires in 15 minutes.</p>
            `
        });

        if (error) {
            console.error("Resend email error:", error);
            throw new Error(error.message);
        }

        console.log("Reset email sent:", data.id);

        res.json({
            success: true,
            message: "If the account exists, reset instructions will be sent."
        });

    } catch (error) {
        console.error("Password reset email error:", error);
        next(error);
    }
});

// RESET PASSWORD
app.post("/api/reset-password", async (req, res, next) => {
    try {
        const { email, token, newPassword } = req.body;

        if (
            typeof email !== "string" ||
            typeof token !== "string" ||
            typeof newPassword !== "string" ||
            !validEmail(email.trim()) ||
            !token.trim() ||
            newPassword.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email, reset token and a password of at least 8 characters are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const userResult = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        const user = userResult.rows[0];

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token."
            });
        }

        const tokenHash = crypto.createHash("sha256")
            .update(token.trim())
            .digest("hex");

        const resetResult = await db.query(`
            SELECT * FROM password_resets
            WHERE user_id = $1 AND token_hash = $2
        `, [user.id, tokenHash]);

        const reset = resetResult.rows[0];

        if (
            !reset ||
            new Date(reset.expires_at).getTime() < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token."
            });
        }

        const hashedPassword = bcrypt.hashSync(newPassword, 12);

        await db.query(
            "UPDATE users SET password = $1 WHERE id = $2",
            [hashedPassword, user.id]
        );

        await db.query(
            "DELETE FROM password_resets WHERE user_id = $1",
            [user.id]
        );

        res.json({
            success: true,
            message: "Password reset successful. Please login with your new password."
        });

    } catch (error) {
        next(error);
    }
});
// ================= TASK 5 PROJECT CRUD APIs =================

// CREATE PROJECT
app.post("/api/projects", async (req, res, next) => {
    try {
        const { title, description, technology, category, project_url } = req.body;

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof technology !== "string" ||
            !title.trim() ||
            !description.trim() ||
            !technology.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, description and technology are required."
            });
        }

        const result = await db.query(`
            INSERT INTO projects
            (title, description, technology, category, project_url)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
            title.trim(),
            description.trim(),
            technology.trim(),
            category?.trim() || null,
            project_url?.trim() || null
        ]);

        res.status(201).json({
            success: true,
            message: "Project created successfully!",
            data: result.rows[0]
        });
    } catch (error) {
        next(error);
    }
});

// READ PROJECTS WITH SEARCH, FILTER AND PAGINATION
app.get("/api/projects", async (req, res, next) => {
    try {
        const search = String(req.query.search || "").trim();
        const category = String(req.query.category || "").trim();

        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 5));
        const offset = (page - 1) * limit;

        const conditions = [];
        const values = [];

        if (search) {
            values.push(`%${search}%`);
            conditions.push(
                `(title ILIKE $${values.length} OR description ILIKE $${values.length} OR technology ILIKE $${values.length})`
            );
        }

        if (category) {
            values.push(category);
            conditions.push(`category = $${values.length}`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        const countResult = await db.query(
            `SELECT COUNT(*) FROM projects ${whereClause}`,
            values
        );

        const totalProjects = Number(countResult.rows[0].count);

        const result = await db.query(`
            SELECT * FROM projects
            ${whereClause}
            ORDER BY created_at DESC
            LIMIT $${values.length + 1}
            OFFSET $${values.length + 2}
        `, [...values, limit, offset]);

        res.json({
            success: true,
            data: result.rows,
            pagination: {
                currentPage: page,
                limit,
                totalProjects,
                totalPages: Math.ceil(totalProjects / limit)
            }
        });
    } catch (error) {
        next(error);
    }
});

// UPDATE PROJECT
app.put("/api/projects/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const { title, description, technology, category, project_url } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof technology !== "string" ||
            !title.trim() ||
            !description.trim() ||
            !technology.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Title, description and technology are required."
            });
        }

        const result = await db.query(`
            UPDATE projects
            SET title = $1,
                description = $2,
                technology = $3,
                category = $4,
                project_url = $5,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $6
            RETURNING *
        `, [
            title.trim(),
            description.trim(),
            technology.trim(),
            category?.trim() || null,
            project_url?.trim() || null,
            id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            message: "Project updated successfully!",
            data: result.rows[0]
        });
    } catch (error) {
        next(error);
    }
});

// DELETE PROJECT
app.delete("/api/projects/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        const result = await db.query(
            "DELETE FROM projects WHERE id = $1 RETURNING id",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            message: "Project deleted successfully!"
        });
    } catch (error) {
        next(error);
    }
});

// ================= END TASK 5 PROJECT CRUD APIs =================

// Serve Portfolio Website
app.use(express.static(publicPath));

// Error Handling
app.use((error, req, res, next) => {
    console.error("ACTUAL SERVER ERROR:", error);

    res.status(500).json({
        success: false,
        message: error.message || "Internal server error."
    });
});


// Initialize Database and Start Server
initializeDatabase()
    .then(() => {
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database initialization failed:", error);
        process.exit(1);
    });
