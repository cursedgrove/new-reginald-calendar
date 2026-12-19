// ===== Elements =====
const loginPage = document.getElementById('login-page');
const app = document.getElementById('app');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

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

// ===== Login / logout =====
function showApp() {
    loginPage.hidden = true;
    app.hidden = false;
}

function showLogin() {
    loginPage.hidden = false;
    app.hidden = true;
}

// Stay logged in if the page is refreshed
if (sessionStorage.getItem('loggedIn') === 'true') {
    showApp();
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); // stops the page from reloading

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Placeholder check only
    if (username === 'admin' && password === 'test123') {
        sessionStorage.setItem('loggedIn', 'true');
        loginError.textContent = '';
        showApp();
    } else {
        loginError.textContent = 'Wrong username or password';
    }
});

logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('loggedIn');
    showLogin();
});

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