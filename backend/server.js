const crypto = require("crypto");
const express = require("express");

const { Resend } = require("resend");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);

dotenv.config({ path: path.join(__dirname, ".env") });

const resend = new Resend(process.env.RESEND_API_KEY);
console.log("RESEND KEY EXISTS:", !!process.env.RESEND_API_KEY);
console.log("RESEND KEY PREFIX:", process.env.RESEND_API_KEY?.slice(0, 3));

const db = require("./database/db");


const app = express();

app.set("trust proxy", 1);
app.use(cors({
    origin: [
        "https://portfolio-task3-fullstack.vercel.app",
        "https://portfolio-task3-fullstack-b0u81rptf-shubhu5.vercel.app"
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(session({
    store: new SQLiteStore({
        db: "sessions.sqlite",
        dir: path.join(__dirname, "database"),
        table: "sessions"
    }),
    name: "portfolio.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 1000 * 60 * 60
    }
}));


const PORT = process.env.PORT || 3000;

const publicPath = path.join(__dirname, "../public");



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
});// Task 4: Protected Route Middleware
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    next();
}

// Task 4: User Registration
app.post("/api/register", (req, res, next) => {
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

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        const hashedPassword = bcrypt.hashSync(password, 12);

        const result = db.prepare(`
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `).run(
            name.trim(),
            email.trim().toLowerCase(),
            hashedPassword
        );

        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.userId = result.lastInsertRowid;

            res.status(201).json({
                success: true,
                message: "Registration successful!"
            });
        });

    } catch (error) {
        next(error);
    }
});

// Task 4: User Login
app.post("/api/login", (req, res, next) => {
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

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());
        console.log("Login email:", JSON.stringify(email.trim().toLowerCase()));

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

// Task 4: Protected User Profile
app.get("/api/profile", requireLogin, (req, res, next) => {
    try {
        const user = db.prepare(`
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `).get(req.session.userId);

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

// Task 4: User Logout
app.post("/api/logout", (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie("portfolio.sid", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
        });

        res.json({
            success: true,
            message: "Logout successful!"
        });
    });
});

// Task 4: Forgot Password - Send reset email using Brevo
// Task 4: Forgot Password - Send reset email using Resend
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

const user = db.prepare(
    "SELECT id FROM users WHERE email = ?"
).get(normalizedEmail);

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

        const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

        db.prepare(
            "DELETE FROM password_resets WHERE user_id = ?"
        ).run(user.id);

        db.prepare(`
            INSERT INTO password_resets (user_id, token_hash, expires_at)
            VALUES (?, ?, ?)
        `).run(user.id, tokenHash, expiresAt);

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

        return res.json({
            success: true,
            message: "If the account exists, reset instructions will be sent."
        });

    } catch (error) {
        console.error("Password reset email error:", error);
        next(error);
    }
});
// Task 4: Reset Password
app.post("/api/reset-password", (req, res, next) => {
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

        const user = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token."
            });
        }

        const tokenHash = crypto.createHash("sha256")
            .update(token.trim())
            .digest("hex");

        const reset = db.prepare(`
            SELECT * FROM password_resets
            WHERE user_id = ? AND token_hash = ?
        `).get(user.id, tokenHash);

        if (!reset || new Date(reset.expires_at).getTime() < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token."
            });
        }

        const hashedPassword = bcrypt.hashSync(newPassword, 12);

        db.prepare(
            "UPDATE users SET password = ? WHERE id = ?"
        ).run(hashedPassword, user.id);

        db.prepare(
            "DELETE FROM password_resets WHERE user_id = ?"
        ).run(user.id);

        return res.json({
            success: true,
            message: "Password reset successful. Please login with your new password."
        });

    } catch (error) {
        next(error);
    }
});
// Serve Portfolio Website
app.use(express.static(publicPath));

// Error handling
app.use((error, req, res, next) => {
    console.error("ACTUAL SERVER ERROR:", error);

    res.status(500).json({
        success: false,
        message: error.message || "Internal server error."
    });
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});