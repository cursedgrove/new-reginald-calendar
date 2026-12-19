const loginPage = document.getElementById('login-page');
const app = document.getElementById('app');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

function showPage(pageId, tabTitle) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.classList.remove('active'));

  const selectedPage = document.getElementById(pageId);
  if (selectedPage) {
    selectedPage.classList.add('active');
  }

  document.title = tabTitle;

}

function showApp() {
    loginPage.hidden = true;
    app.hidden = false;
}

// Stay logged in if the page is refreshed
if (sessionStorage.getItem('loggedIn') === 'true') {
    showApp();
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); // stops the page from reloading

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Placeholder check, see the note below
    if (username === 'admin' && password === 'test123') {
        sessionStorage.setItem('loggedIn', 'true');
        showApp();
    } else {
        loginError.textContent = 'Wrong username or password';
    }
});

document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem('loggedIn');
    location.reload();
});