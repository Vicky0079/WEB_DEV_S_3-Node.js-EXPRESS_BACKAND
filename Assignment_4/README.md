# Secure Connect and Communication Platform

Web Development III – Lab 4 practical project.

## 1. Introduction

A beginner-friendly Node.js + Express backend that demonstrates:

- Signup / Login with bcrypt password hashing
- JWT authentication and protected routes
- A secure Notes API (each user sees only their own notes)
- Real-time chat with Socket.IO
- Node.js `EventEmitter` events (user registered, note created)
- Basic role-based access control (`user` and `admin`)
- Environment variables with dotenv

## 2. Technologies Used

Node.js, Express.js, MongoDB (official `mongodb` driver), jsonwebtoken, bcrypt, dotenv, Socket.IO, Node.js `EventEmitter`.

## 3. Prerequisites

- Node.js 18 or newer (`node -v`)
- MongoDB running locally (MongoDB Community Server) **or** a free MongoDB Atlas cluster
- Postman (for API testing) and any web browser

## 4. Installation

```bash
cd secure-connect-platform
npm install
```

## 5. Configure MongoDB and `.env`

A ready-to-use `.env` is included. If it is missing, copy the example file:

```bash
# Windows (cmd)
copy .env.example .env
# Mac / Linux
cp .env.example .env
```

`.env` contents:

```
PORT=3000
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=1h
MONGO_URI=mongodb://127.0.0.1:27017
DB_NAME=secure_connect_db
```

- **Local MongoDB:** keep `MONGO_URI` as above and make sure the MongoDB service is running.
- **MongoDB Atlas:** replace `MONGO_URI` with your Atlas connection string, e.g. `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/`.
- The database and the `users` / `notes` collections are created automatically on first use.
- Change `JWT_SECRET` to your own secret.

## 6. Start the Server

```bash
npm start
```

Expected console output:

```
MongoDB connected: secure_connect_db
Server running at http://localhost:3000
```

## 7. API Endpoints

| Method | Endpoint                  | Auth needed | Description                         |
|--------|---------------------------|-------------|-------------------------------------|
| POST   | `/api/auth/signup`        | No          | Register a new user                 |
| POST   | `/api/auth/login`         | No          | Login, returns a JWT                |
| GET    | `/api/auth/profile`       | Yes (JWT)   | Shows the logged-in user            |
| GET    | `/api/auth/admin/users`   | Yes (admin) | Lists all users (RBAC demo)         |
| POST   | `/api/notes`              | Yes (JWT)   | Create a note                       |
| GET    | `/api/notes`              | Yes (JWT)   | Get all notes of the logged-in user |
| PUT    | `/api/notes/:id`          | Yes (JWT)   | Update one of your notes            |
| DELETE | `/api/notes/:id`          | Yes (JWT)   | Delete one of your notes            |

Protected routes need this header: `Authorization: Bearer <your_token>`

## 8. Example JSON Request Bodies

**Signup** – `POST /api/auth/signup`
```json
{ "username": "alice", "email": "alice@example.com", "password": "secret123" }
```

**Login** – `POST /api/auth/login`
```json
{ "email": "alice@example.com", "password": "secret123" }
```

**Create note** – `POST /api/notes`
```json
{ "title": "Lab 4", "content": "Finish the JWT practical" }
```

**Update note** – `PUT /api/notes/<note_id>` (send title, content, or both)
```json
{ "title": "Lab 4 (done)" }
```

## 9. Testing with Postman

Set the header `Content-Type: application/json` and Body → raw → JSON for POST/PUT requests.

### 9.1 Signup
`POST http://localhost:3000/api/auth/signup` with the signup body.

Success (201):
```json
{
  "message": "User registered successfully.",
  "user": { "_id": "665f...", "username": "alice", "email": "alice@example.com", "role": "user" }
}
```
Errors:
- 400 `{ "message": "username, email and password are required." }`
- 400 `{ "message": "Please enter a valid email address." }`
- 400 `{ "message": "Password must be at least 6 characters." }`
- 409 `{ "message": "Email is already registered." }`
- 409 `{ "message": "Username is already taken." }`

### 9.2 Login and get the JWT
`POST http://localhost:3000/api/auth/login` with the login body.

Success (200):
```json
{
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "665f...", "username": "alice", "email": "alice@example.com", "role": "user" }
}
```
Error (401): `{ "message": "Invalid email or password." }`

**Copy the `token` value.** In Postman, open the **Authorization** tab, choose **Bearer Token** and paste it (or add the header `Authorization: Bearer <token>` manually).

### 9.3 Test JWT authentication
`GET http://localhost:3000/api/auth/profile`

- With a valid token (200): `{ "message": "You are authenticated.", "user": { "id": "665f...", "username": "alice", "role": "user" } }`
- With no token (401): `{ "message": "Access denied. No token provided." }`
- With a wrong token (401): `{ "message": "Invalid token." }`
- With an expired token (401): `{ "message": "Token has expired. Please login again." }`

### 9.4 Notes CRUD (all need the Bearer token)

1. **Create** – `POST /api/notes` → 201
   ```json
   {
     "message": "Note created.",
     "note": { "title": "Lab 4", "content": "Finish the JWT practical", "ownerId": "665f...", "createdAt": "...", "updatedAt": "...", "_id": "6660..." }
   }
   ```
2. **Read all** – `GET /api/notes` → 200 `{ "count": 1, "notes": [ ... ] }`
3. **Update** – `PUT /api/notes/6660...` (use the note's `_id`) → 200 `{ "message": "Note updated.", "note": { ... } }`
4. **Delete** – `DELETE /api/notes/6660...` → 200 `{ "message": "Note deleted." }`

Common errors:
- 400 `{ "message": "title and content are required." }`
- 400 `{ "message": "Invalid note ID." }`
- 404 `{ "message": "Note not found." }` (also returned when the note belongs to another user)

**Test that notes are private:** sign up and log in as a second user (e.g. `bob`), then use Bob's token with Alice's note ID in `PUT` or `DELETE`. You get **404** and `GET /api/notes` shows only Bob's own notes.

## 10. Testing Real-Time Chat

1. Make sure the server is running and you have created at least two users with the signup API.
2. Open **two different browser windows** (or one normal and one incognito) at `http://localhost:3000/chat.html`.
3. Log in with a different user in each window. Both users automatically join the general room.
4. Type a message in one window – it appears instantly in both windows.
5. Check the server console. You will see logs like:
   ```
   [CHAT] alice connected (Abc123...)
   [CHAT] alice: hello everyone
   [CHAT] alice disconnected (Abc123...)
   ```
The chat connection itself is protected: Socket.IO checks the JWT, and a connection with a missing or invalid token is rejected.

## 11. Testing the EventEmitter

Watch the terminal where the server is running:

- Sign up a new user → console shows:
  `[EVENT] userRegistered -> alice (alice@example.com)`
- Create a note → console shows:
  `[EVENT] noteCreated -> "Lab 4" by user 665f...`

The events are defined in `events/eventEmitter.js` and fired with `appEvents.emit(...)` inside the route files.

## 12. Demonstrating the Admin Route (RBAC)

All new users get the role `user`. The admin route is `GET /api/auth/admin/users`.

1. **As a normal user:** login and call the route with your token → 403
   `{ "message": "Forbidden. admin role required." }`
2. **Make a user an admin** (in `mongosh` or MongoDB Compass):
   ```js
   use secure_connect_db
   db.users.updateOne({ email: "alice@example.com" }, { $set: { role: "admin" } })
   ```
   In Compass, you can simply edit the `role` field of the user document to `admin`.
3. **Login again** (the role is stored inside the token, so you need a fresh token).
4. Call `GET /api/auth/admin/users` with the new token → 200
   `{ "message": "Welcome, admin.", "count": 2, "users": [ ... ] }` (passwords are never returned).

## Project Structure

```text
secure-connect-platform/
├── server.js                  # starts Express, Socket.IO and MongoDB
├── package.json
├── .env / .env.example        # PORT, JWT_SECRET, MONGO_URI, DB_NAME
├── config/db.js               # MongoDB connection
├── models/userModel.js        # users collection functions
├── models/noteModel.js        # notes collection functions
├── routes/authRoutes.js       # signup, login, profile, admin route
├── routes/noteRoutes.js       # notes CRUD
├── middleware/authMiddleware.js   # JWT verification
├── middleware/roleMiddleware.js   # role check (RBAC)
├── socket/chat.js             # Socket.IO chat
├── events/eventEmitter.js     # EventEmitter demo
└── public/chat.html           # chat page
```

## Troubleshooting

- **"Could not connect to MongoDB"** – start the MongoDB service or check `MONGO_URI` in `.env`.
- **"Missing values in .env"** – create `.env` from `.env.example`.
- **Port already in use** – change `PORT` in `.env`.
