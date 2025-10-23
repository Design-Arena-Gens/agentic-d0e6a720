const reviewData = [
  {
    id: "r1",
    stars: 5,
    source: "Google",
    guest: "Priya S.",
    date: "Sep 28, 2025",
    location: "Mumbai, India",
    text:
      "Absolutely loved my stay! The staff was warm and helpful, rooms were spotless, and the breakfast spread was amazing.",
  },
  {
    id: "r2",
    stars: 2,
    source: "Booking.com",
    guest: "Rajesh K.",
    date: "Sep 25, 2025",
    location: "Delhi, India",
    text:
      "Disappointed with cleanliness. Found stains on the bedsheet and the bathroom was not properly cleaned. Reception was slow.",
  },
  {
    id: "r3",
    stars: 4,
    source: "TripAdvisor",
    guest: "Ananya M.",
    date: "Sep 20, 2025",
    location: "Bengaluru, India",
    text:
      "Great location and courteous staff. Wi-Fi could be faster but overall value for money.",
  },
  {
    id: "r4",
    stars: 3,
    source: "MakeMyTrip",
    guest: "Vikram T.",
    date: "Sep 18, 2025",
    location: "Jaipur, India",
    text:
      "Average experience. Food was okay, room was fine but a bit noisy at night. Check-in was smooth.",
  },
  {
    id: "r5",
    stars: 1,
    source: "Google",
    guest: "Meera D.",
    date: "Sep 10, 2025",
    location: "Kolkata, India",
    text:
      "Very poor service. AC wasn't working, had to call multiple times. The staff seemed uninterested. Would not recommend.",
  },
];

const elements = {
  list: document.getElementById("reviewsList"),
  cardTemplate: document.getElementById("reviewCardTemplate"),
  chips: Array.from(document.querySelectorAll(".chip")),
  search: document.getElementById("searchInput"),
  placeholder: document.getElementById("placeholder"),
  details: document.getElementById("detailsPanel"),
  // detail fields
  detailSource: document.getElementById("detailSource"),
  detailDate: document.getElementById("detailDate"),
  detailStars: document.getElementById("detailStars"),
  detailAvatar: document.getElementById("detailAvatar"),
  detailGuest: document.getElementById("detailGuest"),
  detailLocation: document.getElementById("detailLocation"),
  detailText: document.getElementById("detailText"),
  detailSentiment: document.getElementById("detailSentiment"),
  detailTopics: document.getElementById("detailTopics"),
  aiSuggestion: document.getElementById("aiSuggestion"),
  replyTextarea: document.getElementById("replyTextarea"),
  approveBtn: document.getElementById("approveBtn"),
  copyBtn: document.getElementById("copyBtn"),
  postStatus: document.getElementById("postStatus"),
  // metrics
  metricPositive: document.getElementById("metric-positive"),
  metricNeutral: document.getElementById("metric-neutral"),
  metricNegative: document.getElementById("metric-negative"),
  barPositive: document.getElementById("bar-positive"),
  barNeutral: document.getElementById("bar-neutral"),
  barNegative: document.getElementById("bar-negative"),
};

let state = {
  selectedId: null,
  filter: "all",
  query: "",
  postedIds: new Set(),
};

function computeSentiment(stars, text) {
  if (stars >= 4) return { label: "Positive", key: "positive", color: "#10b981" };
  if (stars <= 2) return { label: "Negative", key: "negative", color: "#ef4444" };
  const negWords = ["dirty", "stain", "smell", "slow", "noisy", "poor", "bad"];
  const hasNeg = negWords.some((w) => text.toLowerCase().includes(w));
  if (hasNeg) return { label: "Negative", key: "negative", color: "#ef4444" };
  return { label: "Neutral", key: "neutral", color: "#6366f1" };
}

function extractTopics(text) {
  const topics = [];
  const lc = text.toLowerCase();
  if (/(clean|cleanliness|spotless|dirty|stain)/.test(lc)) topics.push("Cleanliness");
  if (/(staff|reception|service)/.test(lc)) topics.push("Staff");
  if (/(food|breakfast|restaurant)/.test(lc)) topics.push("Food");
  if (/(wifi|wi-fi|internet)/.test(lc)) topics.push("Wi‑Fi");
  if (/(ac|air\s?conditioning)/.test(lc)) topics.push("AC");
  if (/(noise|noisy)/.test(lc)) topics.push("Noise");
  if (/(check\-?in|check\-?out)/.test(lc)) topics.push("Check‑in");
  if (topics.length === 0) topics.push("General");
  return topics;
}

function generateStars(stars) {
  const full = "★".repeat(Math.floor(stars));
  const empty = "☆".repeat(5 - Math.floor(stars));
  return `${full}${empty}`;
}

function sourceColors(source) {
  switch (source) {
    case "Google":
      return { bg: "#e8f1ff", fg: "#1a73e8", text: "G" };
    case "Booking.com":
      return { bg: "#e6ecff", fg: "#003580", text: "B" };
    case "MakeMyTrip":
      return { bg: "#ffebee", fg: "#e71d36", text: "M" };
    case "TripAdvisor":
      return { bg: "#e6f4f1", fg: "#34e0a1", text: "T" };
    default:
      return { bg: "#eef2f7", fg: "#475467", text: "R" };
  }
}

function makeSuggestion(review) {
  const topics = extractTopics(review.text);
  const sentiment = computeSentiment(review.stars, review.text);
  const hotelName = "our hotel";

  if (sentiment.key === "positive") {
    return `Hi ${review.guest.split(" ")[0]}, thank you for the wonderful ${review.stars}★ review! Delighted that you enjoyed ${topics.join(", ")}. We’ve shared your feedback with the team. We look forward to welcoming you back to ${hotelName} soon.`;
  }
  if (sentiment.key === "negative") {
    return `Dear ${review.guest.split(" ")[0]}, we’re truly sorry for the inconvenience you faced regarding ${topics.join(", ")}. This isn’t the experience we aim to deliver. We’ve escalated this to our duty manager for immediate action. If you’re open to it, please DM your booking details so we can make it right.`;
  }
  return `Hi ${review.guest.split(" ")[0]}, thanks for sharing your experience. We’re glad parts of your stay went well and we’ve noted your feedback on ${topics.join(", ")}. We’re working on improvements and hope to host you again.`;
}

function renderMetrics(data) {
  const counts = { positive: 0, neutral: 0, negative: 0 };
  data.forEach((r) => {
    const s = computeSentiment(r.stars, r.text).key;
    counts[s] += 1;
  });
  elements.metricPositive.textContent = counts.positive;
  elements.metricNeutral.textContent = counts.neutral;
  elements.metricNegative.textContent = counts.negative;
  const total = Math.max(1, data.length);
  elements.barPositive.style.width = `${(counts.positive / total) * 100}%`;
  elements.barNeutral.style.width = `${(counts.neutral / total) * 100}%`;
  elements.barNegative.style.width = `${(counts.negative / total) * 100}%`;
}

function renderList() {
  elements.list.innerHTML = "";
  const filtered = reviewData.filter((r) => {
    const s = computeSentiment(r.stars, r.text).key;
    const byFilter = state.filter === "all" ? true : s === state.filter;
    const q = state.query.trim().toLowerCase();
    const byQuery = !q ||
      r.guest.toLowerCase().includes(q) ||
      r.source.toLowerCase().includes(q) ||
      r.text.toLowerCase().includes(q);
    return byFilter && byQuery;
  });

  filtered.forEach((r) => {
    const node = elements.cardTemplate.content.firstElementChild.cloneNode(true);
    const sentiment = computeSentiment(r.stars, r.text);
    const sc = sourceColors(r.source);

    node.querySelector(".guest").textContent = r.guest;
    node.querySelector(".stars").textContent = generateStars(r.stars);
    node.querySelector(".snippet").textContent = r.text;
    node.querySelector(".source").textContent = r.source;
    node.querySelector(".date").textContent = r.date;

    const icon = node.querySelector(".source-icon");
    icon.style.background = sc.bg;
    icon.style.color = sc.fg;
    icon.textContent = sc.text;

    node.querySelector(".sentiment-dot").style.background = sentiment.color;

    if (state.selectedId === r.id) node.classList.add("is-selected");

    node.addEventListener("click", () => selectReview(r.id));

    elements.list.appendChild(node);
  });
}

function selectReview(id) {
  state.selectedId = id;
  const review = reviewData.find((r) => r.id === id);
  if (!review) return;

  elements.placeholder.classList.add("hidden");
  elements.details.classList.remove("hidden");

  elements.detailSource.textContent = review.source;
  elements.detailDate.textContent = review.date;
  elements.detailStars.textContent = generateStars(review.stars);
  elements.detailGuest.textContent = review.guest;
  elements.detailLocation.textContent = review.location;
  elements.detailText.textContent = review.text;

  const sentiment = computeSentiment(review.stars, review.text);
  const topics = extractTopics(review.text);

  elements.detailSentiment.className = `sentiment-pill ${sentiment.key}`;
  elements.detailSentiment.querySelector(".dot").style.background = sentiment.color;
  elements.detailSentiment.querySelector(".label").textContent = sentiment.label;

  elements.detailTopics.innerHTML = "";
  topics.forEach((t) => {
    const chip = document.createElement("span");
    chip.className = "topic-chip";
    chip.textContent = t;
    elements.detailTopics.appendChild(chip);
  });

  const suggestion = makeSuggestion(review);
  elements.aiSuggestion.textContent = suggestion;
  elements.replyTextarea.value = suggestion;
  elements.postStatus.textContent = state.postedIds.has(id) ? "Reply posted" : "";

  renderList();
}

function wireInteractions() {
  elements.chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      elements.chips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      state.filter = chip.dataset.filter;
      renderList();
    });
  });
  elements.search.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderList();
  });
  elements.approveBtn.addEventListener("click", () => {
    if (!state.selectedId) return;
    state.postedIds.add(state.selectedId);
    elements.postStatus.textContent = "Reply posted";
    elements.postStatus.style.color = "#10b981";
  });
  elements.copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(elements.replyTextarea.value);
      elements.postStatus.textContent = "Copied to clipboard";
      elements.postStatus.style.color = "#184b7d";
    } catch {
      elements.postStatus.textContent = "Copy failed";
      elements.postStatus.style.color = "#ef4444";
    }
  });
}

function init() {
  renderMetrics(reviewData);
  renderList();
  wireInteractions();
}

init();
