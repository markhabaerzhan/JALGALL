// TASK 4: изменить шрифт, цвета и картинку на странице About

let fonts = ["Georgia", "Courier New", "Trebuchet MS", "Comic Sans MS"];
let backgrounds = ["#E8EEF4", "#EAF2E3", "#F6E7E7"];   // светлые фоны
let headingColors = ["#1F4E79", "#2F5D3A", "#8B2E2E"];  // цвета заголовков
let images = ["img/detail-main.jpg", "img/detail-2.jpg", "img/detail-3.jpg"];

let fontNumber = 0;
let colorNumber = 0;
let imageNumber = 0;


// Шрифт
function changeFont() {
  document.body.style.fontFamily = fonts[fontNumber];

  fontNumber = fontNumber + 1;
  if (fontNumber === fonts.length) {   // дошли до конца — начинаем сначала
    fontNumber = 0;
  }
}

// Цвета: фон страницы и цвет заголовков
function changeColors() {
  document.body.style.backgroundColor = backgrounds[colorNumber];

  let headings = document.querySelectorAll("h1, h2");
  for (let i = 0; i < headings.length; i++) {
    headings[i].style.color = headingColors[colorNumber];
  }

  colorNumber = colorNumber + 1;
  if (colorNumber === backgrounds.length) {
    colorNumber = 0;
  }
}

// Картинка
function changeImage() {
  document.getElementById("aboutImage").src = images[imageNumber];

  imageNumber = imageNumber + 1;
  if (imageNumber === images.length) {
    imageNumber = 0;
  }
}

// Вернуть всё как было
function resetStyles() {
  document.body.style.fontFamily = "";
  document.body.style.backgroundColor = "#F4F0E8";

  let headings = document.querySelectorAll("h1, h2");
  for (let i = 0; i < headings.length; i++) {
    headings[i].style.color = "";
  }

  document.getElementById("aboutImage").src = "img/about-team.jpg";

  fontNumber = 0;
  colorNumber = 0;
  imageNumber = 0;
}
