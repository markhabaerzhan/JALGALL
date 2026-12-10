
const USERS_URL = "https://jsonplaceholder.typicode.com/users";
const REGISTERED_USERS_KEY = "jalgallUsers";

let usersList = document.getElementById("usersList");
let usersStatus = document.getElementById("usersStatus");
let loadUsersBtn = document.getElementById("loadUsersBtn");


function createRegisteredCard(user) {
    let column = document.createElement("div");
    column.className = "col";

    column.innerHTML = `
        <div class="card h-100 shadow-sm">
            <div class="card-body text-center">
                <img class="rounded-circle shadow-sm object-fit-cover mb-3 reg-photo"
                     alt="User photo"
                     style="width: 110px; height: 110px; border: 3px solid #D8C6A5;">
                <h5 class="card-title mb-0 reg-name"></h5>
                <p class="text-muted small mb-2 reg-age"></p>
                <span class="badge bg-success mb-3">
                    <i class="bi bi-patch-check"></i> Registered on JALGALL
                </span>
                <p class="card-text small text-start mb-0 reg-about"></p>
            </div>
        </div>
    `;

    let age = new Date().getFullYear() - user.birthYear;

    column.querySelector(".reg-photo").src = user.photo || "img/about-team.jpg";
    column.querySelector(".reg-name").textContent = user.username;
    column.querySelector(".reg-age").textContent = age + " years old";
    column.querySelector(".reg-about").textContent = user.about;

    return column;
}


function showRegisteredUsers() {
    let list = document.getElementById("registeredList");
    let emptyMessage = document.getElementById("registeredEmpty");
    let counter = document.getElementById("registeredCount");

    let savedText = localStorage.getItem(REGISTERED_USERS_KEY);
    let users = savedText ? JSON.parse(savedText) : [];

    list.innerHTML = "";
    counter.textContent = users.length;

    if (users.length === 0) {
        emptyMessage.classList.remove("d-none");
    } else {
        emptyMessage.classList.add("d-none");

        for (let i = users.length - 1; i >= 0; i--) {
            list.appendChild(createRegisteredCard(users[i]));
        }
    }
}


function clearRegisteredUsers() {
    localStorage.removeItem(REGISTERED_USERS_KEY);
    showRegisteredUsers();
}

showRegisteredUsers();


function showUsersStatus(message, type) {
    usersStatus.textContent = message;
    usersStatus.className = "alert alert-" + type;
}


function createUserCard(user) {
    let column = document.createElement("div");
    column.className = "col";

    column.innerHTML = `
        <div class="card h-100 shadow-sm">
            <div class="card-body">
                <h5 class="user-name"></h5>
                <p class="user-username text-muted"></p>
                <p><i class="bi bi-envelope"></i> <span class="user-email"></span></p>
                <p><i class="bi bi-telephone"></i> <span class="user-phone"></span></p>
                <p><i class="bi bi-geo-alt"></i> <span class="user-address"></span></p>
            </div>
        </div>
    `;

    column.querySelector(".user-name").textContent = user.name;
    column.querySelector(".user-username").textContent = "@" + user.username;
    column.querySelector(".user-email").textContent = user.email;
    column.querySelector(".user-phone").textContent = user.phone;
    column.querySelector(".user-address").textContent =
        user.address.street + ", " + user.address.suite + ", " + user.address.city;

    return column;
}


async function loadUsers() {
    usersList.innerHTML = "";
    showUsersStatus("Loading users...", "warning");
    loadUsersBtn.disabled = true;

    try {
        let response = await fetch(USERS_URL);
        let users = await response.json();

        for (let i = 0; i < users.length; i++) {
            usersList.appendChild(createUserCard(users[i]));
        }

        showUsersStatus("Loaded " + users.length + " users from the REST API.", "success");

    } catch (error) {
        showUsersStatus("Users could not be loaded.", "danger");

    } finally {
        loadUsersBtn.disabled = false;
    }
}
