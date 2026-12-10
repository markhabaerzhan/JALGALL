
const PROFILE_KEY = "jalgallProfile";
const USERS_KEY = "jalgallUsers";

let form = document.getElementById("registerForm");

let usernameInput = document.getElementById("username");
let passwordInput = document.getElementById("password");
let confirmInput = document.getElementById("confirmPassword");
let birthYearInput = document.getElementById("birthYear");
let photoInput = document.getElementById("photo");
let aboutInput = document.getElementById("about");

let photoData = "";

function showError(input, errorId, message) {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    document.getElementById(errorId).textContent = message;
}

function showSuccess(input, errorId) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    document.getElementById(errorId).textContent = "";
}
function countWords(text) {
    let cleanText = text.trim();

    if (cleanText === "") {
        return 0;
    }

    return cleanText.split(/\s+/).length;
}
function validateUsername() {
    let username = usernameInput.value.trim();

    if (username.length < 2) {
        showError(usernameInput, "usernameError",
            "Username must be at least 2 characters long.");
        return false;
    }
    showSuccess(usernameInput, "usernameError");
    return true;
}
function validatePasswords() {
    let password = passwordInput.value;
    let confirm = confirmInput.value;
    let valid = true;

    if (password === "") {
        showError(passwordInput, "passwordError",
            "Please enter a password.");
        valid = false;
    } else {
        showSuccess(passwordInput, "passwordError");
    }

    if (confirm === "") {
        showError(confirmInput, "confirmPasswordError",
            "Please confirm your password.");
        valid = false;
    } else if (password !== confirm) {
        showError(confirmInput, "confirmPasswordError",
            "Passwords do not match.");
        valid = false;
    } else {
        showSuccess(confirmInput, "confirmPasswordError");
    }
    return valid;
}
function validateBirthYear() {
    let year = Number(birthYearInput.value);
    let currentYear = new Date().getFullYear();
    let age = currentYear - year;

    if (birthYearInput.value === "" ||
        !Number.isInteger(year) ||
        year < 1900 ||
        year > currentYear ||
        age <= 18) {

        showError(birthYearInput, "birthYearError",
            "You must be older than 18 years.");
        return false;
    }

    showSuccess(birthYearInput, "birthYearError");
    return true;
}

function validatePhoto() {
    if (photoInput.files.length === 0 || photoData === "") {
        showError(photoInput, "photoError",
            "Please upload your photo.");
        return false;
    }

    if (!photoInput.files[0].type.startsWith("image/")) {
        showError(photoInput, "photoError",
            "Please choose an image file.");
        return false;
    }

    showSuccess(photoInput, "photoError");
    return true;
}

function validateAbout() {
    let words = countWords(aboutInput.value);

    if (words < 30) {
        showError(aboutInput, "aboutError",
            "Please write at least 30 words. Current: " + words);
        return false;
    }

    showSuccess(aboutInput, "aboutError");
    return true;
}

aboutInput.addEventListener("input", function () {
    let words = countWords(aboutInput.value);
    document.getElementById("wordCounter").textContent =
        words + " / 30 words";
});

photoInput.addEventListener("change", function () {
    let file = photoInput.files[0];

    photoData = "";

    if (!file || !file.type.startsWith("image/")) {
        document.getElementById("photoPreview").classList.add("d-none");
        document.getElementById("photoPlaceholder").classList.remove("d-none");
        validatePhoto();
        return;
    }

    let reader = new FileReader();

    reader.onload = function () {
        photoData = reader.result;

        let preview = document.getElementById("photoPreview");
        preview.src = photoData;
        preview.classList.remove("d-none");

        document.getElementById("photoPlaceholder").classList.add("d-none");
        document.getElementById("photoHint").textContent = "Looks good!";

        validatePhoto();
    };

    reader.readAsDataURL(file);
});

function addRegisteredUser(user) {
    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

    let found = false;

    for (let i = 0; i < users.length; i++) {
        if (users[i].username.toLowerCase() === user.username.toLowerCase()) {
            users[i] = user;
            found = true;
            break;
        }
    }

    if (!found) {
        users.push(user);
    }

    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    let usernameOk = validateUsername();
    let passwordOk = validatePasswords();
    let birthYearOk = validateBirthYear();
    let photoOk = validatePhoto();
    let aboutOk = validateAbout();

    if (!usernameOk || !passwordOk || !birthYearOk ||
        !photoOk || !aboutOk) {
        return;
    }

    let user = {
        username: usernameInput.value.trim(),
        birthYear: Number(birthYearInput.value),
        about: aboutInput.value.trim(),
        photo: photoData
    };

    try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
        addRegisteredUser(user);
    } catch (error) {
        alert("Could not save data. Please choose a smaller photo.");
        return;
    }

    alert("Registration completed successfully!");

    form.reset();

    form.querySelectorAll(".form-control").forEach(function (field) {
        field.classList.remove("is-valid", "is-invalid");
    });

    document.getElementById("wordCounter").textContent = "0 / 30 words";

    photoData = "";

    document.getElementById("photoPreview").classList.add("d-none");
    document.getElementById("photoPlaceholder").classList.remove("d-none");
    document.getElementById("photoHint").textContent =
        "Your photo will appear here.";

    showProfile();
});

function showProfileMessage(message, type) {
    let box = document.getElementById("profileMessage");
    box.textContent = message;
    box.className = "alert alert-" + type + " mb-3";
    box.classList.remove("d-none");
}

function showProfile() {
    let savedText = localStorage.getItem(PROFILE_KEY);

    if (savedText === null) {
        document.getElementById("profileCard").classList.add("d-none");
        showProfileMessage("No saved profile found.", "warning");
        return;
    }

    let user = JSON.parse(savedText);
    let age = new Date().getFullYear() - user.birthYear;

    document.getElementById("profileName").textContent = user.username;
    document.getElementById("profileAge").textContent = age + " years";
    document.getElementById("profileAbout").textContent = user.about;
    document.getElementById("profilePhoto").src =
        user.photo || "img/about-team.jpg";

    document.getElementById("profileCard").classList.remove("d-none");

    showProfileMessage("Profile loaded successfully.", "success");
}
function clearProfile() {
    localStorage.removeItem(PROFILE_KEY);

    document.getElementById("profileCard").classList.add("d-none");

    showProfileMessage("Saved profile was removed.", "secondary");
}