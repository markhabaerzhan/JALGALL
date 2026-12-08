function getOwnText(element) {
    let text = "";
    element.childNodes.forEach(function (node) {
        if (node.nodeType === Node.TEXT_NODE) {
            text += node.textContent;
        }
    });
    return text.replace(/\s+/g, " ").trim();
}

function printPageTags() {
    let allTags = document.getElementsByTagName("*");   // "*" = все теги страницы
    let usedTagNames = [];

    console.clear();
    console.log("Page: " + document.title);
    console.log("Total number of tags: " + allTags.length);

    for (let i = 0; i < allTags.length; i++) {
        let tag = allTags[i];
        let tagName = tag.tagName.toLowerCase();
        let content = getOwnText(tag);

        // у тегов без текста показываем атрибуты
        if (tagName === "img") {
            content = "src: " + tag.getAttribute("src") + ", alt: " + tag.alt;
        } else if (tagName === "a" && content === "") {
            content = "href: " + tag.getAttribute("href");
        } else if (tagName === "input") {
            content = "type: " + tag.type + ", placeholder: " + (tag.placeholder || "-");
        } else if (tagName === "link" || tagName === "script") {
            content = tag.getAttribute("href") || tag.getAttribute("src") || content;
        }

        if (content === "") {
            content = "(no text content)";
        }

        console.log((i + 1) + ". <" + tagName + "> " + content);

        if (!usedTagNames.includes(tagName)) {
            usedTagNames.push(tagName);
        }
    }

    console.log("Different tags used on the page (" + usedTagNames.length + "): " + usedTagNames.join(", "));
}

printPageTags();
