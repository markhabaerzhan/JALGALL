let currentPost = null;
function showMessage(text, type) {
  let message = document.getElementById("postMessage");
  message.className = "alert alert-" + type + " mt-3 mb-0";
  message.textContent = text;
}
function showPost(post) {
  document.getElementById("postIdView").textContent = post.id;
  document.getElementById("postTitle").textContent = post.title;
  document.getElementById("postBody").textContent = post.body;
  document.getElementById("postCard").classList.remove("d-none");
}


// Find Post
async function findPost() {
  let idText = document.getElementById("postId").value;
  let id = Number(idText);

  document.getElementById("postCard").classList.add("d-none");
  currentPost = null;
  if (idText === "") {
    showMessage("Please enter a post ID.", "danger");
    return;
  }
  if (id < 1 || id > 100) {
    showMessage("The post ID must be from 1 to 100.", "danger");
    return;
  }

  showMessage("Loading post...", "warning");

  try {
    let response = await fetch("https://jsonplaceholder.typicode.com/posts/" + id);
    if (!response.ok) {
      throw new Error("Post could not be loaded");
    }

    let post = await response.json();
    currentPost = post;
    showPost(post);
    showMessage("Post #" + post.id + " loaded.", "success");
  } catch (error) {
    //TypeError
    if (error instanceof TypeError) {
      showMessage("The request could not be completed. Check your internet connection.", "danger");
    } else {
      showMessage(error.message + ". The post does not exist.", "danger");
    }
  }
}

// Кнопка Find Post
document.getElementById("postForm").addEventListener("submit", function (event) {
  event.preventDefault();
  findPost();
});


// Save Post
function savePost() {
  if (currentPost === null) {
    showMessage("Find a post first.", "danger");
    return;
  }
  localStorage.setItem("jalgallSavedPost", JSON.stringify(currentPost));
  showMessage("Post #" + currentPost.id + " was saved.", "success");
}

// Show Saved Post
function showSavedPost() {
  let savedText = localStorage.getItem("jalgallSavedPost");

  if (savedText === null) {
    showMessage("No saved post was found.", "warning");
    return;
  }

  currentPost = JSON.parse(savedText);
  showPost(currentPost);
  showMessage("Showing saved post #" + currentPost.id + ".", "secondary");
}
