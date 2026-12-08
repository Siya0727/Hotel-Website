/* Hotel Imperial, Alwar
   What this file does:
     1. Header: turns solid on scroll, and opens the menu on phones
     2. Dates: keeps check-out after check-in and works out the total
     3. Enquiry form: checks the fields, writes the message, opens WhatsApp
   Without JavaScript the pages, phone links and prices all still work. */

const HOTEL_WHATSAPP = "919828128036"; // country code first, no + or spaces
const HOTEL_SMS = "+919828128036";

/* 1. Header ---------------------------------------------------------------- */

const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");

function updateHeader() {
  header.classList.toggle("is-solid", window.scrollY > 40);
}

function setMenu(open) {
  header.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

/* 2. Dates and total ------------------------------------------------------- */

// "2026-12-12" -> a Date at midnight here. new Date("2026-12-12") would use UTC.
function toDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// A Date -> "2026-12-12", the format that <input type="date"> uses
function toValue(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function today() {
  return addDays(new Date(), 0);
}

function countNights(form) {
  const { checkin, checkout } = form.elements;
  if (!checkin.value || !checkout.value) return 0;
  return Math.round((toDate(checkout.value) - toDate(checkin.value)) / 86400000);
}

function rupees(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

function nightsText(nights) {
  return nights === 1 ? "1 night" : `${nights} nights`;
}

// "Single, AC, ₹1,000 a night" -> "Single, AC"
function roomName(form) {
  return form.elements.room.selectedOptions[0].textContent.split(", ₹")[0];
}

function showTotal(form) {
  const rate = Number(form.elements.room.selectedOptions[0].dataset.rate);
  const nights = countNights(form);
  const short = form.querySelector("[data-total]");
  const long = form.querySelector("[data-total-long]");

  if (short) {
    short.textContent = nights > 0 ? `${nightsText(nights)}, ${rupees(rate * nights)}` : "";
  }
  if (long) {
    long.hidden = nights < 1;
    long.innerHTML = `<strong>${rupees(rate * nights)}</strong> for ${nightsText(nights)} at ${rupees(rate)} a night. The front desk will confirm the final amount.`;
  }
}

function setUpStay(form) {
  const { checkin, checkout, room } = form.elements;
  const asked = new URLSearchParams(window.location.search);

  // Start from what the home page sent (?room=double-ac&checkin=...), or from tonight
  const rooms = [...room.options].map((option) => option.value);
  if (rooms.includes(asked.get("room"))) room.value = asked.get("room");

  checkin.min = toValue(today());
  checkin.value = asked.get("checkin") || "";
  if (!checkin.value || checkin.value < checkin.min) checkin.value = checkin.min;
  checkout.value = asked.get("checkout") || "";
  keepOrder();

  // Check-out must be at least one day after check-in
  function keepOrder() {
    if (checkin.value) {
      checkout.min = toValue(addDays(toDate(checkin.value), 1));
      if (!checkout.value || checkout.value < checkout.min) checkout.value = checkout.min;
    }
    showTotal(form);
  }

  checkin.addEventListener("change", keepOrder);
  checkout.addEventListener("change", () => showTotal(form));
  room.addEventListener("change", () => showTotal(form));
}

document.querySelectorAll("[data-stay]").forEach(setUpStay);

/* 3. Enquiry form (contact page) ------------------------------------------- */

const enquiry = document.querySelector("[data-enquiry]");

if (enquiry) {
  const fields = enquiry.elements;
  const sent = document.querySelector("[data-sent]");

  // A double room usually means two guests, so fill that in to start with
  if (fields.room.value.startsWith("double")) fields.guests.value = "2";

  // Each check returns an error message, or "" when the field is fine
  const checks = {
    name: () => (fields.name.value.trim() ? "" : "Enter your name."),

    phone: () => {
      const digits = fields.phone.value.replace(/[\s()-]/g, "");
      const indian = /^(\+?91|0)?[6-9]\d{9}$/;
      const abroad = /^\+(?!91)\d{8,15}$/;
      return indian.test(digits) || abroad.test(digits)
        ? ""
        : "Enter a 10-digit mobile number. From outside India, start with + and the country code.";
    },

    checkin: () => {
      if (!fields.checkin.value) return "Choose a check-in date.";
      return fields.checkin.value < toValue(today()) ? "Choose today or a later date." : "";
    },

    checkout: () => {
      if (!fields.checkout.value) return "Choose a check-out date.";
      return countNights(enquiry) < 1 ? "Choose a date after check-in." : "";
    },

    guests: () =>
      fields.room.value.startsWith("single") && fields.guests.value !== "1"
        ? "A single room is for one guest. Choose a double room, or set guests to 1."
        : "",
  };

  function check(name) {
    const message = checks[name]();
    const error = document.getElementById(`${name}-error`);
    error.textContent = message;
    error.hidden = !message;
    fields[name].setAttribute("aria-invalid", String(Boolean(message)));
    if (message) fields[name].setAttribute("aria-describedby", error.id);
    else fields[name].removeAttribute("aria-describedby");
    return !message;
  }

  // "2026-12-12" -> "Sat 12 Dec 2026"
  function longDate(value) {
    const parts = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
    return toDate(value).toLocaleDateString("en-IN", parts).replaceAll(",", "");
  }

  function writeMessage() {
    const lines = [
      "Hello, is this room free at Hotel Imperial?",
      `Room: ${roomName(enquiry)}`,
      `Check-in: ${longDate(fields.checkin.value)}`,
      `Check-out: ${longDate(fields.checkout.value)} (${nightsText(countNights(enquiry))})`,
      `Guests: ${fields.guests.value}`,
      `Name: ${fields.name.value.trim()}`,
      `Phone: ${fields.phone.value.trim()}`,
    ];
    const extra = fields.message.value.trim();
    if (extra) lines.push(`Message: ${extra}`);
    return lines.join("\n");
  }

  // Once a field has shown an error, check it again as the guest fixes it
  Object.keys(checks).forEach((name) => {
    fields[name].addEventListener("input", () => {
      if (fields[name].getAttribute("aria-invalid") === "true") check(name);
    });
  });
  fields.room.addEventListener("change", () => {
    if (fields.guests.getAttribute("aria-invalid") === "true") check("guests");
  });

  enquiry.noValidate = true; // use the messages above instead of the browser's own
  enquiry.addEventListener("submit", (event) => {
    event.preventDefault();

    const wrong = Object.keys(checks).filter((name) => !check(name));
    if (wrong.length) {
      sent.hidden = true;
      fields[wrong[0]].focus();
      return;
    }

    const message = writeMessage();
    const whatsapp = `https://wa.me/${HOTEL_WHATSAPP}?text=${encodeURIComponent(message)}`;

    sent.querySelector("[data-sent-text]").textContent = message;
    sent.querySelector("[data-whatsapp]").href = whatsapp;
    sent.querySelector("[data-sms]").href = `sms:${HOTEL_SMS}?body=${encodeURIComponent(message)}`;
    sent.querySelector("[data-copy]").textContent = "Copy message";
    sent.hidden = false;
    sent.focus();

    window.open(whatsapp, "_blank", "noopener");
  });

  sent.querySelector("[data-copy]").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(sent.querySelector("[data-sent-text]").textContent);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Could not copy. Select the text above.";
    }
  });
}
