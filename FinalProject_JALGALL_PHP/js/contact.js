// Contact page: "Lease inquiry form" -> table "messages" in MySQL (POST api/messages.php)

let inquiryForm = document.getElementById("inquiryForm");
let sentMessage = document.getElementById("sentMessage");

// "Apartment of interest": the list comes from the database
async function loadApartmentOptions() {
  let select = document.getElementById("apt");
  let apartments = await api("GET", "api/apartments.php");
  for (let i = 0; i < apartments.length; i++) {
    let a = apartments[i];
    select.innerHTML += `<option value="${a.id}">${escapeHtml(a.title)} - ${escapeHtml(a.neighborhood)}</option>`;
  }
  select.innerHTML += '<option value="">Not sure yet</option>';
  select.options[0].remove();   // "Not sure yet" moves to the end, like on the Practice 5 page

  // contact.html?apartment=3 (button "Send lease inquiry" on the apartment page)
  let fromUrl = new URLSearchParams(window.location.search).get("apartment");
  select.value = fromUrl ? fromUrl : select.options[0].value;
}

function showSent(text, type) {
  sentMessage.className = "alert alert-" + type + " mt-3";
  sentMessage.textContent = text;
}

inquiryForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  let data = {
    firstName: document.getElementById("fname").value.trim(),
    lastName: document.getElementById("lname").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("tel").value.trim(),
    apartmentId: document.getElementById("apt").value,
    moveIn: document.getElementById("movein").value,
    text: document.getElementById("message").value.trim(),
    agree: document.getElementById("agree").checked
  };

  // the browser shows its own hints for the required fields (first name, last name, email, checkbox)
  if (!inquiryForm.checkValidity()) {
    inquiryForm.classList.add("was-validated");
    showSent("Please fill in the required fields.", "warning");
    return;
  }

  try {
    let result = await api("POST", "api/messages.php", data);
    showSent(result.message, "success");
    inquiryForm.reset();
    inquiryForm.classList.remove("was-validated");
  } catch (error) {
    showSent(error.message, "danger");
  }
});

loadApartmentOptions();
