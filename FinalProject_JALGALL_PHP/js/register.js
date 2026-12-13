// TASK 1: проверка данных регистрации
// TASK 5: сохранение профиля в localStorage
// Final project: пользователь сохраняется в базе MySQL (POST api/users.php), фото — файлом на сервере

let form = document.getElementById("registerForm");
let photoPreview = document.getElementById("photoPreview");
let photoData = "";   // выбранное фото в виде текста (data URL)


// Показать ошибку под полем
function showError(fieldId, message) {
  document.getElementById(fieldId).classList.add("is-invalid");
  document.getElementById(fieldId + "Error").textContent = message;
}

// Убрать ошибку
function clearError(fieldId) {
  document.getElementById(fieldId).classList.remove("is-invalid");
  document.getElementById(fieldId + "Error").textContent = "";
}

// Посчитать слова в тексте
function countWords(text) {
  let words = text.trim().split(/\s+/);   // делим текст по пробелам
  if (words[0] === "") {
    return 0;
  }
  return words.length;
}


// Счётчик слов меняется при вводе текста
document.getElementById("about").addEventListener("input", function () {
  let words = countWords(document.getElementById("about").value);
  document.getElementById("wordCounter").textContent = words + " / 30 words";
});

// Когда выбрали фото — читаем его и показываем
document.getElementById("photo").addEventListener("change", function () {
  let file = document.getElementById("photo").files[0];
  photoData = "";
  photoPreview.classList.add("d-none");

  if (file && file.type.startsWith("image/")) {
    let reader = new FileReader();
    reader.onload = function () {
      photoData = reader.result;               // фото как текст
      photoPreview.src = photoData;
      photoPreview.classList.remove("d-none"); // показываем фото
    };
    reader.readAsDataURL(file);
  }
});


// Отправка формы
form.addEventListener("submit", async function (event) {
  event.preventDefault();   // не перезагружать страницу

  let username = document.getElementById("username").value.trim();
  let email = document.getElementById("email").value.trim();
  let password = document.getElementById("password").value;
  let confirmPassword = document.getElementById("confirmPassword").value;
  let birthYear = Number(document.getElementById("birthYear").value);
  let photoFile = document.getElementById("photo").files[0];
  let about = document.getElementById("about").value.trim();

  let isValid = true;

  // 1. Имя — минимум 2 символа
  if (username.length < 2) {
    showError("username", "Username must be at least 2 characters long.");
    isValid = false;
  } else {
    clearError("username");
  }

  // 2. Email — в формате name@mail.kz
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    showError("email", "Please enter a valid email, for example name@mail.kz.");
    isValid = false;
  } else {
    clearError("email");
  }

  // 3. Пароль (минимум 6 символов) и его повтор должны совпадать
  if (password.length < 6) {
    showError("password", "Password must be at least 6 characters long.");
    isValid = false;
  } else {
    clearError("password");
  }

  if (confirmPassword === "" || confirmPassword !== password) {
    showError("confirmPassword", "Passwords do not match.");
    isValid = false;
  } else {
    clearError("confirmPassword");
  }

  // 4. Возраст — старше 18 лет
  let age = new Date().getFullYear() - birthYear;

  if (birthYear === 0) {
    showError("birthYear", "Please enter your year of birth.");
    isValid = false;
  } else if (age < 18) {
    showError("birthYear", "You must be over 18 to register.");
    isValid = false;
  } else if (age > 120) {
    showError("birthYear", "Please enter a real year of birth.");
    isValid = false;
  } else {
    clearError("birthYear");
  }

  // 5. Фото — должно быть выбрано, быть картинкой и весить не больше 1 МБ
  if (!photoFile) {
    showError("photo", "Please upload your photo.");
    isValid = false;
  } else if (!photoFile.type.startsWith("image/")) {
    showError("photo", "The file must be an image.");
    isValid = false;
  } else if (photoFile.size > 1024 * 1024) {
    showError("photo", "The photo must be smaller than 1 MB.");
    isValid = false;
  } else {
    clearError("photo");
  }

  // 6. О себе — минимум 30 слов
  let words = countWords(about);

  if (words < 30) {
    showError("about", "Please write at least 30 words. Now: " + words + ".");
    isValid = false;
  } else {
    clearError("about");
  }

  // Если есть ошибки — останавливаемся
  if (!isValid) {
    return;
  }

  // Отправляем данные на PHP-сервер (AJAX). Сервер проверяет всё ещё раз и сохраняет в MySQL.
  let result;
  try {
    result = await api("POST", "api/users.php", {
      username: username,
      email: email,
      password: password,
      birthYear: birthYear,
      about: about,
      photo: photoData
    });
  } catch (error) {
    // ответ сервера, например: "This email is already registered." (код 409)
    if (error.message.includes("username")) {
      showError("username", error.message);
    } else if (error.message.includes("email")) {
      showError("email", error.message);
    } else {
      alert(error.message);
    }
    return;
  }

  // TASK 5: профиль сохраняется и в браузере (localStorage). Фото — путь к файлу на сервере.
  localStorage.setItem("jalgallProfile", JSON.stringify(result.user));

  alert("Registration completed successfully! Welcome, " + username + "!");

  form.reset();
  photoData = "";
  photoPreview.classList.add("d-none");
  document.getElementById("wordCounter").textContent = "0 / 30 words";

  showProfile();
});


// TASK 5: показать сохранённый профиль
function showProfile() {
  let message = document.getElementById("profileMessage");
  let card = document.getElementById("profileCard");
  let savedText = localStorage.getItem("jalgallProfile");

  if (savedText === null) {
    card.classList.add("d-none");
    message.className = "alert alert-warning mb-3";
    message.textContent = "No saved user data was found.";
    return;
  }

  let user = JSON.parse(savedText);   // текст -> объект
  let age = new Date().getFullYear() - user.birthYear;

  document.getElementById("profileName").textContent = user.username;
  document.getElementById("profileAge").textContent = age + " years";
  document.getElementById("profileAbout").textContent = user.about;
  document.getElementById("profilePhoto").src = user.photo;

  card.classList.remove("d-none");
  message.className = "alert alert-success mb-3";
  message.textContent = "Profile loaded from localStorage.";
}

// TASK 5: удалить сохранённый профиль (только из браузера, в базе пользователь остаётся)
function clearProfile() {
  localStorage.removeItem("jalgallProfile");

  document.getElementById("profileCard").classList.add("d-none");
  let message = document.getElementById("profileMessage");
  message.className = "alert alert-secondary mb-3";
  message.textContent = "Saved profile was removed from this browser.";
}
