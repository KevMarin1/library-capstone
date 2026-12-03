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

## Run locally from the Canvas ZIP

This setup uses local MongoDB and works without Docker, Atlas, or Render.

**Where do I start?**

- **Node.js 22.12 or newer is installed and MongoDB is running locally on port `27017`.** Go straight to [Step 2: Extract the ZIP and open a terminal](#2-extract-the-zip-and-open-a-terminal-in-the-project-folder). Then run the project commands in Step 3 once for this extracted copy.
- **Both are installed, but MongoDB is stopped.** Use your operating system's MongoDB start command in [Step 1](#1-install-nodejs-and-start-mongodb), then go to Step 2.
- **Node.js or MongoDB is missing.** Start with [Step 1](#1-install-nodejs-and-start-mongodb) for your operating system. Install whichever program is missing, then continue to Step 2.

To check your Node.js version, run `node --version`. To check whether MongoDB is running, use the service check for your operating system in Step 1.

### 1. Install Node.js and start MongoDB

#### Windows

Open **Start**, search for **PowerShell**, then select **Run as administrator**. Run these commands. Skip an installation if you already have it.

```powershell
winget install --id OpenJS.NodeJS.LTS --exact --source winget
winget install --id MongoDB.Server --exact --source winget
```

If the MongoDB installer asks, keep **Install MongoD as a Service** selected and keep the default service name, `MongoDB`. Check the service:

```powershell
Get-Service -Name MongoDB
```

If its status is `Stopped`, run `Start-Service -Name MongoDB` in the same administrator window. Once it shows `Running`, close that window. If `winget` is unavailable, use the [Node.js LTS installer](https://nodejs.org/en/download) and the [MongoDB Community Windows installer](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-windows/).

#### macOS

Install Node.js LTS from the [Node.js download page](https://nodejs.org/en/download). In **Terminal**, run these commands. If `brew` is unavailable, install [Homebrew](https://brew.sh/) first and follow the instructions it prints to make `brew` available in Terminal.

```sh
brew tap mongodb/brew
brew install mongodb-community@8.0
brew services start mongodb-community@8.0
brew services list
```

Continue when MongoDB shows `started`. If you already installed a different MongoDB version through Homebrew, use its service name from `brew services list`. See the [MongoDB macOS guide](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x/) for supported macOS versions.

#### Linux

Install Node.js LTS using the [Node.js download page](https://nodejs.org/en/download). Use the [MongoDB Community installation commands for your Linux distribution](https://www.mongodb.com/docs/v8.0/administration/install-on-linux/). On a system that uses systemd, start the service and check its status:

```sh
sudo systemctl start mongod
systemctl is-active mongod
```

Continue when the status is `active`.

### 2. Extract the ZIP and open a terminal in the project folder

Download `library-capstone-canvas.zip` from Canvas and extract it. Find the folder that contains `README.md`, `package.json`, `backend`, and `frontend` together. Run the remaining commands from that folder.

- **Windows:** Open the folder in File Explorer, click the address bar, type `powershell`, and press **Enter**. Run `dir` to check the files.
- **macOS:** Open Terminal. Type `cd` followed by a space, drag the folder from Finder into Terminal, and press **Return**. Run `ls` to check the files.
- **Linux:** Open the folder in your file manager and choose **Open in Terminal** if available. Otherwise open your terminal and use `cd "/path/to/extracted/project"` with the folder's actual path. Run `ls` to check the files.

Run `node --version` to verify Node.js. If you just installed it, open a new terminal so it picks up the installation.

### 3. Install, configure, and run the app

Run the commands for your operating system in the same terminal. Continue after each command succeeds.

**Windows PowerShell**

```powershell
npm.cmd ci
npm.cmd ci --prefix backend
npm.cmd ci --prefix frontend
Copy-Item backend/.env.example backend/.env
npm.cmd --prefix backend run seed
npm.cmd start
```

**macOS or Linux**

```sh
npm ci
npm ci --prefix backend
npm ci --prefix frontend
cp backend/.env.example backend/.env
npm --prefix backend run seed
npm start
```

The example settings point to `mongodb://127.0.0.1:27017/library`. The seed command adds 10 sample books when the database is empty. Leave the terminal open while using the app.

### 4. Open the library

Open `http://localhost:5173` in your browser. If Vite prints a different **Local** URL, open that address. The catalog should load. To verify the app, check out a book, refresh to confirm it appears under **Checked out**, then return it.

Press **Ctrl+C** in the terminal to stop the app. On later runs, make sure MongoDB is running, open a terminal in the same folder, and run `npm.cmd start` on Windows or `npm start` on macOS and Linux.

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
