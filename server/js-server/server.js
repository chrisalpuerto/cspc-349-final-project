// api server w/ express
const express = require("express");
const bcrypt = require("bcrypt");
// postgres connection
//const { Pool } = require("pg");

const app = express();
const {
    connectDB,
    checkDBconnection,
    checkInitialSchema,
    signupUser
} = require('./helpers/helpers')


app.use(express.json());
const db = connectDB();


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
        })
    } catch {
        res.status(500).json({ error: "unable to ping db" });
    }
});

app.post("/auth/sign-up", async (req, res) => {

    try {
        const { username, email, password } = req.body;

        if ( !username || !email || !password) {
            return res.status(400).json({
                error: "username, email, password are all required."
            })
        }
        const passwordHash = await bcrypt.hash(password, 12)
        const user = await signupUser(db, username, email, passwordHash);
        res.status(201).json({ user });
    } catch (error) {
        console.error(error)
        if (error.code === "23505") {
            return res.status(409).json({
                error: "username or email already exists"
            });
        }
        res.status(500).json({
            error: "unable to create user",
        });
    }
})

app.listen(8080, () => {
    console.log("API server listening on port 8080")
});
