// Keeps the "are we open?" messages up to date by itself, using site-data.js.
// Before the reopening date: "temporarily closed" (with a countdown once the date is set).
// From the reopening date: "Estamos de volta!" and "Aberto agora / Fechado agora" from the hours.
// It uses the visitor's own clock, which is fine for people in Portugal.

const dayNames = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// Translations (traducoes/) are only loaded on some pages. When they are, the messages follow
// the chosen language; otherwise they stay in Portuguese, exactly as before.
const statusLanguage = typeof currentLanguage === "string" ? currentLanguage : "pt";

// The text for a key, with each {name} replaced by its value, e.g. {time} → "22h30".
function statusText(key, portugueseText, values = {}) {
  const text = typeof translateText === "function" ? translateText(key) : portugueseText;
  return Object.keys(values).reduce((result, name) => result.replace(`{${name}}`, values[name]), text);
}

// "11:30" → 690 (minutes since midnight), to compare times easily.
function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

// "11:30" → "11h30", the usual way to write times in Portugal (and France).
// English, Spanish and Italian keep "11:30".
function formatTime(time) {
  if (statusLanguage === "pt" || statusLanguage === "fr") return time.replace(":", "h");
  return time;
}

function getReopeningDate() {
  return new Date(REOPENING_DATE + "T00:00:00");
}

function hasReopened(now) {
  return REOPENING_DATE !== null && now >= getReopeningDate();
}

// "hoje", "amanhã" or the day's name (in the page's language).
function describeDay(daysAhead, dayNumber, now) {
  if (daysAhead === 0) return statusText("today", "hoje");
  if (daysAhead === 1) return statusText("tomorrow", "amanhã");
  if (statusLanguage === "pt") return dayNames[dayNumber];
  // Other languages: let the browser name the day ("Wednesday", "mercredi"...).
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead);
  return day.toLocaleDateString(statusLanguage, { weekday: "long" });
}

// Works out if Lugano is open right now and builds the message for it.
function getOpenStatus(now) {
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  const today = openingHours[now.getDay()];
  if (today && minutesNow >= toMinutes(today.open) && minutesNow < toMinutes(today.close)) {
    const time = formatTime(today.close);
    return { isOpen: true, text: statusText("openNowUntil", `Aberto agora · até às ${time}`, { time }) };
  }

  // Closed: look for the next opening, later today or in the next 7 days.
  for (let daysAhead = 0; daysAhead <= 7; daysAhead++) {
    const dayNumber = (now.getDay() + daysAhead) % 7;
    const hours = openingHours[dayNumber];
    if (!hours) continue;
    if (daysAhead === 0 && minutesNow >= toMinutes(hours.open)) continue; // today's opening already passed
    const day = describeDay(daysAhead, dayNumber, now);
    const time = formatTime(hours.open);
    return { isOpen: false, text: statusText("closedNowOpens", `Fechado agora · abre ${day} às ${time}`, { day, time }) };
  }
  return { isOpen: false, text: statusText("closedNow", "Fechado agora") };
}

// Shows or hides an element by id. Pages don't all have every message, so a missing one is skipped.
function setHiddenById(id, isHidden) {
  const element = document.getElementById(id);
  if (element) element.hidden = isHidden;
}

// Shows the countdown to the reopening day (only when a date is set).
function showCountdown(now, pill) {
  const daysLeft = Math.ceil((getReopeningDate() - now) / (24 * 60 * 60 * 1000));
  const locale = statusLanguage === "pt" ? "pt-PT" : statusLanguage;
  const date = getReopeningDate().toLocaleDateString(locale, { day: "numeric", month: "long" });
  if (pill) pill.textContent = statusText("closedReopensOn", `Temporariamente encerrado · reabrimos a ${date}`, { date });

  const countdown = document.getElementById("countdown");
  if (!countdown) return;
  if (daysLeft === 1) {
    countdown.textContent = statusText("reopenTomorrow", "Reabrimos amanhã!");
  } else {
    countdown.textContent = statusText("daysToReopen", `Faltam ${daysLeft} dias para reabrirmos.`, { days: daysLeft });
  }
  countdown.hidden = false;
}

function updateStatus() {
  const now = new Date();
  const pill = document.getElementById("status-pill");

  if (!hasReopened(now)) {
    if (REOPENING_DATE !== null) showCountdown(now, pill);
    return; // otherwise keep the "closed, back in January" texts already in the HTML
  }

  // Reopened: swap the notice, hide the "when do you reopen?" question, show open/closed.
  setHiddenById("notice-closed", true);
  setHiddenById("notice-open", false);
  setHiddenById("faq-reopening", true);

  const status = getOpenStatus(now);
  [pill, document.getElementById("open-status")].forEach((element) => {
    if (!element) return;
    element.textContent = status.text;
    element.hidden = false;
    element.classList.toggle("is-open", status.isOpen);
  });
}

updateStatus();
setInterval(updateStatus, 60 * 1000); // check again every minute
