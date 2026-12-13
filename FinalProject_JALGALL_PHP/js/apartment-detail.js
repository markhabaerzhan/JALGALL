// Apartment detail page: apartment-detail.html?id=3
// 1) the apartment comes from MySQL: GET api/apartments.php?id=3
// 2) public API ExchangeRate-API: the rent in $, € and ₽
// 3) "Request a tour" form -> POST api/bookings.php (only registered users)

let apartmentId = new URLSearchParams(window.location.search).get("id") || 1;   // no id -> the first apartment

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

async function loadApartment() {
  let a;
  try {
    a = await api("GET", "api/apartments.php?id=" + apartmentId);
  } catch (error) {
    document.getElementById("notFound").classList.remove("d-none");
    return;
  }

  document.title = a.title + " | JALGALL";
  setText("crumbTitle", a.title);
  setText("title", a.title);
  setText("address", a.address + ", " + a.neighborhood);
  document.getElementById("mainPhoto").src = a.image;

  let badge = document.getElementById("statusBadge");
  if (a.available === 1) {
    badge.className = "badge bg-success";
    badge.textContent = "Available now";
  } else {
    badge.className = "badge bg-secondary";
    badge.textContent = "Rented";
    document.getElementById("tourBtn").disabled = true;   // a rented apartment cannot be booked
    document.getElementById("tourBtn").textContent = "Already rented";
  }

  // the 4 small cards
  setText("rooms", a.rooms === 0 ? "Studio" : a.rooms);
  setText("roomsLabel", a.rooms === 0 ? "Type" : "Bedrooms");
  setText("bathrooms", a.bathrooms);
  setText("area", a.area);
  setText("floor", a.floor);

  // description: every line of the text = one paragraph
  let paragraphs = (a.description || "").split("\n");
  let html = "";
  for (let i = 0; i < paragraphs.length; i++) {
    html += "<p>" + escapeHtml(paragraphs[i]) + "</p>";
  }
  document.getElementById("description").innerHTML = html;

  // amenities: one amenity per line
  let amenities = (a.amenities || "").split("\n");
  html = "";
  for (let i = 0; i < amenities.length; i++) {
    if (amenities[i].trim() !== "") {
      html += '<li class="col"><i class="bi bi-check-circle text-success"></i> ' + escapeHtml(amenities[i]) + '</li>';
    }
  }
  document.getElementById("amenities").innerHTML = html;

  // prices
  let price = formatPrice(a.price);
  setText("rentCell", price + " ₸");
  setText("depositCell", price + " ₸");
  setText("petsCell", a.pets === 1 ? "Allowed" : "Not allowed");
  setText("price", price);
  setText("deposit", price);

  // leasing agent: "Dana Whitfield" -> "DW"
  let agent = a.agent || "JALGALL Team";
  let parts = agent.split(" ");
  let initials = "";
  for (let i = 0; i < parts.length; i++) {
    initials += parts[i].charAt(0);
  }
  setText("agentInitials", initials.toUpperCase().slice(0, 2));
  setText("agentName", agent);
  setText("agentArea", "Leasing agent, " + a.neighborhood);

  document.getElementById("inquiryLink").href = "contact.html?apartment=" + a.id;
  document.getElementById("apartmentContent").classList.remove("d-none");

  loadCurrency(a.price);
}

// Public API: exchange rates for the tenge (KZT)
async function loadCurrency(priceKzt) {
  let box = document.getElementById("currency");
  try {
    let response = await fetch("https://open.er-api.com/v6/latest/KZT");
    let data = await response.json();
    let usd = Math.round(priceKzt * data.rates.USD);
    let eur = Math.round(priceKzt * data.rates.EUR);
    let rub = Math.round(priceKzt * data.rates.RUB);
    box.textContent = "≈ $" + formatPrice(usd) + "  ·  €" + formatPrice(eur) + "  ·  " + formatPrice(rub) + " ₽ per month";
  } catch (error) {
    box.textContent = "Exchange rates are not available right now.";
  }
}


// "Request a tour" form
document.getElementById("tourForm").addEventListener("submit", async function (event) {
  event.preventDefault();
  let message = document.getElementById("tourMessage");

  let data = {
    apartmentId: Number(apartmentId),
    email: document.getElementById("tourEmail").value.trim(),
    phone: document.getElementById("tourPhone").value.trim(),
    tourDate: document.getElementById("tourDate").value,
    comment: document.getElementById("tourComment").value.trim()
  };

  // quick check in the browser; the server checks everything again
  if (data.email === "" || data.phone === "" || data.tourDate === "") {
    message.className = "alert alert-warning mb-0";
    message.textContent = "Please fill in email, phone and date.";
    return;
  }

  try {
    let result = await api("POST", "api/bookings.php", data);
    message.className = "alert alert-success mb-0";
    message.textContent = result.message;
    document.getElementById("tourForm").reset();
  } catch (error) {
    message.className = "alert alert-danger mb-0";
    message.textContent = error.message;   // e.g. "No user with this email. Please register first."
  }
});

loadApartment();
