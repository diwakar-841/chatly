# Chatly

A real-time chat app with one-to-one and group chats, end-to-end encrypted direct messages,
audio and video calls, and a built-in AI assistant.

Built with React, TypeScript, Node.js, Express, MongoDB and Socket.IO.

## Screenshots

|          Log in           |          Chats           |
| :-----------------------: | :----------------------: |
| ![Log in](docs/login.png) | ![Chats](docs/chats.png) |

|            Conversation             |             Group chat             |
| :---------------------------------: | :--------------------------------: |
| ![Conversation](docs/chat-room.png) | ![Group chat](docs/group-chat.png) |

|             Group info             |            Friend requests            |
| :--------------------------------: | :-----------------------------------: |
| ![Group info](docs/group-info.png) | ![Friend requests](docs/requests.png) |

|              Notifications               |              User profile              |
| :--------------------------------------: | :------------------------------------: |
| ![Notifications](docs/notifications.png) | ![User profile](docs/user-profile.png) |

|            Create account            |               Forgot password                |
| :----------------------------------: | :------------------------------------------: |
| ![Create account](docs/register.png) | ![Forgot password](docs/forgot-password.png) |

|          Call screen          |
| :---------------------------: |
| ![Call screen](docs/call.png) |

## Features

**Messaging**

- Real-time messages over Socket.IO with typing indicators, delivered and read receipts, unread
  counts and online presence
- Reply to, edit, delete and react to messages; clear a chat for yourself or for both people
- Image, video, audio and document attachments (stored on Cloudinary)
- Pin messages, and disappearing messages (1 day, 7 days or 90 days)

**End-to-end encryption**

- Direct text messages are encrypted in the browser with TweetNaCl (Curve25519 `box`). The server
  stores only ciphertext and public keys, so it never sees the message text.
- Each user's key pair is created and kept in the browser. Only the public key is sent to the server.
- Group messages and attachments are not end-to-end encrypted.

**People**

- Friend requests: send, accept, reject or withdraw; unfriend and block users
- Private accounts can only be messaged by friends; public accounts can be messaged by anyone who is
  not blocked
- Profiles with avatar, bio, education and experience, and user search

**Groups**

- Public groups anyone can join, and private groups with join requests
- Admins invite members, approve requests, remove members, pin messages and edit the group
- Up to 100 members per group; invited users accept or decline from the Requests page

**Calls and AI**

- One-to-one audio and video calls over WebRTC, with signaling through Socket.IO and STUN/TURN support
- AI assistant powered by Google Gemini, with a separate rate limit

**Accounts and security**

- Email OTP verification and password reset (sent with EmailJS)
- Short-lived access token (15 minutes by default) plus a rotating refresh token; "log out
  everywhere" revokes all refresh tokens
- Passwords hashed with bcrypt, refresh tokens and OTPs stored only as hashes
- Helmet, CORS allow-list, rate limiting, HPP, NoSQL injection sanitizing, input validation with
  express-validator, and upload type and size limits
- In-app notifications, plus interactive API docs with Swagger at `/api/docs`

## Tech stack

| Part     | Tools                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Router, React Hook Form, Zod, Socket.IO client, TweetNaCl |
| Backend  | Node.js, Express, TypeScript, MongoDB with Mongoose, Socket.IO, JSON Web Tokens, bcrypt                            |
| Services | Cloudinary (media), EmailJS (email), Google Gemini (AI assistant)                                                  |
| Quality  | Jest, Supertest, mongodb-memory-server, Winston and Morgan logging, Swagger                                        |

## How it works

```
React app ──HTTP (REST)──►  Express API ──►  MongoDB
    │                           │
    └──Socket.IO (WebSocket)────┘   messages, typing, presence, notifications, call signaling

Browser A ◄──────── WebRTC audio/video (peer to peer) ────────► Browser B
```

- The REST API handles accounts, chats, requests, uploads and history. Socket.IO pushes live events
  to each user's personal room.
- When someone sends a direct message, the browser encrypts it with a key shared between the two
  users and sends only the ciphertext and a nonce. The other browser decrypts it.
- For calls, the two browsers exchange WebRTC offers and ICE candidates through the server, then
  stream audio and video directly to each other.

## Project structure

```
Chatly/
├── backend/
│   └── src/
│       ├── config/         # DB, mail, socket, Cloudinary, Swagger
│       ├── controllers/    # Route handlers
│       ├── middleware/     # Auth, validation, rate limiting, uploads, errors
│       ├── models/         # Mongoose schemas (User, Chat, Message, ...)
│       ├── routes/         # Express routes
│       ├── services/       # Business logic
│       ├── sockets/        # Socket.IO handlers (chat, calls, notifications)
│       ├── utils/          # Tokens, validators, errors, logger
│       ├── __tests__/      # Jest test suites
│       ├── app.ts          # Express app
│       └── server.ts       # Entry point
├── frontend/
│   └── src/
│       ├── api/            # Axios client and endpoint functions
│       ├── components/     # Reusable UI
│       ├── context/        # Socket and call providers
│       ├── lib/            # Socket client
│       ├── pages/          # Login, Chats, ChatRoom, Profile, ...
│       ├── store/          # Zustand auth store
│       └── utils/          # End-to-end encryption helpers
└── docs/                   # Screenshots used in this README
```

## Getting started

You need Node.js 18 or newer and a MongoDB database (local, or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

Cloudinary, EmailJS and Gemini accounts are only needed for the features that use them: uploads,
verification and reset emails, and the AI assistant. See the note below if you want to skip them.

### 1. Clone

```bash
git clone https://github.com/diwakar-841/Chatly
cd Chatly
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env` using the table below, then start the API:

```bash
npm run dev
```

The API runs at http://localhost:5000 and the API docs at http://localhost:5000/api/docs.
Check it with http://localhost:5000/api/health.

### 3. Frontend

In another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` using the table below, then start the app:

```bash
npm run dev
```

Open http://localhost:5173, create an account and verify your email with the 6-digit code.

> **No EmailJS yet?** Registration still works, but the code is not delivered, so the app keeps you
> on the verify page. Set up EmailJS (the free plan is enough) to receive codes.

## Environment variables

### Backend (`backend/.env`)

| Variable                  | Required    | Description                                                                   |
| ------------------------- | ----------- | ----------------------------------------------------------------------------- |
| `MONGO_URI`               | Yes         | MongoDB connection string                                                     |
| `JWT_SECRET`              | Yes         | Secret used to sign access tokens. Use a long random value                    |
| `CLIENT_URL`              | Yes         | Allowed frontend origin(s), comma-separated. Example: `http://localhost:5173` |
| `PORT`                    | No          | API port (default `5000`)                                                     |
| `NODE_ENV`                | No          | `development`, `production` or `test`                                         |
| `JWT_EXPIRE`              | No          | Access token lifetime (default `15m`)                                         |
| `CLOUDINARY_CLOUD_NAME`   | For uploads | Cloudinary cloud name                                                         |
| `CLOUDINARY_API_KEY`      | For uploads | Cloudinary API key                                                            |
| `CLOUDINARY_API_SECRET`   | For uploads | Cloudinary API secret                                                         |
| `EMAILJS_SERVICE_ID`      | For email   | EmailJS service ID                                                            |
| `EMAILJS_OTP_TEMPLATE_ID` | For email   | EmailJS template used for OTP emails                                          |
| `EMAILJS_PUBLIC_KEY`      | For email   | EmailJS public key                                                            |
| `EMAILJS_PRIVATE_KEY`     | For email   | EmailJS private key                                                           |
| `GEMINI_API_KEY`          | For AI      | Google Gemini API key                                                         |
| `GEMINI_MODEL`            | No          | Gemini model name (default `gemini-3.5-flash-lite`)                           |
| `MONGO_TEST_URI`          | No          | MongoDB to use for tests instead of the in-memory one                         |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

### Frontend (`frontend/.env`)

| Variable               | Description                                                |
| ---------------------- | ---------------------------------------------------------- |
| `VITE_API_URL`         | Backend REST URL, for example `http://localhost:5000/api`  |
| `VITE_SOCKET_URL`      | Backend Socket.IO URL, for example `http://localhost:5000` |
| `VITE_TURN_URL`        | Optional TURN server for calls behind strict networks      |
| `VITE_TURN_USERNAME`   | Optional TURN username                                     |
| `VITE_TURN_CREDENTIAL` | Optional TURN credential                                   |

Never commit `.env` files. Both are already meant to stay out of Git.

## Scripts

| Where      | Command                          | What it does                    |
| ---------- | -------------------------------- | ------------------------------- |
| `backend`  | `npm run dev`                    | API with automatic restart      |
| `backend`  | `npm run build` then `npm start` | Compile to `dist/` and run it   |
| `backend`  | `npm run typecheck`              | TypeScript check                |
| `backend`  | `npm test`                       | Run the Jest tests              |
| `frontend` | `npm run dev`                    | Vite dev server                 |
| `frontend` | `npm run build`                  | Type check and production build |

## Testing

```bash
cd backend
npm test
```

The tests use Jest and Supertest against an in-memory MongoDB, with email sending mocked. They
cover registration, login, refresh and logout, chats and groups, friend requests, and message
sending, editing, deleting and reactions.

On a device where `mongodb-memory-server` cannot run (for example Termux), start a local or Atlas
MongoDB and point the tests at it:

```bash
MONGO_TEST_URI="mongodb://127.0.0.1:27017" npm test
```

## API overview

Full details and request bodies are in Swagger at `/api/docs`.

| Area          | Routes                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth          | `POST /api/auth/register`, `login`, `refresh-token`, `logout`, `logout-all`, `forgot-password`, `reset-password`, `verify-email`, `resend-verification`; `GET /api/auth/me`; `PUT /api/auth/public-key` |
| Profile       | `GET /api/profile/:userId`, `GET /api/profile/search`, `PUT /api/profile/me`, `PUT /api/profile/avatar`                                                                                                 |
| Chats         | `GET /api/chats`, `GET /api/chats/dm/:userId`, `POST /api/chats/group`, members, invites, join requests, pin, disappearing messages, `GET /api/chats/:chatId/messages`                                  |
| Messages      | `POST /api/messages`, `PUT` and `DELETE /api/messages/:messageId`, `POST /api/messages/:messageId/react`, `PUT /api/messages/read/:chatId`                                                              |
| Requests      | `POST /api/requests/send/:userId`, `PUT /respond/:requestId`, `DELETE /withdraw/:requestId`, `DELETE /unfriend/:userId`, `GET /pending`, `GET /sent`                                                    |
| Block         | `POST`, `DELETE` and `GET /api/block`                                                                                                                                                                   |
| Notifications | `GET /api/notifications`, unread count, mark read, delete                                                                                                                                               |
| AI            | `POST /api/ai/chat`                                                                                                                                                                                     |

## Rate limits

- Auth routes: 20 requests per 15 minutes per IP
- All other API routes: 200 requests per 15 minutes per IP
- AI assistant: 30 requests per 15 minutes per IP

## Known limits

- Only direct text messages are end-to-end encrypted. Groups and attachments are not.
- Encryption keys live in the browser. Clearing site data or switching browsers means old encrypted
  messages cannot be read on that browser.
- Calls are one-to-one. Group calls are not supported.
- Without a TURN server, calls can fail on strict networks.

## License

MIT
