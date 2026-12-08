// ===== Find a post by ID, handle errors, save to localStorage =====
const messageBox = document.getElementById("message");
const postBox = document.getElementById("postBox");
let currentPost = null;

function showMessage(text, type) {
  messageBox.innerHTML = "";
  if (!text) return;
  const div = document.createElement("div");
  div.className = "alert alert-" + type;
  div.textContent = text;
  messageBox.append(div);
}

function displayPost(post) {
  postBox.innerHTML = "";
  const id = document.createElement("p");
  id.className = "text-muted mb-1";
  id.textContent = "Post ID: " + post.id;
  const title = document.createElement("h5");
  title.textContent = post.title;
  const body = document.createElement("p");
  body.className = "mb-0";
  body.textContent = post.body;
  postBox.append(id, title, body);
  postBox.classList.remove("d-none");
}

async function findPost() {
  const value = document.getElementById("postId").value.trim();
  showMessage("", "");
  postBox.classList.add("d-none");
  currentPost = null;

  // Input checks
  if (value === "") {
    showMessage("Please enter a post ID.", "danger");
    return;
  }
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 100) {
    showMessage("The ID must be a whole number from 1 to 100.", "danger");
    return;
  }

  showMessage("Loading post...", "info");

  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts/" + id);

    if (!response.ok) {
      throw new Error("Post could not be loaded");
    }

    const post = await response.json();
    currentPost = post;
    showMessage("", "");
    displayPost(post);
  } catch (error) {
    if (error.message === "Post could not be loaded") {
      showMessage("Post could not be loaded. The post may not exist.", "danger");
    } else {
      showMessage("The request could not be completed. Check your internet connection.", "danger");
    }
  }
}

function savePost() {
  if (currentPost === null) {
    showMessage("There is no displayed post to save. Find a post first.", "warning");
    return;
  }
  localStorage.setItem("savedPost", JSON.stringify(currentPost));
  showMessage("Post " + currentPost.id + " was saved.", "success");
}

function showSavedPost() {
  const saved = localStorage.getItem("savedPost");
  if (saved === null) {
    postBox.classList.add("d-none");
    showMessage("No saved post was found.", "warning");
    return;
  }
  showMessage("", "");
  displayPost(JSON.parse(saved));
}

document.getElementById("findPostBtn").addEventListener("click", findPost);
document.getElementById("savePostBtn").addEventListener("click", savePost);
document.getElementById("showSavedBtn").addEventListener("click", showSavedPost);
