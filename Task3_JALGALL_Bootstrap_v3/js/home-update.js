let mainBlock = document.getElementById("homeContent");
let originalContent = mainBlock.innerHTML;   // запоминаем исходный HTML, чтобы вернуть его
let originalTitle = document.title;

function updatePage() {
    mainBlock.innerHTML = `
    <header class="bg-white border-bottom py-4">
      <div class="container">
        <nav aria-label="breadcrumb"><ol class="breadcrumb mb-0">
          <li class="breadcrumb-item"><a href="index.html">Home</a></li>
          <li class="breadcrumb-item active" aria-current="page">Special offers</li>
        </ol></nav>
        <h1 class="mt-2"><i class="bi bi-stars text-warning"></i> Special offers this week</h1>
        <p class="lead text-muted mb-3">Three verified apartments with 10% off the first month. Offers end on Sunday.</p>
        <button type="button" class="btn btn-outline-dark" onclick="restorePage()">
          <i class="bi bi-arrow-left"></i> Back to home page
        </button>
      </div>
    </header>

    <section class="container py-5">
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        <div class="col">
          <div class="card h-100 shadow-sm">
            <div class="position-relative">
              <div class="ratio ratio-4x3">
                <img src="img/listing-4.jpg" class="card-img-top object-fit-cover" alt="Tastak Flat 3C">
              </div>
              <span class="badge bg-warning text-dark position-absolute top-0 start-0 m-2">-10%</span>
            </div>
            <div class="card-body">
              <h5 class="card-title mb-1">Tastak Flat 3C</h5>
              <p class="text-muted mb-0"><i class="bi bi-geo-alt"></i> Tastak</p>
            </div>
            <div class="card-footer d-flex justify-content-between align-items-center bg-white">
              <span class="fw-bold fs-5">585 000 &#8376; <small class="text-muted fw-normal text-decoration-line-through">650 000</small></span>
              <a href="apartment-detail.html" class="btn btn-sm btn-dark">View</a>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="card h-100 shadow-sm">
            <div class="position-relative">
              <div class="ratio ratio-4x3">
                <img src="img/listing-5.jpg" class="card-img-top object-fit-cover" alt="Samal Court 2A">
              </div>
              <span class="badge bg-warning text-dark position-absolute top-0 start-0 m-2">-10%</span>
            </div>
            <div class="card-body">
              <h5 class="card-title mb-1">Samal Court 2A</h5>
              <p class="text-muted mb-0"><i class="bi bi-geo-alt"></i> Samal</p>
            </div>
            <div class="card-footer d-flex justify-content-between align-items-center bg-white">
              <span class="fw-bold fs-5">810 000 &#8376; <small class="text-muted fw-normal text-decoration-line-through">900 000</small></span>
              <a href="apartment-detail.html" class="btn btn-sm btn-dark">View</a>
            </div>
          </div>
        </div>
        <div class="col">
          <div class="card h-100 shadow-sm">
            <div class="position-relative">
              <div class="ratio ratio-4x3">
                <img src="img/listing-6.jpg" class="card-img-top object-fit-cover" alt="Baiterek Loft 5">
              </div>
              <span class="badge bg-warning text-dark position-absolute top-0 start-0 m-2">-10%</span>
            </div>
            <div class="card-body">
              <h5 class="card-title mb-1">Baiterek Loft 5</h5>
              <p class="text-muted mb-0"><i class="bi bi-geo-alt"></i> Koktem</p>
            </div>
            <div class="card-footer d-flex justify-content-between align-items-center bg-white">
              <span class="fw-bold fs-5">540 000 &#8376; <small class="text-muted fw-normal text-decoration-line-through">600 000</small></span>
              <a href="apartment-detail.html" class="btn btn-sm btn-dark">View</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-dark text-light py-5">
      <div class="container d-flex flex-wrap justify-content-between align-items-center gap-3">
        <h3 class="mb-0">Want one of these offers?</h3>
        <a href="contact.html" class="btn btn-warning btn-lg">Book a viewing</a>
      </div>
    </section>
  `;

    document.title = "Special offers | JALGALL";
    window.scrollTo(0, 0);
}

function restorePage() {
    mainBlock.innerHTML = originalContent;
    document.title = originalTitle;

    let carousel = document.getElementById("heroCarousel");
    bootstrap.Carousel.getOrCreateInstance(carousel).cycle();

    window.scrollTo(0, 0);
}
