// Settings for the whole site. To change dates, hours, photos or reviews, only edit this file.

// Reopening day, written as "YYYY-MM-DD" (e.g. "2027-01-15").
// Leave it as null while the date isn't decided. When it's set:
//   - before that day the site counts down the days,
//   - from that day on it says "Estamos de volta!" and shows "Aberto agora / Fechado agora".
const REOPENING_DATE = null;

// Opening hours for each day. 0 = Sunday, 1 = Monday ... 6 = Saturday. null = closed that day.
const openingHours = {
  0: { open: "11:30", close: "22:30" },
  1: null,
  2: null,
  3: { open: "11:30", close: "22:30" },
  4: { open: "11:30", close: "22:30" },
  5: { open: "11:30", close: "22:30" },
  6: { open: "11:30", close: "22:30" },
};

// Photos in the gallery. Add new ones to the images folder, then add a line here.
const galleryPhotos = [
  { src: "images/pizza-lugano.jpg", caption: "Pizza Lugano (nº 7)" },
  { src: "images/pizza-quattro-stagione.jpg", caption: "Pizza Quattro Stagione (nº 4)" },
];

// Customer reviews, copied word for word from TripAdvisor or Facebook. While this list is empty,
// the page just invites people to read and leave reviews there. Example of one review:
// { text: "As melhores pizzas de Chaves!", author: "Maria S.", source: "TripAdvisor", date: "março de 2024" },
const reviewList = [];
