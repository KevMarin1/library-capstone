import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001/books";

const tabs = [
    { id: "available", label: "Available", icon: "grid" },
    { id: "checked-out", label: "Checked out", icon: "clock" }
];


function Icon({ name, size = 18 }) {
    const paths = {
        arrow: "M5 12h14M13 6l6 6-6 6",
        book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16ZM4 21.5A2.5 2.5 0 0 1 6.5 19H20",
        bookcase: "M4 4h16v16H4V4Zm4 0v16m8-16v16M6 8h1m-1 4h1m10-4h1m-1 4h1",
        check: "m5 12 4 4L19 6",
        close: "m6 6 12 12M18 6 6 18",
        clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
        grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
        openBook: "M3.5 5.5A2.5 2.5 0 0 1 6 3h5v17H6a2.5 2.5 0 0 0-2.5 2.5v-17ZM20.5 5.5A2.5 2.5 0 0 0 18 3h-5v17h5a2.5 2.5 0 0 1 2.5 2.5v-17ZM11 4h2",
        reader: "M4 19c1.6-2.7 4.2-4 8-4s6.4 1.3 8 4M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM4 14h5l3 2 3-2h5v4H4v-4Z",
        user: "M20 21a8 8 0 0 0-16 0m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
    };

    return (
        <svg
            aria-hidden="true"
            fill="none"
            height={size}
            viewBox="0 0 24 24"
            width={size}
        >
            <path
                d={paths[name]}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
            />
        </svg>
    );
}

function formatDate(date) {
    if (!date) {
        return "Not set";
    }
    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC"
    });
}


async function fetchBooks(signal) {
    const [availableResponse, checkedOutResponse] = await Promise.all([
        fetch(`${API}/available`, { signal }),
        fetch(`${API}/checked-out`, { signal })
    ]);

    if (!availableResponse.ok || !checkedOutResponse.ok) {
        throw new Error("Unable to load books right now");
    }

    const [available, checkedOut] = await Promise.all([
        availableResponse.json(),
        checkedOutResponse.json()
    ]);

    return { available, checkedOut };
}

function handleCoverError(event, title) {
    const image = event.currentTarget;
    if (image.dataset.fallback) {
        image.hidden = true;
        return;
    }
    image.dataset.fallback = "title";
    image.src =
        `https://covers.openlibrary.org/b/title/${encodeURIComponent(title)}-M.jpg?default=false`;
}

function App() {
    const [availableBooks, setAvailableBooks] = useState([]);
    const [checkedOutBooks, setCheckedOutBooks] = useState([]);
    const [view, setView] = useState("available");
    const [selectedBook, setSelectedBook] = useState(null);
    const [borrower, setBorrower] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [processingId, setProcessingId] = useState(null);

    async function loadBooks() {
        try {
            const data = await fetchBooks();
            setAvailableBooks(data.available);
            setCheckedOutBooks(data.checkedOut);
        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        async function initializeBooks() {
            try {
                const data = await fetchBooks(controller.signal);
                if (controller.signal.aborted) return;
                setAvailableBooks(data.available);
                setCheckedOutBooks(data.checkedOut);
            } catch (error) {
                if (error.name !== "AbortError" &&
                    !controller.signal.aborted) {
                    setMessage(error.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }
        initializeBooks();
        return () => controller.abort();
    }, []);

    async function checkOutBook(event) {
        event.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await fetch(
                `${API}/${selectedBook}/checkout`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        checkedOutBy: borrower,
                        dueDate
                    })
                }
            );
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Checkout failed");
            }

            setMessage("Book checked out successfully.");
            setSelectedBook(null);
            setBorrower("");
            setDueDate("");
            await loadBooks();
        } catch (error) {
            setMessage(error.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    async function checkInBook(id) {
        setProcessingId(id);

        try {
            const response = await fetch(`${API}/${id}/checkin`, {
                method: "PATCH"
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Check-in failed");
            }

            setMessage("Book returned successfully.");
            await loadBooks();
        } catch (error) {
            setMessage(error.message);
        } finally {
            setProcessingId(null);
        }
    }

    function selectView(nextView) {
        setView(nextView);
        setSelectedBook(null);
    }

    let books;
    if (view === "available") {
        books = availableBooks;
    } else {
        books = checkedOutBooks;
    }

    function openCheckout(id) {
        setSelectedBook(id);
        setBorrower("");
        setDueDate("");
    }

    return (
        <div className="app-shell">
            <header className="hero">
                <div className="hero-topbar">
                    <div className="brand-mark" aria-hidden="true">
                        <Icon name="openBook" size={21} />
                    </div>
                    <span className="eyebrow">Library of the Lost Readers</span>
                </div>
                <div className="hero-copy">
                    <div>
                        <p className="eyebrow hero-eyebrow">Welcome, lost reader</p>
                        <h1>Read if<br /><em>you dare.</em></h1>
                        <p className="hero-description">
                            Enter a collection of stories for curious minds,
                            wandering hearts, and readers who dare to get lost.
                        </p>
                    </div>
                </div>
            </header>

            <main className="content">
                <section className="stats-grid" aria-label="Library overview">
                    <article className="stat-card stat-card-primary">
                        <div className="stat-icon"><Icon name="bookcase" /></div>
                        <div>
                            <p className="stat-label">On the shelf</p>
                            <p className="stat-value">{availableBooks.length}</p>
                            <p className="stat-detail">Ready to borrow</p>
                        </div>
                    </article>
                    <article className="stat-card">
                        <div className="stat-icon"><Icon name="reader" /></div>
                        <div>
                            <p className="stat-label">With a lost reader</p>
                            <p className="stat-value">{checkedOutBooks.length}</p>
                            <p className="stat-detail">Currently checked out</p>
                        </div>
                    </article>
                </section>


                <section className="library-section">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">Explore the collection</p>
                            <h2>{view === "available" ? "Available books" : "Checked-out books"}</h2>
                        </div>
                    </div>

                    <nav className="view-tabs" aria-label="Book status">
                        {tabs.map((tab) => (
                            <button
                                className={view === tab.id ? "tab active" : "tab"}
                                key={tab.id}
                                onClick={() => selectView(tab.id)}
                                type="button"
                            >
                                <Icon name={tab.icon} size={16} />
                                {tab.label}
                                <span className="tab-count">
                                    {tab.id === "available"
                                        ? availableBooks.length
                                        : checkedOutBooks.length}
                                </span>
                            </button>
                        ))}
                    </nav>

                    {message && (
                        <div className="message" aria-live="polite">
                            <span className="message-icon"><Icon name="check" size={16} /></span>
                            <span>{message}</span>
                            <button
                                aria-label="Dismiss message"
                                className="message-close"
                                onClick={() => setMessage("")}
                                type="button"
                            >
                                <Icon name="close" size={15} />
                            </button>
                        </div>
                    )}

                    {isLoading ? (
                        <div className="empty-state">
                            <div className="loading-mark"><Icon name="book" /></div>
                            <h3>Opening the catalog...</h3>
                            <p>Fetching the latest shelves for you.</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon"><Icon name="book" /></div>
                            <h3>Nothing here yet</h3>
                            <p>Check back soon for new additions.</p>
                        </div>
                    ) : (
                        <div className="book-list">
                            {books.map((book, index) => (
                                <article className="book-card" key={book._id}>
                                    <div className={`book-cover cover-${(index % 4) + 1}`}>
                                        <img
                                            alt={`${book.title} cover`}
                                            loading="lazy"
                                            onError={(event) => handleCoverError(event, book.title)}
                                            src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`}
                                        />
                                    </div>
                                    <div className="book-card-body">
                                        <div className="book-card-topline">
                                            <span className={view === "available" ? "status available" : "status checked-out"}>
                                                <span className="status-dot" />
                                                {view === "available" ? "Available" : "Checked out"}
                                            </span>
                                        </div>
                                        <h3>{book.title}</h3>
                                        <p className="book-author">by {book.author}</p>
                                        <dl className="book-meta">
                                            <div><dt>Publisher</dt><dd>{book.publisher}</dd></div>
                                            <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
                                        </dl>

                                        {view === "available" ? (
                                            selectedBook === book._id ? (
                                                <form className="checkout-form" onSubmit={checkOutBook}>
                                                    <div className="form-heading">
                                                        <span>Reserve this copy</span>
                                                        <button
                                                            aria-label="Cancel checkout"
                                                            className="form-close"
                                                            onClick={() => setSelectedBook(null)}
                                                            type="button"
                                                        >
                                                            <Icon name="close" size={15} />
                                                        </button>
                                                    </div>
                                                    <label htmlFor={`borrower-${book._id}`}>Borrower name</label>
                                                    <div className="input-with-icon">
                                                        <Icon name="user" size={16} />
                                                        <input
                                                            id={`borrower-${book._id}`}
                                                            type="text"
                                                            value={borrower}
                                                            onChange={(event) => setBorrower(event.target.value)}
                                                            placeholder="Your name"
                                                            required
                                                        />
                                                    </div>
                                                    <label htmlFor={`due-date-${book._id}`}>Return by</label>
                                                    <input
                                                        id={`due-date-${book._id}`}
                                                        type="date"
                                                        value={dueDate}
                                                        onChange={(event) => setDueDate(event.target.value)}
                                                        required
                                                    />
                                                    <button className="button button-primary" disabled={isSubmitting} type="submit">
                                                        {isSubmitting ? "Checking out..." : "Confirm checkout"}
                                                        {!isSubmitting && <Icon name="arrow" size={16} />}
                                                    </button>
                                                </form>
                                            ) : (
                                                <button
                                                    className="button button-primary book-action"
                                                    onClick={() => openCheckout(book._id)}
                                                    type="button"
                                                >
                                                    Check out <Icon name="arrow" size={16} />
                                                </button>
                                            )
                                        ) : (
                                            <div className="checked-out-details">
                                                <div>
                                                    <span>Borrowed by</span>
                                                    <strong>{book.checkedOutBy}</strong>
                                                </div>
                                                <div>
                                                    <span>Due back</span>
                                                    <strong>{formatDate(book.dueDate)}</strong>
                                                </div>
                                                <button
                                                    className="button button-secondary book-action"
                                                    disabled={processingId === book._id}
                                                    onClick={() => checkInBook(book._id)}
                                                    type="button"
                                                >
                                                    {processingId === book._id ? "Returning..." : "Check in"}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <footer>
                <span className="brand-mark small"><Icon name="openBook" size={16} /></span>
                <span>Library of the Lost Readers</span>
                <span className="footer-separator">•</span>
                <span>Read if you dare.</span>
            </footer>
        </div>
    );
}

export default App;