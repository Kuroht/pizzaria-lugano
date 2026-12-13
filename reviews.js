// Customer reviews (from site-data.js). While there are none, only the
// "read and leave reviews" links show.

const reviewListElement = document.getElementById("review-list");

// Builds one review card. Uses textContent (not innerHTML) because the words come
// from other websites, so they can never be treated as page code.
function createReviewCard(review) {
  const card = document.createElement("figure");
  card.className = "review-card";

  const quote = document.createElement("blockquote");
  quote.textContent = "“" + review.text + "”";

  const caption = document.createElement("figcaption");
  caption.textContent = `${review.author} · ${review.source}, ${review.date}`;

  card.append(quote, caption);
  return card;
}

reviewList.forEach((review) => reviewListElement.appendChild(createReviewCard(review)));
reviewListElement.hidden = reviewList.length === 0;
