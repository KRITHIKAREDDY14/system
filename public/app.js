const API = "/api";
let allEvents = [];
let activeCategory = "All";
let selectedEvent = null;

const $ = id => document.getElementById(id);
const rupees = amount => amount === 0 ? "Free" : `₹${amount}`;
const dateLabel = value => new Date(value + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

async function loadEvents() {
  const grid = $("eventGrid");
  try {
    const response = await fetch(`${API}/events`);
    if (!response.ok) throw new Error("Could not load events");
    allEvents = await response.json();
    $("eventCount").textContent = String(allEvents.length).padStart(2, "0");
    renderEvents();
  } catch (error) {
    grid.innerHTML = `<div class="empty-state">Unable to load events. Please make sure the Node.js server is running and refresh.</div>`;
  }
}

function renderEvents() {
  const query = $("searchInput").value.trim().toLowerCase();
  const filtered = allEvents.filter(event => {
    const categoryMatch = activeCategory === "All" || event.category === activeCategory;
    const queryMatch = [event.title, event.category, event.venue, event.description].join(" ").toLowerCase().includes(query);
    return categoryMatch && queryMatch;
  });
  $("resultLabel").textContent = `Showing ${filtered.length} of ${allEvents.length} events`;
  $("eventGrid").innerHTML = filtered.length ? filtered.map(event => {
    const soldOut = event.availableSeats <= 0;
    return `<article class="event-card">
      <div class="event-visual ${event.accent}"><span class="category-tag">${event.category.toUpperCase()}</span><span class="event-emoji">${event.emoji}</span></div>
      <div class="event-body"><div class="event-date">${dateLabel(event.date)} · ${event.time}</div>
        <h3>${escapeHTML(event.title)}</h3><p class="event-description">${escapeHTML(event.description)}</p>
        <div class="event-meta"><span>⌖ ${escapeHTML(event.venue)}</span><span>♧ ${event.availableSeats} left</span></div>
        <div class="event-footer"><div class="price">${rupees(event.price)} <small>${event.price ? "/ person" : "entry"}</small></div>
          <button class="book-btn" data-book="${event.id}" ${soldOut ? "disabled" : ""}>${soldOut ? "Sold out" : "Book now →"}</button></div>
        <div class="seats-note ${soldOut ? "sold" : ""}">${soldOut ? "This event is fully booked" : `${event.availableSeats} seats available`}</div>
      </div></article>`;
  }).join("") : `<div class="empty-state">No events found. Try another search or category.</div>`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function openModal(id) {
  $(id).classList.add("open");
  $(id).setAttribute("aria-hidden", "false");
}
function closeModal(id) {
  $(id).classList.remove("open");
  $(id).setAttribute("aria-hidden", "true");
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  setTimeout(() => $("toast").classList.remove("show"), 2800);
}

function showBooking(eventId) {
  selectedEvent = allEvents.find(event => event.id === eventId);
  if (!selectedEvent) return;
  $("eventId").value = eventId;
  $("modalEventName").textContent = `${selectedEvent.title} · ${dateLabel(selectedEvent.date)}`;
  $("seatCount").value = "1";
  $("bookingError").textContent = "";
  updateTotal();
  openModal("bookingModal");
}
function updateTotal() {
  if (!selectedEvent) return;
  $("totalPrice").textContent = rupees(selectedEvent.price * Number($("seatCount").value));
}

$("filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  renderEvents();
});
$("searchInput").addEventListener("input", renderEvents);
$("eventGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-book]");
  if (button) showBooking(button.dataset.book);
});
$("seatCount").addEventListener("change", updateTotal);

$("bookingForm").addEventListener("submit", async event => {
  event.preventDefault();
  const submit = $("submitBooking");
  submit.disabled = true;
  submit.textContent = "Booking...";
  $("bookingError").textContent = "";
  try {
    const response = await fetch(`${API}/bookings`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: $("eventId").value,
        name: $("studentName").value,
        email: $("studentEmail").value,
        seats: Number($("seatCount").value)
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Booking failed.");
    closeModal("bookingModal");
    $("bookingForm").reset();
    toast(`Booking confirmed! Your ID: ${result.booking.bookingId}`);
    await loadEvents();
  } catch (error) {
    $("bookingError").textContent = error.message;
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Confirm booking <span>→</span>';
  }
});

$("openHistory").addEventListener("click", () => {
  $("historyResults").innerHTML = "";
  $("historyEmail").value = "";
  openModal("historyModal");
});
$("historyForm").addEventListener("submit", async event => {
  event.preventDefault();
  const email = $("historyEmail").value.trim();
  const results = $("historyResults");
  results.innerHTML = `<p class="no-bookings">Looking up your bookings...</p>`;
  try {
    const response = await fetch(`${API}/bookings?email=${encodeURIComponent(email)}`);
    const bookings = await response.json();
    if (!response.ok) throw new Error(bookings.message || "Could not find bookings.");
    results.innerHTML = bookings.length ? bookings.map(booking => `
      <article class="booking-result"><h3>${escapeHTML(booking.eventTitle)}</h3>
        <p>📅 ${dateLabel(booking.eventDate)} · ${escapeHTML(booking.venue)}</p>
        <p>Booked by ${escapeHTML(booking.name)} · ${booking.seats} seat(s)</p>
        <p>Total: <b>${rupees(booking.totalAmount)}</b></p>
        <span class="booking-id">${escapeHTML(booking.bookingId)}</span>
      </article>`).join("") : `<p class="no-bookings">No bookings found for this email address.</p>`;
  } catch (error) {
    results.innerHTML = `<p class="no-bookings">${escapeHTML(error.message)}</p>`;
  }
});

document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.close)));
document.querySelectorAll(".modal-backdrop").forEach(backdrop => backdrop.addEventListener("click", event => {
  if (event.target === backdrop) closeModal(backdrop.id);
}));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") document.querySelectorAll(".modal-backdrop.open").forEach(modal => closeModal(modal.id));
});

loadEvents();