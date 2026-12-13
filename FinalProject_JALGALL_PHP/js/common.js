// Functions used on several pages (Home, Listings, Apartment detail, Contact, Users)

// 850000 -> "850 000"
function formatPrice(price) {
  return Number(price).toLocaleString("ru-RU");
}

// 0 -> "Studio", 2 -> "2 bed"
function roomsText(rooms) {
  if (rooms === 0) {
    return "Studio";
  }
  return rooms + " bed";
}

// Text from the database is shown as text, not as HTML (protection from XSS)
function escapeHtml(text) {
  let div = document.createElement("div");
  div.textContent = text === null || text === undefined ? "" : String(text);
  return div.innerHTML;
}

// Sends a request to our PHP server and returns the JSON answer.
// If the server answers with an error (400, 404, 409...), we throw an Error with its text.
async function api(method, url, data) {
  let options = { method: method, headers: { "Content-Type": "application/json" } };
  if (data !== undefined) {
    options.body = JSON.stringify(data);   // object -> JSON text
  }
  let response = await fetch(url, options);
  let result = await response.json();      // JSON text -> object
  if (!response.ok) {
    throw new Error(result.error);
  }
  return result;
}

// HTML of one apartment card - the same card as on the Practice 5 pages, but the data comes from MySQL
function apartmentCard(apartment) {
  let badge = apartment.available === 1
    ? '<span class="badge bg-success position-absolute top-0 start-0 m-2">Available now</span>'
    : '<span class="badge bg-secondary position-absolute top-0 start-0 m-2">Rented</span>';

  return `
    <div class="col">
      <div class="card h-100 shadow-sm">
        <div class="position-relative">
          <div class="ratio ratio-4x3">
            <img src="${escapeHtml(apartment.image)}" class="card-img-top object-fit-cover" alt="${escapeHtml(apartment.title)}">
          </div>
          ${badge}
        </div>
        <div class="card-body">
          <h5 class="card-title mb-1">${escapeHtml(apartment.title)}</h5>
          <p class="text-muted mb-2"><i class="bi bi-geo-alt"></i> ${escapeHtml(apartment.neighborhood)}</p>
          <p class="card-text small mb-0">
            <i class="bi bi-door-open"></i> ${roomsText(apartment.rooms)} &nbsp;
            <i class="bi bi-droplet"></i> ${apartment.bathrooms} bath &nbsp;
            <i class="bi bi-arrows-fullscreen"></i> ${apartment.area} m&sup2;
          </p>
        </div>
        <div class="card-footer d-flex justify-content-between align-items-center bg-white">
          <span class="fw-bold fs-5">${formatPrice(apartment.price)} &#8376;<small class="text-muted fw-normal">/mo</small></span>
          <a href="apartment-detail.html?id=${apartment.id}" class="btn btn-sm btn-dark">View</a>
        </div>
      </div>
    </div>
  `;
}
