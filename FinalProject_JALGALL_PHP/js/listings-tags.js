// TASK 2: вывести все теги страницы и их содержимое в консоль (F12 -> Console)

function printPageTags() {
  let allTags = document.getElementsByTagName("*");   // "*" — все теги страницы

  console.log("Total tags on the page: " + allTags.length);

  for (let i = 0; i < allTags.length; i++) {
    let tagName = allTags[i].tagName.toLowerCase();
    let content = allTags[i].textContent.replace(/\s+/g, " ").trim();   // убираем лишние пробелы

    console.log((i + 1) + ". <" + tagName + "> " + content.slice(0, 60));   // первые 60 символов
  }
}

printPageTags();   // выводим сразу при открытии страницы
