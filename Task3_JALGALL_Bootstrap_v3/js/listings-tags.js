function printPageTags() {
    let allTags = document.getElementsByTagName("*");

    console.log("Total tags on the page: " + allTags.length);

    for (let i = 0; i < allTags.length; i++) {
        let tagName = allTags[i].tagName.toLowerCase();
        let content = allTags[i].textContent.replace(/\s+/g, " ").trim();
        console.log((i + 1) + ". <" + tagName + "> " + content.slice(0, 60));
    }
}

printPageTags();