let statusText = document.getElementById("styleStatus");
let aboutImage = document.getElementById("aboutImage");

function showStatus(message) {
    statusText.textContent = message;
}


// ---------- Шрифты ----------

let fonts = [
    "Georgia, serif",
    "'Courier New', monospace",
    "'Trebuchet MS', sans-serif",
    "'Comic Sans MS', cursive"
];
let fontIndex = -1;

function changeFont() {
    fontIndex = (fontIndex + 1) % fonts.length;   // по кругу
    document.body.style.fontFamily = fonts[fontIndex];
    showStatus("Font: " + fonts[fontIndex]);
}


// ---------- Цвета ----------

let themes = [
    { name: "Navy night", background: "#293747", section: "#34465A", text: "#F4F0E8", heading: "#D8C6A5", accent: "#D8C6A5", muted: "#C9C2B5" },
    { name: "Warm sand",  background: "#D8C6A5", section: "#F8F5EF", text: "#293747", heading: "#293747", accent: "#8B5E34", muted: "#5C5347" },
    { name: "Forest",     background: "#2F4A3A", section: "#3D5C49", text: "#F1EDE4", heading: "#F2C14E", accent: "#F2C14E", muted: "#C8D3C9" }
];
let themeIndex = -1;

function applyTheme(theme) {
    document.body.style.backgroundColor = theme.background;
    // классы Bootstrap (text-dark, bg-white...) используют !important, поэтому тоже ставим "important"
    document.body.style.setProperty("color", theme.text, "important");

    document.querySelectorAll("main .bg-white").forEach(function (section) {
        section.style.setProperty("background-color", theme.section, "important");
    });

    document.querySelectorAll("main .card, main .accordion-item, main .accordion-button").forEach(function (box) {
        box.style.backgroundColor = theme.section;
        box.style.color = theme.text;
    });

    document.querySelectorAll("main h1, main h2, main h5").forEach(function (heading) {
        heading.style.color = theme.heading;
    });

    document.querySelectorAll("main .text-warning").forEach(function (icon) {
        icon.style.setProperty("color", theme.accent, "important");
    });

    document.querySelectorAll("main .text-muted").forEach(function (text) {
        text.style.setProperty("color", theme.muted, "important");
    });

    document.querySelectorAll("main .btn-outline-dark").forEach(function (button) {
        button.style.color = theme.text;
        button.style.borderColor = theme.text;
    });
}

function changeColors() {
    themeIndex = (themeIndex + 1) % themes.length;
    applyTheme(themes[themeIndex]);
    showStatus("Colors: " + themes[themeIndex].name);
}


// ---------- Картинки ----------

let images = [
    { src: "img/about-team.jpg",  alt: "JALGALL team" },
    { src: "img/detail-main.jpg", alt: "Living room of an apartment" },
    { src: "img/detail-2.jpg",    alt: "Apartment interior" },
    { src: "img/detail-3.jpg",    alt: "Apartment interior detail" }
];
let imageIndex = 0;

function changeImage() {
    imageIndex = (imageIndex + 1) % images.length;
    aboutImage.src = images[imageIndex].src;
    aboutImage.alt = images[imageIndex].alt;
    showStatus("Image: " + images[imageIndex].src);
}


// ---------- Сброс ----------

function resetStyles() {
    document.body.style.fontFamily = "";
    document.body.style.backgroundColor = "#F4F0E8";
    document.body.style.color = "#293747";

    // removeProperty убирает наш стиль, элемент снова берёт стиль из Bootstrap
    document.querySelectorAll("main .bg-white").forEach(function (section) {
        section.style.removeProperty("background-color");
    });
    document.querySelectorAll("main .card, main .accordion-item, main .accordion-button").forEach(function (box) {
        box.style.removeProperty("background-color");
        box.style.removeProperty("color");
    });
    document.querySelectorAll("main h1, main h2, main h5, main .text-warning, main .text-muted").forEach(function (element) {
        element.style.removeProperty("color");
    });
    document.querySelectorAll("main .btn-outline-dark").forEach(function (button) {
        button.style.removeProperty("color");
        button.style.removeProperty("border-color");
    });

    aboutImage.src = images[0].src;
    aboutImage.alt = images[0].alt;

    fontIndex = -1;
    themeIndex = -1;
    imageIndex = 0;
    showStatus("Original style restored");
}
