const POSTS_URL = "https://jsonplaceholder.typicode.com/posts/";
const SAVED_POST_KEY = "jalgallSavedPost";

let postForm = document.getElementById("postForm");
let postIdInput = document.getElementById("postId");
let postMessage = document.getElementById("postMessage");
let postCard = document.getElementById("postCard");
let savePostBtn = document.getElementById("savePostBtn");

let currentPost = null;   // пост, который сейчас показан

function showPostMessage(text, type) {
  postMessage.textContent = text;
  postMessage.className = "alert alert-" + type + " mt-3 mb-0";
}

function displayPost(post) {
  document.getElementById("postIdView").textContent = post.id;
  document.getElementById("postTitle").textContent = post.title;
  document.getElementById("postBody").textContent = post.body;
  postCard.classList.remove("d-none");
}

function hidePost() {
  postCard.classList.add("d-none");
  currentPost = null;
  savePostBtn.disabled = true;
}


// ---------- Find Post ----------

async function findPost() {
  let idText = postIdInput.value.trim();

  if (idText === "") {
    hidePost();
    showPostMessage("Please enter a post ID.", "danger");
    return;
  }

  let id = Number(idText);

  if (!Number.isInteger(id) || id < 1 || id > 100) {
    hidePost();
    showPostMessage("The post ID must be a whole number from 1 to 100.", "danger");
    return;
  }

  hidePost();
  showPostMessage("Loading post...", "warning");

  try {
    let response = await fetch(POSTS_URL + id);

    if (response.status === 404) {   // такого поста нет
      throw new Error("Post with ID " + id + " does not exist.");
    }

    if (!response.ok) {
      throw new Error("Post could not be loaded");
    }

    let post = await response.json();

    if (!post.id) {   // пустой ответ — поста тоже нет
      throw new Error("Post with ID " + id + " does not exist.");
    }

    currentPost = post;
    displayPost(post);
    savePostBtn.disabled = false;
    showPostMessage("Post #" + post.id + " loaded.", "success");
  } catch (error) {
    // нет интернета или сервер недоступен -> fetch выбрасывает TypeError
    if (error instanceof TypeError) {
      showPostMessage("The request could not be completed. Check your internet connection and try again.", "danger");
    } else {
      showPostMessage(error.message, "danger");
    }
  }
}

postForm.addEventListener("submit", function (event) {
  event.preventDefault();
  findPost();
});


// ---------- Save Post / Show Saved Post ----------

function savePost() {
  if (currentPost === null) {
    showPostMessage("Find a post first, then save it.", "danger");
    return;
  }
  localStorage.setItem(SAVED_POST_KEY, JSON.stringify(currentPost));
  showPostMessage("Post #" + currentPost.id + " was saved. It will stay after you refresh the page.", "success");
}

function showSavedPost() {
  let savedText = localStorage.getItem(SAVED_POST_KEY);

  if (savedText === null) {
    hidePost();
    showPostMessage("No saved post was found.", "warning");
    return;
  }

  let post = JSON.parse(savedText);
  currentPost = post;
  displayPost(post);
  savePostBtn.disabled = false;
  postIdInput.value = post.id;
  showPostMessage("Showing saved post #" + post.id + " from localStorage.", "secondary");
}
