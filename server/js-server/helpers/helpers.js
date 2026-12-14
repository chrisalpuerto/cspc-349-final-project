// database and authentication helper functions used by the API server.

// create a database pool from the runtime connection string.
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

function connectDB() {
    return new Pool({
        connectionString: process.env.DATABASE_URL
    });
}

// verify that PostgreSQL is reachable and that the initial schema exists.

async function checkDBconnection(db) {
    await db.query("SELECT 1");
}
async function checkInitialSchema(db) {
    const query = `
    SELECT
        EXISTS (
            SELECT 1
            FROM information_schema.schemata
            WHERE schema_name = $1
        ) AS schema_exists,
        EXISTS (
            SELECT 1
            FROM information_schema.tables
            WHERE table_schema = $1
            AND table_name = $2
        ) AS table_exists
    `;
    const values = ["app", "users"];
    const result = await db.query(query, values);
    return result.rows[0];
}

// create a user record after the caller has hashed the password.
async function signupUser(db, username, email, passwordHash) {
    const query = `
    INSERT INTO app.users (username, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, username, email, created_at
    `
    const values = [username, email, passwordHash];
    const result = await db.query(query, values);
    return result.rows[0];
}

// find a user by username or email and compare the submitted password.

async function loginUser(db, identifier, password) {
    const query = `
    SELECT id, username, email, password_hash, created_at
    FROM app.users
    WHERE username = $1 OR email = $1
    `;
    const values = [identifier];
    const result = await db.query(query, values);

    if (result.rows.length !== 1) {
        return null;
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash,
    );
    if (!passwordMatches) {
        return null;
    }

    return {
        id: user.id,
        username: user.username,
        email: user.email,
        created_at: user.created_at
    };
}

// shared projection that keeps event responses consistent across endpoints.
const eventColumns = `
    id,
    title,
    course,
    event_type AS type,
    event_date AS date,
    TO_CHAR(event_time, 'HH24:MI') AS time,
    description,
    completed,
    created_at,
    updated_at
`;

// return the authenticated user's events within an inclusive date range.
async function getEventsDateRange(db, userId, startDate, endDate) {
    const query = `
        SELECT ${eventColumns}
        FROM app.events
        WHERE user_id = $1
            AND event_date BETWEEN $2 AND $3
        ORDER BY event_date ASC, event_time ASC NULLS LAST
    `;
    const values = [userId, startDate, endDate];
    const result = await db.query(query, values);
    return result.rows;
}

// read one event only when it belongs to the authenticated user.
async function getEventById(db, userId, eventId) {
    const query = `
        SELECT ${eventColumns}
        FROM app.events
        WHERE id = $1
            AND user_id = $2
    `;
    const result = await db.query(query, [eventId, userId]);
    return result.rows[0] || null;
}

// insert a new event using parameterized values supplied by the route handler.
async function createEvent(db, userId, event) {
    const query = `
        INSERT INTO app.events (
            user_id,
            title,
            course,
            event_type,
            event_date,
            event_time,
            description,
            completed
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING ${eventColumns}
    `;
    const values = [
        userId,
        event.title,
        event.course || null,
        event.type,
        event.date,
        event.time || null,
        event.description || null,
        event.completed ?? false
    ];
    const result = await db.query(query, values);
    return result.rows[0];
}

// update only supported fields and preserve ownership in the WHERE clause.
async function updateEvent(db, userId, eventId, updates) {
    const columnNames = {
        title: "title",
        course: "course",
        type: "event_type",
        date: "event_date",
        time: "event_time",
        description: "description",
        completed: "completed"
    };
    const entries = Object.entries(updates)
        .filter(([key, value]) => columnNames[key] && value !== undefined);

    if (entries.length === 0) {
        return getEventById(db, userId, eventId);
    }

    const values = entries.map(([key, value]) => {
        if (["course", "time", "description"].includes(key) && value === "") {
            return null;
        }
        return value;
    });
    const assignments = entries
        .map(([key], index) => `${columnNames[key]} = $${index + 1}`)
        .join(", ");

    values.push(eventId, userId);
    const eventIdPosition = entries.length + 1;
    const userIdPosition = entries.length + 2;
    const query = `
        UPDATE app.events
        SET ${assignments}, updated_at = NOW()
        WHERE id = $${eventIdPosition}
            AND user_id = $${userIdPosition}
        RETURNING ${eventColumns}
    `;
    const result = await db.query(query, values);
    return result.rows[0] || null;
}

// delete one event owned by the authenticated user.
async function deleteEvent(db, userId, eventId) {
    const query = `
        DELETE FROM app.events
        WHERE id = $1
            AND user_id = $2
        RETURNING id
    `;
    const result = await db.query(query, [eventId, userId]);
    return result.rows[0] || null;

}

module.exports = {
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
};
