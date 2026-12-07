function saveSearch(query) {
    let history = JSON.parse(localStorage.getItem("bharatHistory")) || [];

    history = history.filter(item => item !== query);
    history.unshift(query);
    history = history.slice(0, 10);

    localStorage.setItem("bharatHistory", JSON.stringify(history));
}

function searchBharat() {
    let query = document.getElementById("searchBox").value.trim();

    if (query === "") {
        alert("Please enter something to search!");
        return;
    }

    saveSearch(query);

    window.location.href =
        "results.html?q=" + encodeURIComponent(query);
}

function searchCategory(type) {
    let query = document.getElementById("searchBox").value.trim();

    if (query === "") {
        alert("Please enter something to search!");
        return;
    }

    saveSearch(query);

    window.location.href =
        "results.html?q=" + encodeURIComponent(query) + "&type=" + type;
}

function showHistory() {
    let history = JSON.parse(localStorage.getItem("bharatHistory")) || [];

    const historyList = document.getElementById("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    history.forEach(item => {
        const row = document.createElement("div");

        row.style.margin = "10px";

        const searchButton = document.createElement("button");
        searchButton.innerText = "🔍 " + item;

        searchButton.onclick = function() {
            window.location.href =
                "results.html?q=" + encodeURIComponent(item);
        };

        const deleteButton = document.createElement("button");
        deleteButton.innerText = "❌";
        deleteButton.style.marginLeft = "8px";

        deleteButton.onclick = function() {
            deleteHistoryItem(item);
        };

        row.appendChild(searchButton);
        row.appendChild(deleteButton);

        historyList.appendChild(row);
    });
}

function deleteHistoryItem(query) {
    let history = JSON.parse(localStorage.getItem("bharatHistory")) || [];

    history = history.filter(item => item !== query);

    localStorage.setItem("bharatHistory", JSON.stringify(history));

    showHistory();
}

function clearHistory() {
    localStorage.removeItem("bharatHistory");
    showHistory();
}

showHistory();