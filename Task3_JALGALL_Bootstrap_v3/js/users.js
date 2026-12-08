// ===== Load users from REST API with fetch + async/await =====
async function loadUsers() {
  const status = document.getElementById("status");
  const list = document.getElementById("usersList");

  list.innerHTML = "";
  status.textContent = "Loading users...";

  try {
    // Send the request
    const response = await fetch("https://jsonplaceholder.typicode.com/users");

    if (!response.ok) {
      throw new Error("Users could not be loaded");
    }

    // Convert the response to JSON
    const users = await response.json();

    // Display the users
    status.textContent = "";
    users.forEach(function (user) {
      const col = document.createElement("div");
      col.className = "col-md-6 col-lg-4";

      const card = document.createElement("div");
      card.className = "card h-100 shadow-sm";

      const body = document.createElement("div");
      body.className = "card-body";

      const name = document.createElement("h5");
      name.className = "card-title";
      name.textContent = user.name;

      const username = document.createElement("p");
      username.className = "mb-1";
      username.textContent = "Username: " + user.username;

      const email = document.createElement("p");
      email.className = "mb-0";
      email.textContent = "Email: " + user.email;

      body.append(name, username, email);
      card.append(body);
      col.append(card);
      list.append(col);
    });
  } catch (error) {
    status.innerHTML = "";
    const alertBox = document.createElement("div");
    alertBox.className = "alert alert-danger";
    alertBox.textContent = "Error: " + error.message;
    status.append(alertBox);
  }
}

document.getElementById("loadUsersBtn").addEventListener("click", loadUsers);
