require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Book = require("./Book");

const app = express();

app.use(cors());
app.use(express.json());

function sendServerError(res, error, message) {
    console.error(error);

    if (error && (error.name === "CastError" ||
        error.name === "ValidationError")) {
        return res.status(400).json({ message: "Invalid book data" });
    }

    return res.status(500).json({ message });
}

function parseDueDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day) {
        return null;
    }

    const now = new Date();
    const today = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );

    return date.getTime() < today ? null : date;
}

app.get("/books/available", async (req, res) => {
    try {
        const books = await Book.find({ status: "available" });
        res.json(books);
    } catch (error) {
        sendServerError(res, error, "Unable to load available books");
    }
});

app.get("/books/checked-out", async (req, res) => {
    try {
        const books = await Book.find({ status: "checked out" });
        res.json(books);
    } catch (error) {
        sendServerError(res, error, "Unable to load checked-out books");
    }
});

app.patch("/books/:id/checkout", async (req, res) => {
    try {
        const { checkedOutBy, dueDate } = req.body;

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid book id" });
        }

        const parsedDueDate = parseDueDate(dueDate);
        if (typeof checkedOutBy !== "string" ||
            !checkedOutBy.trim() || !parsedDueDate) {
            return res.status(400).json({
                message: "A borrower name and a valid due date (today or later) are required"
            });
        }

        const book = await Book.findOneAndUpdate(
            { _id: req.params.id, status: "available" },
            {
                status: "checked out",
                checkedOutBy: checkedOutBy.trim(),
                dueDate: parsedDueDate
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
        sendServerError(res, error, "Unable to check out book");
    }
});

app.patch("/books/:id/checkin", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid book id" });
        }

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
        sendServerError(res, error, "Unable to return book");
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