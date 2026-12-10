
const POSTS_URL = "https://jsonplaceholder.typicode.com/posts/";
const SAVED_POST_KEY = "jalgallSavedPost";

let postForm = document.getElementById("postForm");
let postIdInput = document.getElementById("postId");
let postMessage = document.getElementById("postMessage");
let postCard = document.getElementById("postCard");
let savePostBtn = document.getElementById("savePostBtn");

let currentPost = null;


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


async function findPost() {
    let id = Number(postIdInput.value);

    if (postIdInput.value === "" || id < 1 || id > 100 || !Number.isInteger(id)) {
        hidePost();
        showPostMessage("Enter a post ID from 1 to 100.", "danger");
        return;
    }

    hidePost();
    showPostMessage("Loading post...", "warning");

    try {
        let response = await fetch(POSTS_URL + id);

        if (!response.ok) {
            throw new Error("Post not found.");
        }

        let post = await response.json();

        currentPost = post;
        displayPost(post);

        savePostBtn.disabled = false;
        showPostMessage("Post loaded successfully!", "success");

    } catch (error) {
        showPostMessage("Could not load post. Check your internet connection.", "danger");
    }
}


postForm.addEventListener("submit", function(event) {
    event.preventDefault();
    findPost();
});


function savePost() {
    if (currentPost === null) {
        showPostMessage("Find a post first.", "danger");
        return;
    }

    localStorage.setItem(SAVED_POST_KEY, JSON.stringify(currentPost));

    showPostMessage("Post saved successfully!", "success");
}


function showSavedPost() {
    let savedText = localStorage.getItem(SAVED_POST_KEY);

    if (savedText === null) {
        hidePost();
        showPostMessage("No saved post found.", "warning");
        return;
    }

    let post = JSON.parse(savedText);

    currentPost = post;
    displayPost(post);

    savePostBtn.disabled = false;
    postIdInput.value = post.id;

    showPostMessage("Saved post loaded successfully!", "success");
}
