// ==========================================
// BHARAT SEARCH - MAIN JAVASCRIPT
// ==========================================

const searchBox = document.getElementById("searchBox");

// SMART SUGGESTIONS
const suggestionWords = [
    "Artificial Intelligence",
    "India",
    "Technology",
    "Science",
    "Space",
    "Education",
    "Computer",
    "Programming",
    "Python",
    "Latest News",
    "ISRO",
    "Bharat AI",
    "World News",
    "Mobile Technology",
    "History of India"
];


// ==========================================
// SHOW SEARCH SUGGESTIONS
// ==========================================

function showSuggestions() {

    if (!searchBox) return;

    const oldBox = document.getElementById("suggestionBox");

    if (oldBox) {
        oldBox.remove();
    }

    const value = searchBox.value.trim().toLowerCase();

    if (!value) return;

    const matches = suggestionWords.filter(word =>
        word.toLowerCase().includes(value)
    );

    if (matches.length === 0) return;

    const box = document.createElement("div");

    box.id = "suggestionBox";

    box.style.background = "#173c56";
    box.style.color = "white";
    box.style.maxWidth = "650px";
    box.style.margin = "10px auto";
    box.style.borderRadius = "12px";
    box.style.padding = "10px";

    matches.forEach(word => {

        const item = document.createElement("div");

        item.textContent = "🔍 " + word;

        item.style.padding = "12px";
        item.style.cursor = "pointer";

        item.onclick = function () {

            searchBox.value = word;

            box.remove();

            searchBharat();

        };

        box.appendChild(item);

    });

    searchBox.parentElement.insertAdjacentElement(
        "afterend",
        box
    );

}


// ==========================================
// SEARCH BOX EVENT
// ==========================================

if (searchBox) {

    searchBox.addEventListener(
        "input",
        showSuggestions
    );

}


// ==========================================
// MAIN SEARCH
// ==========================================

function searchBharat() {

    if (!searchBox) {
        alert("Search box not found!");
        return;
    }

    const query = searchBox.value.trim();

    if (query === "") {

        alert("Please enter something to search!");

        searchBox.focus();

        return;

    }

    saveHistory(query);

    window.location.href =
        "results.html?q=" + encodeURIComponent(query);

}


// ==========================================
// CATEGORY SEARCH
// ==========================================

function searchCategory(category) {

    if (!searchBox) {
        alert("Search box not found!");
        return;
    }

    const query = searchBox.value.trim();

    if (query === "") {

        alert("Please enter something to search!");

        searchBox.focus();

        return;

    }

    saveHistory(query);

    window.location.href =
        "results.html?q=" +
        encodeURIComponent(query) +
        "&type=" +
        encodeURIComponent(category);

}


// ==========================================
// SAVE SEARCH HISTORY
// ==========================================

function saveHistory(query) {

    let history = [];

    try {

        history = JSON.parse(
            localStorage.getItem("bharatHistory") || "[]"
        );

    } catch (error) {

        history = [];

    }

    history = history.filter(
        item => item !== query
    );

    history.unshift(query);

    history = history.slice(0, 10);

    localStorage.setItem(
        "bharatHistory",
        JSON.stringify(history)
    );

    showHistory();

}


// ==========================================
// SHOW RECENT SEARCHES
// ==========================================

function showHistory() {

    const historyList =
        document.getElementById("historyList");

    if (!historyList) return;

    let history = [];

    try {

        history = JSON.parse(
            localStorage.getItem("bharatHistory") || "[]"
        );

    } catch (error) {

        history = [];

    }

    historyList.innerHTML = "";

    history.forEach(item => {

        const button = document.createElement("button");

        button.textContent = "🔍 " + item;

        button.style.margin = "5px";

        button.onclick = function () {

            if (searchBox) {

                searchBox.value = item;

                searchBharat();

            }

        };

        historyList.appendChild(button);

    });

}


// ==========================================
// CLEAR SEARCH HISTORY
// ==========================================

function clearHistory() {

    localStorage.removeItem("bharatHistory");

    const historyList =
        document.getElementById("historyList");

    if (historyList) {

        historyList.innerHTML = "";

    }

    alert("Search history cleared successfully!");

}


// ==========================================
// PAGE LOAD
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        showHistory();

    }
);
