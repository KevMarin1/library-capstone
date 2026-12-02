require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Book = require("./Book");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/books/available", async (req, res) => {
    try {
        const books = await Book.find({ status: "available" });
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get("/books/checked-out", async (req, res) => {
    try {
        const books = await Book.find({ status: "checked out" });
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.patch("/books/:id/checkout", async (req, res) => {
    try {
        const { checkedOutBy, dueDate } = req.body;

        if (typeof checkedOutBy !== "string" ||
            !checkedOutBy.trim() || !dueDate) {
            return res.status(400).json({
                message: "A borrower name and due date are required"
            });
        }

        const book = await Book.findOneAndUpdate(
            { _id: req.params.id, status: "available" },
            {
                status: "checked out",
                checkedOutBy: checkedOutBy.trim(),
                dueDate: dueDate
            },
            { new: true }
        );

        if (!book) {
            return res.status(404).json({
                message: "Book not found or unavailable"
            });
        }

        res.json(book);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.patch("/books/:id/checkin", async (req, res) => {
    try {
        const book = await Book.findOneAndUpdate(
            { _id: req.params.id, status: "checked out" },
            {
                status: "available",
                checkedOutBy: null,
                dueDate: null
            },
            { new: true }
        );

        if (!book) {
            return res.status(404).json({
                message: "Book not found or not checked out"
            });
        }

        res.json(book);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");
        const port = process.env.PORT || 5001;
        app.listen(port, () => {
            console.log("Server running on port " + port);
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exitCode = 1;
    }
}
startServer();