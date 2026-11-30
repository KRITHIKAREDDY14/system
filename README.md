# CampusPass — Event Booking System

A full-stack college event booking application built with **HTML, CSS, JavaScript, Node.js and Express**.

## Features
- Browse upcoming college events with date, venue, category, price and available seats.
- Search events and filter by category.
- Book between 1 and 10 seats with name and email validation.
- Server-side seat availability validation prevents overbooking.
- Booking confirmation with a unique booking ID.
- Booking history lookup using the email address used for booking.
- Event seat counts update immediately after a successful booking.
- Data is stored in `data/store.json` and persists after restarting the server.
- Responsive layout for desktop, tablet and mobile.

## Requirements
- Node.js 18 or later
- npm (included with Node.js)

## Run locally
1. Extract the project ZIP.
2. Open the `event-booking-system` folder in VS Code.
3. Open the VS Code terminal in that folder.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start the server:
   ```bash
   npm start
   ```
6. Open **http://localhost:3000** in your browser.

The application creates `data/store.json` automatically the first time it runs.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List events and available seat counts |
| POST | `/api/bookings` | Create a booking after validating availability |
| GET | `/api/bookings?email=...` | Find booking history for an email |
| GET | `/api/health` | Check server status |

### Example booking request
```json
{
  "eventId": "EVT1001",
  "name": "Student Name",
  "email": "student@example.com",
  "seats": 2
}
```

## Project structure
```text
event-booking-system/
├── data/
│   └── .gitkeep
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Important notes
- This is a college project/demo. It does not process real payments.
- Sample events are provided in the backend. Edit `initialEvents` in `server.js` to change the sample event list.
- For a production deployment, use a database such as MongoDB or PostgreSQL, authentication, HTTPS and a payment provider if payments are required.
