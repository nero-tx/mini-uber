# Mini Uber

A small ride app built as an interview task. There are two kinds of people:

- A **user** asks for a trip.
- A **captain** (driver) sees the request and takes it.

Both see changes live, without refreshing the page.

## The story of one trip

1. A captain signs up with their vehicle details and location, then presses **Go online**.
2. While online, the captain’s phone sends its location to the server every 5 seconds.
3. A user signs in and sees the available captains, nearest first.
4. The user presses **Add trip** and picks the pickup and destination on the map.
5. The server saves the trip and tells every connected captain about it.
6. A captain presses **Accept**. The trip disappears for the other captains.
7. The user sees the captain’s name, car and phone. The captain sees the user’s name and phone. Either one can press **Call**.
8. After the ride, the captain presses **Complete trip** and is available again.

A user can also cancel, but only while no captain has accepted yet.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Server
    participant C as Captain
    C->>S: location (every 5s)
    S->>U: available captains
    U->>S: create trip
    S->>C: trip:new
    C->>S: accept
    S->>C: trip:taken
    S->>U: trip:updated (accepted)
    C->>S: complete
    S->>U: trip:updated (completed)
```

A trip moves through these states:

`pending` → `accepted` → `completed`, or `pending` → `cancelled`

## Signing up and logging in

People log in with a phone number (11 digits) and a password.

- The password is hashed with bcrypt. The real password is never stored.
- After login, the server creates a JWT and puts it in an `httpOnly` cookie that lasts 7 days. JavaScript on the page can’t read it.
- The browser sends that cookie with every request, including the socket connection.
- When the page loads, the front end asks `GET /api/auth/me` to find out who is logged in.

Signing up as a captain creates two rows, one in `users` and one in `drivers`, in a single transaction. If one fails, neither is saved.

## How the backend works

It is built with Express, Drizzle ORM and PostgreSQL. A request goes through these layers:

**route** → **middleware** (is this person logged in and allowed?) → **controller** (is the input valid?) → **service** (do the work) → **database**

### Folders

| Path                      | What it does                                        |
| ------------------------- | --------------------------------------------------- |
| `routes/`                 | Lists the URLs (`auth.route.ts`, `trip.route.ts`)   |
| `controllers/`            | Reads the request, validates it, sends the response |
| `services/`               | The rules of the app and the database queries       |
| `middlewares/`            | Login check and request logger                      |
| `utils/socket.server.ts`  | Opens the socket and receives captain locations     |
| `utils/socket.clients.ts` | Keeps who is connected and sends them messages      |
| `utils/location.store.ts` | Live captain locations in memory                    |
| `utils/errorHandler.ts`   | Turns errors into clear messages                    |
| `db/`                     | Database connection and tables                      |

### API

| Method and path                | Who       | What it does              |
| ------------------------------ | --------- | ------------------------- |
| `POST /api/auth/register`      | anyone    | Create an account         |
| `POST /api/auth/login`         | anyone    | Log in                    |
| `GET /api/auth/me`             | logged in | Who am I?                 |
| `POST /api/auth/logout`        | anyone    | Log out                   |
| `POST /api/trips`              | user      | Request a trip            |
| `GET /api/trips/current`       | logged in | My active trip, or `null` |
| `GET /api/trips/available`     | captain   | All pending trips         |
| `POST /api/trips/:id/accept`   | captain   | Take a trip               |
| `POST /api/trips/:id/cancel`   | user      | Cancel a pending trip     |
| `POST /api/trips/:id/complete` | captain   | Finish the trip           |

### What if two captains accept at once?

The server only updates a trip if it is **still pending**. The first captain wins. The second one gets “This trip is no longer available”. A captain who already has a trip can’t take another.

## How the socket works

A normal request is like sending a letter: you ask, you get one answer. A socket is like a phone call that stays open, so the server can speak first.

The address is `/ws`. The server accepts a connection only if it comes from our front end and has a valid login cookie.

| Message              | From → to         | When                            |
| -------------------- | ----------------- | ------------------------------- |
| `captain:location`   | captain → server  | Every 5 seconds                 |
| `captains:available` | server → users    | Every 5 seconds, and on connect |
| `trip:new`           | server → captains | A trip is created               |
| `trip:taken`         | server → captains | A trip is accepted or cancelled |
| `trip:updated`       | server → the user | A trip is accepted or completed |
| `error`              | server → sender   | The message was not valid       |

Saving a trip or accepting it happens through the normal API. The socket only announces what happened.

### Where captain locations live

Locations change all the time, so the server keeps the newest one **in memory** and reads from there. Every 5 seconds it writes the changed ones to the `drivers` table.

A captain counts as available when they are connected, have no active trip, and sent a location in the last 15 seconds.

## Why `ws` and not Socket.IO?

This is a small project with only a few message types. `ws` is small and easy to read, and the browser already has `WebSocket` built in, so the front end needs no extra library.

The price is that we wrote two things ourselves that Socket.IO would give for free:

- **Reconnecting:** the front end tries again after 3 seconds, then reloads what it missed.
- **Dead connections:** the server pings every 30 seconds and drops the silent ones.

For a bigger app with rooms and many event types, Socket.IO would be worth a look.

## How the front end works

It is built with React, TypeScript, Tailwind and React Router.

| Route         | Page                               |
| ------------- | ---------------------------------- |
| `/login`      | Log in                             |
| `/register`   | Sign up as user or captain         |
| `/`           | Home, which changes with your role |
| anything else | Not found                          |

- `AuthProvider` and `useAuth` hold the current session.
- `useSocket` opens the connection and reconnects when it drops.
- `useShareLocation` sends the captain’s position.
- `AddTripDialog` is the map where the user picks the two points.
- `haversineDistance` measures how far apart two points are, to sort captains and trips by nearest.

## Running it

```bash
# backend
npm run db:push
npm run dev

# front end
npm run dev
```

The backend needs `DATABASE_URL`, `JWT_SECRET` and `CLIENT_URL` in `.env`. Vite forwards `/api` and `/ws` to port 3000. The map needs `public/alexandria.pmtiles`.

To try it, log in as a captain in one window and as a user in a private window.

## What could be better

- Distance is a straight line, not the driving route.
- Live data sits in one server’s memory. Running several servers would need something shared, such as Redis.
- Two requests at the exact same moment could give one user two active trips. A database index would prevent it.
- Trips show coordinates instead of street names.
