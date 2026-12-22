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

function renderCalendar() {
    const year = current.getFullYear();
    const month = current.getMonth();

    monthYearEl.textContent = current.toLocaleString('default', {
        month: 'long', year: 'numeric'
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    datesEl.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
        datesEl.appendChild(document.createElement('div'));
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div');
        cell.className = 'date';
        cell.textContent = d;
        if (d === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            cell.classList.add('today');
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