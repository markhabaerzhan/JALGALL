// ===== Registration validation + localStorage =====

const form = document.getElementById("regForm");

function setError(id, message) {
  document.getElementById(id + "Error").textContent = message;
}

function validateForm() {
  let valid = true;

  const username = document.getElementById("username").value.trim();
  const pass1 = document.getElementById("password1").value;
  const pass2 = document.getElementById("password2").value;
  const birthYear = Number(document.getElementById("birthYear").value);
  const photo = document.getElementById("photo").files;
  const about = document.getElementById("about").value.trim();

  // 1. username >= 2 characters
  if (username.length < 2) {
    setError("username", "Username must be at least 2 characters.");
    valid = false;
  } else setError("username", "");

  // 2. password + confirmation must match
  if (pass1.length === 0) {
    setError("password1", "Please enter a password.");
    valid = false;
  } else setError("password1", "");

  if (pass2.length === 0) {
    setError("password2", "Please confirm the password.");
    valid = false;
  } else if (pass1 !== pass2) {
    setError("password2", "Passwords do not match.");
    valid = false;
  } else setError("password2", "");

  // 3. age must be over 18
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(birthYear) || birthYear < 1900 || birthYear > currentYear){
    setError("birthYear", "Enter a valid year of birth.");
    valid = false;
  } else if (currentYear - birthYear <= 18) {
    setError("birthYear", "You must be over 18 years old.");
    valid = false;
  } else setError("birthYear", "");

  // 4. photo must be uploaded
  if (photo.length === 0) {
    setError("photo", "Please upload a photo.");
    valid = false;
  } else if (!photo[0].type.startsWith("image/")) {
    setError("photo", "The file must be an image.");
    valid = false;
  } else setError("photo", "");

  // 5. about >= 30 words
  const words = about.split(/\s+/).filter(w => w.length > 0);
  if (words.length < 30) {
    setError("about", "Write at least 30 words. Now: " + words.length + ".");
    valid = false;
  } else setError("about", "");

  return valid;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!validateForm()) return;

  // Object with the user data
  const user = {
    username: document.getElementById("username").value.trim(),
    birthYear: Number(document.getElementById("birthYear").value),
    about: document.getElementById("about").value.trim()
  };

  // Save in localStorage as a JSON string
  localStorage.setItem("userProfile", JSON.stringify(user));

  alert("Registration successful! Welcome, " + user.username + ".");
});

// ===== Show Profile =====
document.getElementById("showProfileBtn").addEventListener("click", function () {
  const output = document.getElementById("profileOutput");
  const saved = localStorage.getItem("userProfile");
  output.classList.remove("d-none");

  if (saved === null) {
    output.textContent = "No saved user data was found.";
    return;
  }

  const user = JSON.parse(saved);
  const age = new Date().getFullYear() - user.birthYear;

  output.innerHTML = "";
  const p1 = document.createElement("p");
  p1.innerHTML = "<strong>Username:</strong> ";
  p1.append(user.username);
  const p2 = document.createElement("p");
  p2.innerHTML = "<strong>Age:</strong> ";
  p2.append(age);
  const p3 = document.createElement("p");
  p3.className = "mb-0";
  p3.innerHTML = "<strong>About:</strong> ";
  p3.append(user.about);
  output.append(p1, p2, p3);
});

// ===== Clear Profile =====
document.getElementById("clearProfileBtn").addEventListener("click", function () {
  localStorage.removeItem("userProfile");
  const output = document.getElementById("profileOutput");
  output.classList.remove("d-none");
  output.textContent = "No saved user data was found.";
});
