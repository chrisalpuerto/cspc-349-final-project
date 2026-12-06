// api server w/ express.js

// dependencies
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });


const app = express();
const {
    connectDB,
    checkDBconnection,
    checkInitialSchema,
    signupUser,
    loginUser
} = require("./helpers/helpers");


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
        });
    } catch {
        res.status(500).json({ error: "unable to ping db" });
    }
});

// sign up
app.post("/auth/sign-up", async (req, res) => {

    try {
        const { username, email, password } = req.body;

        if ( !username || !password) {
            return res.status(400).json({
                error: "username and password are all required."
            });
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await signupUser(db, username, email, passwordHash);
        res.status(201).json({ user });
    } catch (error) {
        console.error(error);
        if (error.code === "23505") {
            return res.status(409).json({
                error: "username or email already exists"
            });
        }
        res.status(500).json({
            error: "unable to create user",
        });
    }
});

// login
app.post("/auth/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({
                error: "username and password are required"
            });
        }

        const user = await loginUser(db, username, password);
        if (!user) {
            return res.status(401).json({
                error: "invalid username or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET environment variable is required");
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

app.listen(8080, () => {
    console.log("API server listening on port 8080");
});
