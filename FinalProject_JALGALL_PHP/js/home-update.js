// TASK 3: обновить содержимое страницы Home по кнопке
// Функция вызывается в onclick кнопки "Show special offers"

let mainBlock = document.getElementById("homeContent");
let originalContent = mainBlock.innerHTML;   // запоминаем старое содержимое

function updatePage() {
  // innerHTML полностью заменяет всё, что внутри тега <main>
  mainBlock.innerHTML = `
    <header class="bg-white border-bottom py-4">
      <div class="container">
        <h1><i class="bi bi-stars text-warning"></i> Special offers this week</h1>
        <p class="lead text-muted">Three apartments with 10% off the first month.</p>
        <button class="btn btn-outline-dark" onclick="restorePage()">
          <i class="bi bi-arrow-left"></i> Back to home page
        </button>
      </div>
    </header>

    <section class="container py-5">
      <div class="row row-cols-1 row-cols-md-3 g-4">
        <div class="col">
          <div class="card h-100 shadow-sm">
            <img src="img/listing-4.jpg" class="card-img-top" alt="Tastak Flat 3C">
            <div class="card-body">
              <h5 class="card-title">Tastak Flat 3C</h5>
              <p class="text-muted"><i class="bi bi-geo-alt"></i> Tastak</p>
              <p class="fw-bold fs-5 mb-0">585 000 &#8376; <small class="text-muted text-decoration-line-through">650 000</small></p>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="card h-100 shadow-sm">
            <img src="img/listing-5.jpg" class="card-img-top" alt="Samal Court 2A">
            <div class="card-body">
              <h5 class="card-title">Samal Court 2A</h5>
              <p class="text-muted"><i class="bi bi-geo-alt"></i> Samal</p>
              <p class="fw-bold fs-5 mb-0">810 000 &#8376; <small class="text-muted text-decoration-line-through">900 000</small></p>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="card h-100 shadow-sm">
            <img src="img/listing-6.jpg" class="card-img-top" alt="Baiterek Loft 5">
            <div class="card-body">
              <h5 class="card-title">Baiterek Loft 5</h5>
              <p class="text-muted"><i class="bi bi-geo-alt"></i> Koktem</p>
              <p class="fw-bold fs-5 mb-0">540 000 &#8376; <small class="text-muted text-decoration-line-through">600 000</small></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

// Кнопка "Back to home page" — вернуть старое содержимое
function restorePage() {
  mainBlock.innerHTML = originalContent;
  loadLatest();   // квартиры из базы загружаются заново (js/home.js)
}
