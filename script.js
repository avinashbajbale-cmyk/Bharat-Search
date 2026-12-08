```javascript
// Bharat Search Smart Search

const searchBox = document.getElementById("searchBox");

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
    "Bharat AI"
];

function showSuggestions() {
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

    searchBox.parentElement.insertAdjacentElement("afterend", box);
}

if (searchBox) {
    searchBox.addEventListener("input", showSuggestions);
}

function searchBharat() {
    const query = searchBox.value.trim();

    if (!query) {
        alert("Please enter something to search!");
        return;
    }

    saveHistory(query);

    window.location.href =
        "/results.html?q=" + encodeURIComponent(query);
}

function searchCategory(category) {
    const query = searchBox.value.trim();

    if (!query) {
        alert("Please enter something to search!");
        return;
    }

    saveHistory(query);

    window.location.href =
        "/results.html?q=" + encodeURIComponent(query) +
        "&type=" + encodeURIComponent(category);
}

function saveHistory(query) {
    let history = JSON.parse(
        localStorage.getItem("bharatHistory") || "[]"
    );

    history = history.filter(item => item !== query);
    history.unshift(query);

    history = history.slice(0, 10);

    localStorage.setItem(
        "bharatHistory",
        JSON.stringify(history)
    );
}

function showHistory() {
    const historyList = document.getElementById("historyList");

    if (!historyList) return;

    const history = JSON.parse(
        localStorage.getItem("bharatHistory") || "[]"
    );

    historyList.innerHTML = "";

    history.forEach(item => {
        const button = document.createElement("button");

        button.textContent = item;
        button.style.margin = "5px";

        button.onclick = function () {
            searchBox.value = item;
            searchBharat();
        };

        historyList.appendChild(button);
    });
}

function clearHistory() {
    localStorage.removeItem("bharatHistory");
    showHistory();
}

showHistory();
```
