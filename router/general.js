const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    // Check if both username and password are provided
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    // Check if the username already exists
    const userExists = users.some(user => user.username === username);
    if (userExists) {
        return res.status(409).json({ message: "Username already exists" });
    }

    // Add new user to the users array
    users.push({ username: username, password: password });
    return res.status(201).json({ message: "User registered successfully" });
});

// Get the book list available in the shop using async-await and Promises
public_users.get('/', async (req, res) => {
    const getBooks = () => {
        return new Promise((resolve, reject) => {
            if (books) resolve(books);
            else reject("No books found");
        });
    };

    try {
        const bookList = await getBooks();
        res.status(200).json(bookList); // Return all books
    } catch (err) {
        res.status(500).json({ message: "Error retrieving books", error: err });
    }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn; // Get ISBN from request parameters

    if (books[isbn]) {
        // Book exists, return its details
        return res.status(200).json(books[isbn]);
    } else {
        // Book not found
        return res.status(404).json({ message: "Book not found" });
    }
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const authorParam = decodeURIComponent(req.params.author).toLowerCase().trim();
    const allBooks = Object.values(books);

    const filteredBooks = allBooks.filter(book =>
        book.author.toLowerCase().trim() === authorParam
    );

    if (filteredBooks.length > 0) {
        return res.status(200).json(filteredBooks);
    } else {
        return res.status(404).json({ message: "No books found for this author" });
    }
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
    const titleParam = decodeURIComponent(req.params.title).toLowerCase().trim();
    const allBooks = Object.values(books);
    const filteredBooks = allBooks.filter(book =>
        book.title.toLowerCase().trim() === titleParam
    );

    if (filteredBooks.length > 0) {
        return res.status(200).json(filteredBooks);
    } else {
        return res.status(404).json({ message: "No books found with this title" });
    }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn; // Get ISBN from request parameters

    if (books[isbn]) {
        // Return only the reviews of the book
        return res.status(200).json(books[isbn].reviews);
    } else {
        return res.status(404).json({ message: "Book not found" });
    }
});

module.exports.general = public_users;
