require("dotenv").config();

const mongoose = require("mongoose");
const Book = require("./Book");

const books = [
    {
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        publisher: "HarperCollins",
        isbn: "9780261102217"
    },
    {
        title: "1984",
        author: "George Orwell",
        publisher: "Signet Classics",
        isbn: "9780451524935"
    },
    {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        publisher: "Scribner",
        isbn: "9780743273565"
    },
    {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        publisher: "Harper Perennial",
        isbn: "9780061120084"
    },
    {
        title: "The Catcher in the Rye",
        author: "J.D. Salinger",
        publisher: "Little, Brown",
        isbn: "9780316769488"
    },
    {
        title: "Animal Farm",
        author: "George Orwell",
        publisher: "Signet Classics",
        isbn: "9780451526342"
    },
    {
        title: "Fahrenheit 451",
        author: "Ray Bradbury",
        publisher: "Simon & Schuster",
        isbn: "9781451673319"
    },
    {
        title: "The Alchemist",
        author: "Paulo Coelho",
        publisher: "HarperOne",
        isbn: "9780062315007"
    },
    {
        title: "The Hunger Games",
        author: "Suzanne Collins",
        publisher: "Scholastic",
        isbn: "9780439023481"
    },
    {
        title: "The Road",
        author: "Cormac McCarthy",
        publisher: "Vintage",
        isbn: "9780307387899"
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const count = await Book.countDocuments();

        if (count === 0) {
            await Book.insertMany(books);
            console.log("10 books added successfully");
        } else {
            console.log("Database already contains books");
        }
    } catch (error) {
        console.log(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();