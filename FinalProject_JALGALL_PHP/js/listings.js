let list = document.getElementById("apartmentList");
let filterForm = document.getElementById("filterForm");
let urlParams = new URLSearchParams(window.location.search);   // filters from the Home search form
let searchText = urlParams.get("search") || "";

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

function checkedValues(name) {
  let boxes = document.querySelectorAll("input[name=" + name + "]:checked");
  let values = [];
  for (let i = 0; i < boxes.length; i++) {
    values.push(boxes[i].value);
  }
  return values.join(",");
}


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


filterForm.addEventListener("submit", function (event) {
  event.preventDefault();   // do not reload the page
  loadApartments();
});

document.getElementById("resetFilters").addEventListener("click", function () {
  filterForm.reset();
  searchText = "";
  loadApartments();
});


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
