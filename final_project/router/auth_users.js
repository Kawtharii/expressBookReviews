const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Returns true if the username is not empty and not already taken
const isValid = (username) => {
  if (!username || typeof username !== 'string') {
    return false;
  }
  return !users.some((user) => user.username === username);
};

// Returns true if the username and password match a registered user
const authenticatedUser = (username, password) => {
  return users.some((user) => user.username === username && user.password === password);
};

// Task 7: Only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (authenticatedUser(username, password)) {
    // Create a JWT access token valid for 1 hour
    const accessToken = jwt.sign({ data: password }, 'access', { expiresIn: 60 * 60 });

    // Save the token and username in the session
    req.session.authorization = { accessToken, username };
    return res.status(200).send("Customer successfully logged in");
  }
  return res.status(401).json({ message: "Invalid Login. Check username and password" });
});

// Task 8: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }
  if (!review) {
    return res.status(400).json({ message: "Review text is required" });
  }

  // Each user has one review per book; posting again updates it
  books[isbn].reviews[username] = review;
  return res.status(200).send(`The review for the book with ISBN ${isbn} has been added/updated.`);
});

// Task 9: Delete a book review added by the logged-in user
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }
  if (books[isbn].reviews[username]) {
    delete books[isbn].reviews[username];
    return res.status(200).send(`Reviews for the ISBN ${isbn} posted by the user ${username} deleted.`);
  }
  return res.status(404).json({ message: "No review found for this user on this book" });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
