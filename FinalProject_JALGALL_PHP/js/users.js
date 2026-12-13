// Страница Users
// 1) пользователи, которые зарегистрировались на сайте (из базы MySQL: GET api/users.php)
// 2) TASK 6: пользователи из REST API (fetch + async/await)


// ---------- 1. Зарегистрированные пользователи (MySQL) ----------

async function showRegisteredUsers() {
  let list = document.getElementById("registeredList");
  let users;

  try {
    users = await api("GET", "api/users.php");   // без email и пароля — только публичные данные
  } catch (error) {
    list.innerHTML = '<div class="alert alert-danger">' + escapeHtml(error.message) + '</div>';
    return;
  }

  document.getElementById("registeredCount").textContent = users.length;
  list.innerHTML = "";

  if (users.length === 0) {
    document.getElementById("registeredEmpty").classList.remove("d-none");
    return;
  }
  document.getElementById("registeredEmpty").classList.add("d-none");

  for (let i = 0; i < users.length; i++) {
    let user = users[i];
    let age = new Date().getFullYear() - user.birth_year;

    // у демо-пользователей нет фото — показываем значок
    let photo = user.photo
      ? `<img src="${escapeHtml(user.photo)}" alt="User photo" class="rounded-circle object-fit-cover mb-3"
              style="width: 110px; height: 110px; border: 3px solid #D8C6A5;">`
      : `<i class="bi bi-person-circle d-block mb-3" style="font-size: 92px; color: #D8C6A5;"></i>`;

    // escapeHtml — текст из базы показываем как текст (защита от XSS)
    list.innerHTML += `
      <div class="col">
        <div class="card h-100 shadow-sm text-center">
          <div class="card-body">
            ${photo}
            <h5 class="card-title mb-0">${escapeHtml(user.username)}</h5>
            <p class="text-muted small">${age} years old</p>
            <p class="card-text small text-start">${escapeHtml(user.about)}</p>
          </div>
        </div>
      </div>
    `;
  }
}

showRegisteredUsers();   // показываем сразу при открытии страницы


// ---------- 2. TASK 6: пользователи из REST API ----------

// Казахские имена, телефоны и адреса Алматы для 10 пользователей из API
let kazakhUsers = [
  { name: "Aigerim Seitkali",     username: "aigerim_s", email: "aigerim.seitkali@mail.kz",    phone: "+7 (701) 245-18-36", address: "Abay Ave, 52, Almaly district" },
  { name: "Nurlan Abenov",        username: "nurlan.ab", email: "nurlan.abenov@gmail.com",     phone: "+7 (707) 318-42-75", address: "Dostyk Ave, 85, Medeu district" },
  { name: "Dinara Zhaksylykova",  username: "dinara_zh", email: "dinara.zh@inbox.kz",          phone: "+7 (747) 512-09-64", address: "Al-Farabi Ave, 77, Bostandyq district" },
  { name: "Yerlan Tokhtarov",     username: "yerlan_t",  email: "yerlan.tokhtarov@mail.kz",    phone: "+7 (702) 674-31-20", address: "Tole Bi St, 101, Almaly district" },
  { name: "Madina Nurpeisova",    username: "madina.n",  email: "madina.nurpeisova@gmail.com", phone: "+7 (775) 403-56-91", address: "Satpayev St, 30, Bostandyq district" },
  { name: "Arman Bekmukhambetov", username: "arman_bek", email: "arman.bek@mail.kz",           phone: "+7 (705) 287-64-13", address: "Zhibek Zholy Ave, 50, Almaly district" },
  { name: "Saule Ospanova",       username: "saule_o",   email: "saule.ospanova@inbox.kz",     phone: "+7 (708) 931-25-47", address: "Raiymbek Ave, 221, Zhetysu district" },
  { name: "Daniyar Kenzhebekov",  username: "daniyar_k", email: "daniyar.k@gmail.com",         phone: "+7 (777) 156-80-32", address: "Momyshuly St, 15, Auezov district" },
  { name: "Zhanna Yermekova",     username: "zhanna.ye", email: "zhanna.yermekova@mail.kz",    phone: "+7 (700) 642-17-58", address: "Suyunbay Ave, 89, Turksib district" },
  { name: "Askar Utepov",         username: "askar_u",   email: "askar.utepov@gmail.com",      phone: "+7 (771) 208-93-46", address: "Kabanbay Batyr St, 120, Almaly district" }
];

async function loadUsers() {
  let status = document.getElementById("usersStatus");
  let list = document.getElementById("usersList");

  list.innerHTML = "";
  status.className = "alert alert-warning";
  status.textContent = "Loading users...";   // показываем, пока ждём ответ

  try {
    let response = await fetch("https://jsonplaceholder.typicode.com/users");   // GET-запрос
    let users = await response.json();   // ответ -> массив пользователей

    for (let i = 0; i < users.length; i++) {
      let user = kazakhUsers[i];   // казахская версия i-го пользователя из API

      list.innerHTML += `
        <div class="col">
          <div class="card h-100 shadow-sm">
            <div class="card-body">
              <h5 class="card-title mb-0"><i class="bi bi-person-circle text-warning"></i> ${user.name}</h5>
              <p class="text-muted">@${user.username}</p>
              <p class="mb-1"><i class="bi bi-envelope"></i> ${user.email}</p>
              <p class="mb-1"><i class="bi bi-telephone"></i> ${user.phone}</p>
              <p class="mb-0"><i class="bi bi-geo-alt"></i> ${user.address}, Almaty</p>
            </div>
          </div>
        </div>
      `;
    }

    status.className = "alert alert-success";
    status.textContent = "Loaded " + users.length + " users.";
  } catch (error) {
    status.className = "alert alert-danger";
    status.textContent = "Users could not be loaded. Check your internet connection.";
  }
}
