// express API server for authentication, health checks, and calendar events.

// load dependencies and environment configuration.
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required");
}

const app = express();
const {
    connectDB,
    checkDBconnection,
    checkInitialSchema,
    signupUser,
    loginUser,
    getEventsDateRange,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent
} = require("./helpers/helpers");
const { requireAuth } = require("./middleware/auth");

// configure JSON parsing and the shared database connection pool.
app.use(express.json());
const db = connectDB();

// public service health and database diagnostics.
app.get("/health", (req, res) => {
    res.json({ status: "healthy" });
});

app.get("/check-db", async (req, res) => {
    try {
        await checkDBconnection(db);
        const checkSchema = await checkInitialSchema(db);
        res.json({
            status: "db is connected",
            "schema": checkSchema
        });
    } catch {
        res.status(500).json({ error: "unable to ping db" });
    }
});

// authentication routes: account creation and login token issuance.
app.post("/auth/sign-up", async (req, res) => {

    try {
        const { username, email, password } = req.body;

        if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                error: "Username, email and password are all required."
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim();

        if (!cleanUsername || cleanUsername.length > 32 || cleanUsername.includes("@")) {
            return res.status(400).json({error: "Enter a valid username of up to 32 characters without @."});
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail) || cleanEmail.length > 254){
            return res.status(400).json({error: "Please enter a valid email address."});
        }

        if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({error: "Password must contain at least 8 characters."});
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await signupUser(db, cleanUsername, cleanEmail, passwordHash);
        res.status(201).json({ user });
    } catch (error) {
        console.error(error);
        if (error.code === "23505") {
            return res.status(409).json({
                error: "Username or email already exists"
            });
        }
        res.status(500).json({
            error: "Unable to create user",
        });
    }
});

app.post("/auth/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
            return res.status(400).json({
                error: "Username (or email) and password are required"
            });
        }

        const identifier = username.trim();
        const user = await loginUser(db, identifier, password);
        if (!user) {
            return res.status(401).json({
                error: "Invalid username, email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h",
            }
        );
        return res.status(200).json({
            user,
            token,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error retrieving user"
        });
    }
});

const eventTypes = new Set([
    "assignment",
    "exam",
    "study",
    "personal",
    "holiday"
]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

// protected event routes: list and retrieve the current user's events.
app.get("/events", requireAuth, async (req, res) => {
    try {
        const { start, end } = req.query;

        if (!datePattern.test(start || "") || !datePattern.test(end || "")) {
            return res.status(400).json({
                error: "start and end must use YYYY-MM-DD format"
            });
        }
        if (start > end) {
            return res.status(400).json({
                error: "start must be before or equal to end"
            });
        }

        const events = await getEventsDateRange(
            db,
            req.user.userId,
            start,
            end
        );
        return res.json({ events });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Unable to retrieve events" });
    }
});

app.get("/events/:id", requireAuth, async (req, res) => {
    try {
        const event = await getEventById(
            db,
            req.user.userId,
            req.params.id
        );
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }
        return res.json({ event });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Unable to retrieve event" });
    }
});

app.post("/events", requireAuth, async (req, res) => {
    try {
        const {
            title,
            course,
            type = "assignment",
            date,
            time,
            description
        } = req.body;

        if (!title?.trim() || !datePattern.test(date || "")) {
            return res.status(400).json({
                error: "title and a date in YYYY-MM-DD format are required"
            });
        }
        if (!eventTypes.has(type)) {
            return res.status(400).json({ error: "Invalid event type" });
        }
        if (time && !timePattern.test(time)) {
            return res.status(400).json({
                error: "time must use HH:MM format"
            });
        }

        const event = await createEvent(db, req.user.userId, {
            title: title.trim(),
            course,
            type,
            date,
            time,
            description,
            completed: false
        });
        return res.status(201).json({ event });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Unable to create event" });
    }
});

app.patch("/events/:id", requireAuth, async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "course",
            "type",
            "date",
            "time",
            "description",
            "completed"
        ];
        const updates = Object.fromEntries(
            allowedFields
                .filter((field) => Object.hasOwn(req.body, field))
                .map((field) => [field, req.body[field]])
        );

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "No event fields provided" });
        }
        if (updates.title !== undefined && !updates.title?.trim()) {
            return res.status(400).json({ error: "title cannot be empty" });
        }
        if (updates.title) {
            updates.title = updates.title.trim();
        }
        if (updates.type !== undefined && !eventTypes.has(updates.type)) {
            return res.status(400).json({ error: "Invalid event type" });
        }
        if (updates.date !== undefined && !datePattern.test(updates.date)) {
            return res.status(400).json({
                error: "date must use YYYY-MM-DD format"
            });
        }
        if (updates.time && !timePattern.test(updates.time)) {
            return res.status(400).json({
                error: "time must use HH:MM format"
            });
        }
        if (
            updates.completed !== undefined &&
            typeof updates.completed !== "boolean"
        ) {
            return res.status(400).json({ error: "completed must be boolean" });
        }

        const event = await updateEvent(
            db,
            req.user.userId,
            req.params.id,
            updates
        );
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }
        return res.json({ event });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Unable to update event" });
    }
});

app.delete("/events/:id", requireAuth, async (req, res) => {
    try {
        const deletedEvent = await deleteEvent(
            db,
            req.user.userId,
            req.params.id
        );
        if (!deletedEvent) {
            return res.status(404).json({ error: "Event not found" });
        }
        return res.status(204).send();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Unable to delete event" });
    }
});

app.listen(8080, () => {
    console.log("API server listening on port 8080");
});
