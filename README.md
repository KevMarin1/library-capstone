# CS3320 Capstone Project

## Project Description

This project is a full-stack MERN library management application. Users can view available books, view checked-out books, check out books, and return books. Book information is stored in MongoDB.

## Technologies Used

- MongoDB
- Express
- React
- Node.js
- Mongoose
- Vite

## Local Installation and Setup

Run these commands from the project root after unzipping the submission:

```bash
npm install
cd backend
npm install
cd ../frontend
npm install
cd ..
```

The root install is required only when using the optional `npm start` command. The backend and frontend installs are required for their respective folders.

### 1. Start local MongoDB

Start the MongoDB service installed on your computer. Use the command for your operating system:

```bash
# macOS with Homebrew
brew services start mongodb-community

# Ubuntu/Debian with systemd
sudo systemctl start mongod

# Windows Command Prompt (if MongoDB runs as a Windows service)
net start MongoDB
```

The local database is `library` at `mongodb://127.0.0.1:27017/library`. No MongoDB Atlas account, credentials, or IP allowlist entry is needed for local development.

### 2. Create the backend environment file

From the project root, copy the example file into the `backend` folder:

```bash
cp backend/.env.example backend/.env
```

The resulting `backend/.env` should contain:

```env
MONGO_URI=mongodb://127.0.0.1:27017/library
PORT=5001
```

Do not submit `backend/.env`; it may contain private Atlas credentials. The frontend uses the local API fallback unless `VITE_API_URL` is set.

### 3. Seed the catalog

In a terminal, run:

```bash
cd backend
node seed.js
```

This inserts the 10 catalog books into the configured database when it is empty. Both `seed.js` and `server.js` load `MONGO_URI` from `backend/.env`.

### 4. Start the backend

In the same backend terminal, run:

```bash
node server.js
```

The local API runs at `http://localhost:5001`.

### 5. Start the frontend

Open a second terminal in the project root and run:

```bash
cd frontend
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

To start the backend and frontend together instead, stop the separately running processes and run this from the project root:

```bash
npm start
```

### Switching local development to MongoDB Atlas

Replace `MONGO_URI` in `backend/.env` with your own Atlas connection string:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
PORT=5001
```

After changing the file, restart the backend:

```bash
cd backend
node server.js
```

Run `node seed.js` again if the selected Atlas database needs the catalog seeded.

## Deploying to Render

Deploy the backend first, then use its Render URL when configuring the frontend.

### Backend Web Service

Create a new **Web Service** from this project with these exact settings:

| Render setting | Value |
|---|---|
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm install` |
| Start Command | `node server.js` |

Add this environment variable under the backend service's **Environment** settings:

| Variable | Value |
|---|---|
| `MONGO_URI` | Your private MongoDB Atlas connection string |

Render provides `PORT` automatically. Do not hard-code a Render port. `server.js` uses Render's `PORT` when it is present and falls back to local port `5001` otherwise.

The backend already loads `MONGO_URI` with `dotenv` and connects with Mongoose. The current `app.use(cors())` allows the hosted frontend to call the API, so no CORS environment variable is required.

### MongoDB Atlas network access

In the Atlas project used by `MONGO_URI`:

1. Open **Network Access** → **IP Access List**.
2. In the Render backend service dashboard, copy every range shown under **Outbound IP Addresses**.
3. Add each Render outbound CIDR range to the Atlas IP Access List.
4. Confirm the Atlas database user in the connection string has permission to read and write the `library` database.

Use the backend Web Service's outbound ranges, not the frontend Static Site's settings. Render can publish multiple ranges; add all current ranges. If Render changes those ranges, update Atlas before restarting the service.

To seed the hosted Atlas database, either run `node seed.js` from a local `backend` checkout whose `MONGO_URI` points to Atlas, or run it from the Render service shell after setting the same `MONGO_URI` there.

### Frontend Static Site

Create a new **Static Site** from the same project with these exact settings:

| Render setting | Value |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

Add this environment variable under the frontend Static Site's **Environment** settings before deploying:

```text
VITE_API_URL=https://<your-backend-service>.onrender.com/books
```

Replace the placeholder with the deployed backend URL. The value must include `/books` and must not have a trailing slash. Vite embeds this variable during the frontend build, so redeploy the Static Site after changing it.

## Hosted verification checklist

After both Render services are deployed and Atlas is seeded:

- Open the frontend Static Site URL.
- Confirm the Available tab displays the seeded catalog instead of a network error.
- Check out one book with a borrower name and due date.
- Confirm the book moves to Checked out.
- Return that book.
- Confirm it moves back to Available.
- Refresh the page and confirm the state persists in Atlas.
- If requests fail, check the frontend `VITE_API_URL`, the backend service logs, the private `MONGO_URI`, the Atlas database user, and every Render outbound range in the Atlas IP Access List.

## Lint and Build

Run the frontend checks from the frontend folder:

```bash
cd frontend
npm run lint
npm run build
```

`npm run build` writes generated files to `frontend/dist`; that folder is not needed for the source submission.

## Application Features

- Display available books.
- Display checked-out books.
- Check out a book using a borrower's name and due date.
- Return a checked-out book.
- Store and update book information in MongoDB.

## API Routes

| Method | Route | Description |
|---|---|---|
| GET | /books/available | List available books |
| GET | /books/checked-out | List checked-out books |
| PATCH | /books/:id/checkout | Check out a book |
| PATCH | /books/:id/checkin | Return a book |

## Database

Each book contains a title, author, publisher, ISBN, status, borrower name, and due date. The seed script initializes 10 available books.