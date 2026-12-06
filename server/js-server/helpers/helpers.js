// helper functions

// postgres function
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

function connectDB() {
    return new Pool({
        connectionString: process.env.DATABASE_URL
    });
}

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

async function loginUser(db, username, password) {
    const query = `
    SELECT id, username, password_hash, created_at
    FROM app.users
    WHERE username = $1
    `
    const values = [username];
    const result = await db.query(query, values);

    const user = result.rows[0];
    if (!user) {
        return null;
    }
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
        created_at: user.created_at
    };
}

module.exports = {
    connectDB,
    checkDBconnection,
    checkInitialSchema,
    signupUser,
    loginUser
};
