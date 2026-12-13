
let YES_NO = [{ value: "1", label: "1 - yes" }, { value: "0", label: "0 - no" }];

let TABLES = {
  apartments: {
    title: "Apartments", icon: "bi-house-door",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "neighborhood_id", label: "Neighborhood", type: "select", from: "neighborhoods", show: "name" },
      { name: "address", label: "Address", type: "text" },
      { name: "rooms", label: "Bedrooms (0 = studio)", type: "number" },
      { name: "bathrooms", label: "Bathrooms", type: "number" },
      { name: "area", label: "Area, m²", type: "number" },
      { name: "floor", label: "Floor", type: "number" },
      { name: "price", label: "Price, ₸/month", type: "number" },
      { name: "image", label: "Image path", type: "text", placeholder: "img/listing-1.jpg", picture: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "amenities", label: "Amenities (one per line)", type: "textarea", notInTable: true },
      { name: "laundry", label: "In-unit laundry", type: "select", options: YES_NO },
      { name: "parking", label: "Parking included", type: "select", options: YES_NO },
      { name: "pets", label: "Pet friendly", type: "select", options: YES_NO },
      { name: "agent", label: "Leasing agent", type: "text" },
      { name: "available", label: "Available (1) or rented (0)", type: "select", options: YES_NO }
    ]
  },
  neighborhoods: {
    title: "Neighborhoods", icon: "bi-geo-alt",
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "description", label: "Description", type: "textarea" }
    ]
  },
  users: {
    title: "Users", icon: "bi-people",
    fields: [
      { name: "username", label: "Username", type: "text" },
      { name: "email", label: "Email", type: "email" },
      { name: "birth_year", label: "Year of birth", type: "number" },
      { name: "about", label: "About", type: "textarea" },
      { name: "photo", label: "Photo path", type: "text", placeholder: "uploads/user-3.jpg", picture: true },
      { name: "password", label: "Password (required for a new user)", type: "password", notInTable: true }
    ]
  },
  bookings: {
    title: "Bookings", icon: "bi-calendar-check",
    fields: [
      { name: "apartment_id", label: "Apartment", type: "select", from: "apartments", show: "title" },
      { name: "user_id", label: "User", type: "select", from: "users", show: "username" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "tour_date", label: "Tour date", type: "date" },
      { name: "comment", label: "Comment", type: "textarea" },
      { name: "status", label: "Status", type: "select", options: ["new", "confirmed", "cancelled"] }
    ]
  },
  messages: {
    title: "Messages", icon: "bi-envelope",
    fields: [
      { name: "first_name", label: "First name", type: "text" },
      { name: "last_name", label: "Last name", type: "text" },
      { name: "email", label: "Email", type: "email" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "apartment_id", label: "Apartment (optional)", type: "select", from: "apartments", show: "title", optional: true },
      { name: "move_in", label: "Move-in date", type: "date" },
      { name: "text", label: "Message", type: "textarea" }
    ]
  },
  admins: {
    title: "Admins", icon: "bi-shield-lock",
    fields: [
      { name: "username", label: "Username", type: "text" },
      { name: "password", label: "Password (required for a new admin)", type: "password", notInTable: true }
    ]
  }
};

let currentTable = "apartments";   // the open tab
let editId = null;                 // null = we create a new record, a number = we edit this record
let rows = [];                     // rows of the open table

// ---------- helpers ----------

function showMessage(text, type) {
  let box = document.getElementById("adminMessage");
  box.className = "alert alert-" + type + " mt-3";
  box.textContent = text;
}

// ---------- LOGIN / LOGOUT ----------

function showLogin() {
  document.getElementById("loginSection").classList.remove("d-none");
  document.getElementById("panelSection").classList.add("d-none");
  document.getElementById("adminBar").classList.add("d-none");
}

async function showPanel(adminName) {
  document.getElementById("adminName").textContent = adminName;
  document.getElementById("loginSection").classList.add("d-none");
  document.getElementById("panelSection").classList.remove("d-none");
  document.getElementById("adminBar").classList.remove("d-none");
  await openTable(currentTable);
}

document.getElementById("loginForm").addEventListener("submit", async function (event) {
  event.preventDefault();
  let error = document.getElementById("loginError");
  try {
    let result = await api("POST", "api/login.php", {
      username: document.getElementById("loginUser").value.trim(),
      password: document.getElementById("loginPassword").value
    });
    error.classList.add("d-none");
    document.getElementById("loginForm").reset();
    await showPanel(result.admin);
  } catch (e) {
    error.textContent = e.message;   // "Wrong username or password."
    error.classList.remove("d-none");
  }
});

async function logout() {
  await api("DELETE", "api/login.php");
  showLogin();
}

// ---------- DASHBOARD ----------

async function loadStats() {
  let stats = await api("GET", "api/admin.php?stats=1");
  let html = "";
  for (let name in TABLES) {
    let extra = name === "bookings" && stats.new_bookings > 0
      ? `<span class="badge bg-warning text-dark ms-1">${stats.new_bookings} new</span>` : "";
    html += `
      <div class="col">
        <div class="card card-body text-center shadow-sm h-100" role="button" onclick="openTable('${name}')">
          <i class="bi ${TABLES[name].icon} fs-3 text-warning"></i>
          <strong class="fs-4">${stats[name]}</strong>
          <small class="text-muted">${TABLES[name].title}${extra}</small>
        </div>
      </div>`;
  }
  document.getElementById("statsCards").innerHTML = html;
}

// ---------- tabs ----------

function drawTabs() {
  let tabs = document.getElementById("tableTabs");
  tabs.innerHTML = "";
  for (let name in TABLES) {
    let active = name === currentTable ? "btn-dark" : "btn-outline-dark";
    tabs.innerHTML += `<li class="nav-item"><button class="btn ${active}" onclick="openTable('${name}')">
      <i class="bi ${TABLES[name].icon}"></i> ${TABLES[name].title}</button></li>`;
  }
}

async function openTable(name) {
  currentTable = name;
  document.getElementById("tableSearch").value = "";
  drawTabs();
  try {
    await drawForm();
    await loadRows();
    await loadStats();
  } catch (error) {
    if (error.message.includes("log in")) {
      showLogin();   // the session has ended -> login again
    } else {
      showMessage(error.message, "danger");
    }
  }
}

// ---------- READ: the table ----------

async function loadRows() {
  rows = await api("GET", "api/admin.php?table=" + currentTable);
  drawRows();
}

// Draws the rows. The search box shows only the rows that contain the typed text.
function drawRows() {
  let table = TABLES[currentTable];
  let search = document.getElementById("tableSearch").value.trim().toLowerCase();
  document.getElementById("tableTitle").textContent = table.title;

  // header: id + every field that is shown in the table
  let head = "<tr><th>id</th>";
  for (let i = 0; i < table.fields.length; i++) {
    if (!table.fields[i].notInTable) {
      head += "<th>" + table.fields[i].name + "</th>";
    }
  }
  head += "<th>Actions</th></tr>";
  document.getElementById("tableHead").innerHTML = head;

  let body = "";
  let shown = 0;
  for (let r = 0; r < rows.length; r++) {
    let row = rows[r];
    if (search !== "" && !JSON.stringify(row).toLowerCase().includes(search)) {
      continue;
    }
    shown++;
    body += "<tr><td>" + row.id + "</td>";
    for (let i = 0; i < table.fields.length; i++) {
      let field = table.fields[i];
      if (field.notInTable) {
        continue;
      }
      let value = row[field.name] === null ? "" : String(row[field.name]);
      if (field.picture && value !== "") {
        // small photo instead of the path
        body += `<td><img src="${escapeHtml(value)}" alt="" class="rounded object-fit-cover" style="width: 48px; height: 36px;" title="${escapeHtml(value)}"></td>`;
        continue;
      }
      if (value.length > 40) {
        value = value.slice(0, 40) + "...";   // long texts are shortened
      }
      body += "<td>" + escapeHtml(value) + "</td>";
    }
    body += `<td class="text-nowrap">
               <button class="btn btn-sm btn-outline-dark" onclick="startEdit(${row.id})" title="Edit"><i class="bi bi-pencil"></i></button>
               <button class="btn btn-sm btn-outline-danger" onclick="deleteRow(${row.id})" title="Delete"><i class="bi bi-trash"></i></button>
             </td></tr>`;
  }
  document.getElementById("tableBody").innerHTML = body;
  document.getElementById("rowCount").textContent = shown + " rows";
}

document.getElementById("tableSearch").addEventListener("input", drawRows);

// ---------- the form ----------

async function drawForm() {
  let table = TABLES[currentTable];
  let html = "";

  for (let i = 0; i < table.fields.length; i++) {
    let f = table.fields[i];
    html += `<div class="mb-2"><label for="f_${f.name}" class="form-label small mb-0">${f.label}</label>`;

    if (f.type === "textarea") {
      html += `<textarea class="form-control form-control-sm" id="f_${f.name}" rows="2"></textarea>`;
    } else if (f.type === "select") {
      html += `<select class="form-select form-select-sm" id="f_${f.name}">`;
      if (f.optional) {
        html += `<option value="">-</option>`;
      }
      if (f.options) {
        // fixed list, e.g. booking status or yes / no
        for (let k = 0; k < f.options.length; k++) {
          let option = f.options[k];
          let value = typeof option === "string" ? option : option.value;
          let label = typeof option === "string" ? option : option.label;
          html += `<option value="${value}">${label}</option>`;
        }
      } else {
        // FOREIGN KEY: the list comes from another table, e.g. apartment_id -> apartments
        let linked = await api("GET", "api/admin.php?table=" + f.from);
        for (let k = 0; k < linked.length; k++) {
          html += `<option value="${linked[k].id}">${linked[k].id} - ${escapeHtml(linked[k][f.show])}</option>`;
        }
      }
      html += `</select>`;
    } else {
      let placeholder = f.placeholder ? f.placeholder : "";
      html += `<input type="${f.type}" class="form-control form-control-sm" id="f_${f.name}" placeholder="${placeholder}">`;
    }
    html += `</div>`;
  }

  document.getElementById("formFields").innerHTML = html;
  resetForm();
}

function resetForm() {
  editId = null;
  document.getElementById("recordForm").reset();
  document.getElementById("formTitle").textContent = "Add record to " + TABLES[currentTable].title;
  document.getElementById("saveBtn").innerHTML = '<i class="bi bi-plus-circle"></i> Create';
}

// Puts the values of the selected row into the form
function startEdit(id) {
  let row = null;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].id === id) {
      row = rows[i];
    }
  }

  let fields = TABLES[currentTable].fields;
  for (let i = 0; i < fields.length; i++) {
    let value = row[fields[i].name];
    document.getElementById("f_" + fields[i].name).value = (value === null || value === undefined) ? "" : value;
  }

  editId = id;
  document.getElementById("formTitle").textContent = "Edit record #" + id;
  document.getElementById("saveBtn").innerHTML = '<i class="bi bi-check-circle"></i> Save changes';
  window.scrollTo({ top: document.getElementById("recordForm").offsetTop - 20, behavior: "smooth" });
}

// ---------- CREATE and UPDATE ----------

document.getElementById("recordForm").addEventListener("submit", async function (event) {
  event.preventDefault();

  // collect the form into an object: { title: "...", price: "850000", ... }
  let data = {};
  let fields = TABLES[currentTable].fields;
  for (let i = 0; i < fields.length; i++) {
    data[fields[i].name] = document.getElementById("f_" + fields[i].name).value.trim();
  }

  try {
    if (editId === null) {
      await api("POST", "api/admin.php?table=" + currentTable, data);
      showMessage("New record created.", "success");
    } else {
      await api("PUT", "api/admin.php?table=" + currentTable + "&id=" + editId, data);
      showMessage("Record #" + editId + " updated.", "success");
    }
    resetForm();
    await loadRows();
    await loadStats();
  } catch (error) {
    showMessage(error.message, "danger");
  }
});

document.getElementById("cancelBtn").addEventListener("click", resetForm);

// ---------- DELETE ----------

async function deleteRow(id) {
  if (!confirm("Delete record #" + id + " from " + currentTable + "?")) {
    return;
  }
  try {
    await api("DELETE", "api/admin.php?table=" + currentTable + "&id=" + id);
    showMessage("Record #" + id + " deleted.", "success");
    if (editId === id) {
      resetForm();
    }
    await loadRows();
    await loadStats();
  } catch (error) {
    showMessage(error.message, "danger");   // e.g. an apartment that has bookings
  }
}


async function start() {
  let result = await api("GET", "api/login.php");
  if (result.admin) {
    showPanel(result.admin);
  } else {
    showLogin();
  }
}

start();
