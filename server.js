const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const initialEvents = [
  { id: "EVT1001", title: "Tech Innovators Summit", category: "Technology", date: "2026-12-12", time: "10:00 AM", venue: "Main Auditorium", price: 150, totalSeats: 120, bookedSeats: 34, description: "Discover emerging technologies, meet student innovators and learn from industry speakers.", emoji: "💡", accent: "violet" },
  { id: "EVT1002", title: "Rhythm Night 2026", category: "Music", date: "2026-12-15", time: "5:30 PM", venue: "Open Air Theatre", price: 100, totalSeats: 180, bookedSeats: 82, description: "An evening of live performances, campus bands and unforgettable music.", emoji: "🎵", accent: "pink" },
  { id: "EVT1003", title: "Design & Create Workshop", category: "Workshop", date: "2026-12-18", time: "9:30 AM", venue: "Innovation Lab", price: 75, totalSeats: 60, bookedSeats: 18, description: "A hands-on creative workshop to turn your ideas into practical projects.", emoji: "🎨", accent: "orange" },
  { id: "EVT1004", title: "Campus Sports Fest", category: "Sports", date: "2026-12-20", time: "8:00 AM", venue: "College Sports Ground", price: 50, totalSeats: 200, bookedSeats: 146, description: "Bring your team spirit and cheer for your favourite campus athletes.", emoji: "🏆", accent: "green" },
  { id: "EVT1005", title: "Career Connect", category: "Career", date: "2027-01-08", time: "11:00 AM", venue: "Seminar Hall", price: 0, totalSeats: 100, bookedSeats: 27, description: "Connect with mentors, explore career paths and prepare for your next opportunity.", emoji: "🚀", accent: "blue" },
  { id: "EVT1006", title: "Photography Walk", category: "Arts", date: "2027-01-12", time: "7:00 AM", venue: "Campus Main Gate", price: 40, totalSeats: 45, bookedSeats: 45, description: "Explore campus through your lens and capture the little details around you.", emoji: "📸", accent: "teal" }
];

function loadStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    const store = { events: initialEvents, bookings: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function saveStore(store) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}
let store = loadStore();

app.get("/api/events", (req, res) => {
  const events = store.events.map(e => ({ ...e, availableSeats: e.totalSeats - e.bookedSeats }));
  res.json(events);
});

app.post("/api/bookings", (req, res) => {
  const { eventId, name, email, seats } = req.body;
  const count = Number(seats);
  if (!eventId || !name?.trim() || !email?.trim() || !Number.isInteger(count) || count < 1 || count > 10) {
    return res.status(400).json({ message: "Enter your name, a valid email and choose between 1 and 10 seats." });
  }
  const event = store.events.find(e => e.id === eventId);
  if (!event) return res.status(404).json({ message: "This event could not be found." });
  const available = event.totalSeats - event.bookedSeats;
  if (count > available) return res.status(409).json({ message: `Only ${available} seat(s) are currently available. Please choose fewer seats.` });

  event.bookedSeats += count;
  const booking = {
    bookingId: "BK" + crypto.randomBytes(4).toString("hex").toUpperCase(),
    eventId, eventTitle: event.title, eventDate: event.date, venue: event.venue,
    name: name.trim(), email: email.trim().toLowerCase(), seats: count,
    totalAmount: count * event.price, bookedAt: new Date().toISOString()
  };
  store.bookings.unshift(booking);
  saveStore(store);
  res.status(201).json({ message: "Your seats are booked successfully!", booking, availableSeats: event.totalSeats - event.bookedSeats });
});

app.get("/api/bookings", (req, res) => {
  const email = String(req.query.email || "").trim().toLowerCase();
  if (!email) return res.status(400).json({ message: "Please provide the email used for booking." });
  res.json(store.bookings.filter(b => b.email === email));
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`Event Booking System running at http://localhost:${PORT}`));