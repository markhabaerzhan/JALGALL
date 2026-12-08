// ===== 1. Extract all tags and print their content to the console =====
function showAllTags() {
  const all = document.getElementsByTagName("*");
  const used = new Set();

  console.clear();
  console.log("Total elements on the page: " + all.length);

  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    used.add(el.tagName.toLowerCase());
    console.log("<" + el.tagName.toLowerCase() + ">", el.textContent.trim().slice(0, 80));
  }

  console.log("Unique tags used: ", Array.from(used).join(", "));
}

// ===== 2. Replace the content of a block using innerHTML =====
let updated = false;

function updateContent() {
  const box = document.getElementById("content");

  if (!updated) {
    box.innerHTML =
      "<h3 class='h6'>New content</h3>" +
      "<p>The information was completely replaced with the <b>innerHTML</b> property.</p>" +
      "<ul><li>New item 1</li><li>New item 2</li><li>New item 3</li></ul>";
  } else {
    box.innerHTML =
      "<h3 class='h6'>Original content</h3>" +
      "<p>This is the original text of the page. Press the button to replace it.</p>";
  }
  updated = !updated;
}

// ===== 3. Change fonts, colors and images =====
const styleSets = [
  { font: "Georgia, serif", color: "#b02a37", size: "24px", img: "img/listing-2.jpg" },
  { font: "'Courier New', monospace", color: "#0d6efd", size: "20px", img: "img/listing-3.jpg" },
  { font: "Verdana, sans-serif", color: "#198754", size: "28px", img: "img/hero.jpg" }
];
let styleIndex = 0;

function changeStyles() {
  const text = document.getElementById("styleText");
  const img = document.getElementById("styleImage");
  const box = document.getElementById("styleBox");
  const set = styleSets[styleIndex];

  text.style.fontFamily = set.font;
  text.style.color = set.color;
  text.style.fontSize = set.size;
  box.style.backgroundColor = "#fff8e1";
  img.src = set.img;

  styleIndex = (styleIndex + 1) % styleSets.length;
}

function resetStyles() {
  const text = document.getElementById("styleText");
  text.style.fontFamily = "";
  text.style.color = "";
  text.style.fontSize = "";
  document.getElementById("styleBox").style.backgroundColor = "";
  document.getElementById("styleImage").src = "img/listing-1.jpg";
  styleIndex = 0;
}
