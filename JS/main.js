// ===== Page switching =====
function showPage(pageId, tabTitle) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }

    document.title = tabTitle;

    // remember which tab is open
    localStorage.setItem('currentPage', JSON.stringify({ pageId, tabTitle }));
}

// ===== Restore last tab =====
const saved = JSON.parse(localStorage.getItem('currentPage'));
if (saved && document.getElementById(saved.pageId)) {
    showPage(saved.pageId, saved.tabTitle);
}

// ===== Calendar =====
const monthYearEl = document.querySelector('.monthYear');
const datesEl = document.getElementById('dates');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let current = new Date();
current.setDate(1); // start on the 1st so the arrows never skip a month
let pullOuts = {}; // filled in by students.js, grouped by date

// "13:27" -> "1:27pm"
function niceTime(time) {
    if (!time) return "";
    const [hour, minute] = time.split(":").map(Number);
    const mins = minute ? ":" + String(minute).padStart(2, "0") : "";
    return (hour % 12 || 12) + mins + (hour < 12 ? "am" : "pm");
}

function makeChip(call) {
    const chip = document.createElement("div");
    chip.className = /^came/i.test(call.result) ? "chip came-in" : "chip no-show";
    chip.textContent = niceTime(call.time) + " " + call.student;
    chip.title = call.student + " · " + call.result; // shows when you hover
    return chip;
}

function renderCalendar() {
    const year = current.getFullYear();
    const month = current.getMonth();
    const today = new Date();
    const maxChips = 4;

    monthYearEl.textContent = current.toLocaleString("default", {
        month: "long", year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    datesEl.innerHTML = "";

    // Blank boxes before the 1st
    for (let i = 0; i < firstDay; i++) {
        datesEl.appendChild(document.createElement("div"));
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement("div");
        cell.className = "date";
        cell.textContent = d;
        if (d === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            cell.classList.add("today");
        }

        // Dates in the data look like 2026-12-04
        const key = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
        const calls = pullOuts[key] || [];
        calls.slice(0, maxChips).forEach(call => cell.append(makeChip(call)));

        // Too many to fit? Add a button that opens the day popup
        if (calls.length > maxChips) {
            const more = document.createElement("button");
            more.className = "more-button";
            more.textContent = "+" + (calls.length - maxChips) + " more";
            more.addEventListener("click", () => openDay(new Date(year, month, d), calls));
            cell.append(more);
        }

        datesEl.appendChild(cell);
    }
}

prevBtn.addEventListener('click', () => {
    current.setMonth(current.getMonth() - 1);
    renderCalendar();
});

nextBtn.addEventListener('click', () => {
    current.setMonth(current.getMonth() + 1);
    renderCalendar();
});

renderCalendar();

// ===== Side panel =====
document.querySelector(".side-panel-toggle").addEventListener("click", () => {
    document.querySelector(".wrapper").classList.toggle("side-panel-open");
});

// ===== Search bars: don't reload the page on Enter =====
document.querySelectorAll(".search-bar").forEach(form => {
    form.addEventListener("submit", (e) => e.preventDefault());
});

// ===== Day popup =====
const dayPopup = document.getElementById("day-popup");

function openDay(date, calls) {
    document.getElementById("day-popup-name").textContent =
        date.toLocaleDateString("en-US", { weekday: "short" });
    document.getElementById("day-popup-number").textContent = date.getDate();
    document.getElementById("day-popup-list").replaceChildren(...calls.map(makeChip));
    dayPopup.showModal();
}

document.getElementById("day-close").addEventListener("click", () => dayPopup.close());

// Clicking outside the box closes it too
dayPopup.addEventListener("click", (e) => {
    if (e.target === dayPopup) dayPopup.close();
});