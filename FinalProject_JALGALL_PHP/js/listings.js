// Listings page (apartments-rent.html): apartments from the MySQL database with filters.
// AJAX: fetch() asks api/apartments.php, the page is not reloaded.

let list = document.getElementById("apartmentList");
let filterForm = document.getElementById("filterForm");
let urlParams = new URLSearchParams(window.location.search);   // filters from the Home search form
let searchText = urlParams.get("search") || "";


// 1. Neighborhood checkboxes are made from the table "neighborhoods"
async function loadNeighborhoods() {
  let neighborhoods = await api("GET", "api/neighborhoods.php");
  let html = "";
  for (let i = 0; i < neighborhoods.length; i++) {
    let n = neighborhoods[i];
    html += `
      <div class="form-check">
        <input class="form-check-input" type="checkbox" id="area${n.id}" name="neighborhoods" value="${n.id}">
        <label class="form-check-label" for="area${n.id}">${escapeHtml(n.name)}</label>
      </div>`;
  }
  document.getElementById("neighborhoodFilters").innerHTML = html;
}

// values of the checked checkboxes with this name -> "0,2,3"
function checkedValues(name) {
  let boxes = document.querySelectorAll("input[name=" + name + "]:checked");
  let values = [];
  for (let i = 0; i < boxes.length; i++) {
    values.push(boxes[i].value);
  }
  return values.join(",");
}


// 2. Load the apartments with the chosen filters
async function loadApartments() {
  let params = new URLSearchParams();
  params.set("minPrice", document.getElementById("minPrice").value);
  params.set("maxPrice", document.getElementById("maxPrice").value);
  params.set("rooms", checkedValues("rooms"));
  params.set("neighborhoods", checkedValues("neighborhoods"));
  if (document.getElementById("laundry").checked) params.set("laundry", 1);
  if (document.getElementById("parking").checked) params.set("parking", 1);
  if (document.getElementById("pets").checked) params.set("pets", 1);
  params.set("search", searchText);

  try {
    // e.g. api/apartments.php?minPrice=&maxPrice=700000&rooms=1&neighborhoods=1,4&pets=1
    let apartments = await api("GET", "api/apartments.php?" + params.toString());

    let word = apartments.length === 1 ? " apartment" : " apartments";
    document.getElementById("resultCount").textContent = apartments.length + word + " found"
      + (searchText ? ' for "' + searchText + '"' : "") + ".";

    if (apartments.length === 0) {
      list.innerHTML = '<div class="alert alert-secondary empty-message">No apartments match the filters. Try to change them.</div>';
      return;
    }
    list.innerHTML = "";
    for (let i = 0; i < apartments.length; i++) {
      list.innerHTML += apartmentCard(apartments[i]);   // card from js/common.js
    }
  } catch (error) {
    list.innerHTML = '<div class="alert alert-danger empty-message">' + escapeHtml(error.message) + '</div>';
  }
}


// "Apply filters"
filterForm.addEventListener("submit", function (event) {
  event.preventDefault();   // do not reload the page
  loadApartments();
});

// "Reset" - clear the form and the search from the Home page
document.getElementById("resetFilters").addEventListener("click", function () {
  filterForm.reset();
  searchText = "";
  loadApartments();
});


// When the page opens: filters from the Home search form -> form -> load
async function start() {
  await loadNeighborhoods();
  if (urlParams.get("maxPrice")) {
    document.getElementById("maxPrice").value = urlParams.get("maxPrice");
  }
  if (urlParams.get("rooms")) {
    document.getElementById("bed" + urlParams.get("rooms")).checked = true;
  }
  loadApartments();
}

start();
