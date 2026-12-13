// Home page: 3 newest apartments from the MySQL database (AJAX, no page reload)
// GET api/apartments.php?sort=newest&limit=3

async function loadLatest() {
  let list = document.getElementById("latestList");
  try {
    let apartments = await api("GET", "api/apartments.php?sort=newest&limit=3");
    list.innerHTML = "";
    for (let i = 0; i < apartments.length; i++) {
      list.innerHTML += apartmentCard(apartments[i]);   // card from js/common.js
    }
  } catch (error) {
    list.innerHTML = '<div class="alert alert-danger">' + escapeHtml(error.message) + '</div>';
  }
}

loadLatest();
