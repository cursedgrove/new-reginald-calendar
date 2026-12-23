(() => {
const searchForm = document.querySelector("#mentoring .search-bar");
const searchInput = searchForm.querySelector("input");
const studentList = document.querySelector("#student-list");

// Stop Enter from reloading the page
searchForm.addEventListener("submit", (e) => e.preventDefault());

searchInput.addEventListener("input", () => {
    const text = searchInput.value.trim().toLowerCase();
    studentList.classList.toggle("searching", text !== "");

    for (const card of studentList.children) {
        // The first line of each card is the student's name
        const name = card.firstElementChild.textContent.toLowerCase();
        const match = name.includes(text);

        card.classList.toggle("no-match", !match);

        if (match && text !== "" && !card.querySelector(".checkin-buttons")) {
            addCheckinButtons(card);
        }
    }
});

function addCheckinButtons(card) {
    const buttons = document.createElement("div");
    buttons.className = "checkin-buttons";

    const cameIn = document.createElement("button");
    cameIn.textContent = "Came in";

    const noShow = document.createElement("button");
    noShow.textContent = "Didn't come in";

    const status = document.createElement("p");
    status.className = "checkin-status";

    cameIn.addEventListener("click", (e) => {
        e.stopPropagation();
        status.textContent = "✓ Came in today";
        status.className = "checkin-status came-in";
    });

    noShow.addEventListener("click", (e) => {
        e.stopPropagation();
        status.textContent = "✗ Didn't come in today";
        status.className = "checkin-status no-show";
    });

    buttons.append(cameIn, noShow);
    card.append(buttons, status);
}
})();