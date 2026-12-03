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

### 0. Install or choose MongoDB

Mongoose 9 requires MongoDB 4.4 or newer. Choose one of these options before starting the backend:

- **Docker (quickest local option):** Install [Docker Desktop](https://www.docker.com/products/docker-desktop/), then run:

  ```bash
  docker run -d --name library-mongodb -p 27017:27017 mongo:8
  ```

  The command creates and starts the container. On later runs, use `docker start library-mongodb`. To verify it is running, use `docker ps`.
- **Native MongoDB:** Follow the [official MongoDB Community installation guide](https://www.mongodb.com/docs/manual/administration/install-community/) for your operating system. The service commands in the next step assume that MongoDB is installed natively.
- **MongoDB Atlas:** You can skip local MongoDB entirely and use the [MongoDB Atlas getting-started guide](https://www.mongodb.com/docs/atlas/getting-started/), then follow [Switching local development to MongoDB Atlas](#switching-local-development-to-mongodb-atlas) below.

### 1. Start local MongoDB

If you installed MongoDB as a native service, use the command for your operating system:

```bash
# macOS with Homebrew
brew services start mongodb-community

# Ubuntu/Debian with systemd
sudo systemctl start mongod

# Windows Command Prompt (if MongoDB runs as a Windows service)
net start MongoDB
```

If you started the Docker container in step 0, do not run the native service commands above. The local database is `library` at `mongodb://127.0.0.1:27017/library`. No MongoDB Atlas account, credentials, or IP allowlist entry is needed for local development.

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

Use the same GitHub repository for the backend Web Service and the frontend Static Site. Start with the backend so you have its URL for the frontend setup. Keep real `.env` files and Atlas credentials out of GitHub and the Canvas ZIP.

### 1. Configure the backend Web Service

In Render, choose **New → Web Service** and select this project's repository.

| Render setting | Value |
|---|---|
| Name | `library-capstone-api`, or another available name |
| Language | Node |
| Branch | `main`, if that is where the source is pushed |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Environment Variable | `MONGO_URI` set to your private Atlas connection string |

Click **Deploy Web Service**. Render supplies `PORT` automatically. The backend already enables CORS for the frontend.

### 2. Connect Render to MongoDB Atlas

1. Open the backend Web Service's **Outbound** tab and copy every listed IP range.
2. In Atlas, open **Database & Network Access → IP Access List** for the project in your connection string. Add each Render outbound range. The professor's browser connects to Render, so you only need the backend's outbound ranges for the hosted app.
3. Confirm the Atlas database user can read and write the database named in `MONGO_URI`. Redeploy the backend if the initial deploy failed while connecting to Atlas.
4. Open the backend URL with `/books/available` appended. A JSON array confirms the route can read from Atlas. An empty array means there are no available books and may indicate a fresh database.

For a new empty Atlas database, follow the local Atlas setup above and run `node seed.js` from `backend/`. If you seed from your computer, Atlas also needs to allow your current public IP for that connection. Check the database name in `MONGO_URI` before seeding.

[Render outbound IPs](https://render.com/docs/outbound-ip-addresses) · [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/)

### 3. Configure the frontend Static Site

In Render, choose **New → Static Site** and select the same repository.

| Render setting | Value |
|---|---|
| Branch | Same branch as the backend |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Environment Variable | `VITE_API_URL` set to the backend URL plus `/books` |

For example, use `https://your-library-api.onrender.com/books`. Use your actual backend URL and omit the trailing slash. Vite reads this value when it builds the frontend, so rebuild and redeploy the Static Site if you change it.

### 4. Test and submit

- Open the frontend Static Site URL in a private browser window and confirm the catalog loads.
- Check out a book with a test borrower name and due date. Refresh and confirm it is still in **Checked out**.
- Return the book. Refresh and confirm it is back in **Available**.
- If a request fails, check the backend logs, Atlas IP access list and database permissions, and the frontend's `VITE_API_URL`.
- If the Canvas assignment accepts both, upload the source ZIP and share the frontend Static Site URL.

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
