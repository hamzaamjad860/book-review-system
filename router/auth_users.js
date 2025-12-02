const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Check if username is valid (i.e., not empty and does not already exist)
const isValid = (username) => {
    if (!username) return false;
    return !users.some(user => user.username === username);
}

// Check if username and password match a registered user
const authenticatedUser = (username, password) => {
    return users.some(user => user.username === username && user.password === password);
}

// Login route (only registered users can login)
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (authenticatedUser(username, password)) {
        // Create JWT token
        const accessToken = jwt.sign({ username: username }, "access", { expiresIn: "1h" });

        // Store token in session
        req.session.authorization = { accessToken };

        return res.status(200).json({ message: "User logged in successfully", accessToken });
    } else {
        return res.status(401).json({ message: "Invalid username or password" });
    }
});

// Add or update a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const { review } = req.query; // review comes as query parameter
    const authHeader = req.session.authorization;

    // Check if the user is logged in
    if (!authHeader || !authHeader.accessToken) {
        return res.status(401).json({ message: "Unauthorized. Please login first." });
    }

    // Decode JWT to get username
    let username;
    try {
        const decoded = jwt.verify(authHeader.accessToken, "access");
        username = decoded.username;
    } catch (err) {
        return res.status(401).json({ message: "Invalid token. Please login again." });
    }

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    if (!review) {
        return res.status(400).json({ message: "Review content is required" });
    }

    if (!books[isbn].reviews) {
        books[isbn].reviews = {};
    }

    // Add or update the review from this user
    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: "Review added/updated successfully",
        reviews: books[isbn].reviews
    });
});


// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const authHeader = req.headers["authorization"];

    // Check if the user is logged in
    if (!authHeader) {
        return res.status(401).json({ message: "Unauthorized. Please login first." });
    }

    const token = authHeader.split(" ")[1]; // Bearer <token>
    let username;
    try {
        const decoded = jwt.verify(token, "access"); // same secret as login
        username = decoded.username;
    } catch (err) {
        return res.status(401).json({ message: "Invalid token. Access denied." });
    }

    // Check if the book exists
    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    // Check if this user has a review to delete
    if (!books[isbn].reviews || !books[isbn].reviews[username]) {
        return res.status(404).json({ message: "No review found for this user" });
    }

    // Delete the review
    delete books[isbn].reviews[username];

    return res.status(200).json({
        message: "Review deleted successfully",
        reviews: books[isbn].reviews
    });
});


module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
