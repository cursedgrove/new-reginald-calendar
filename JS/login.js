const loginPage = document.getElementById("login-page");
const app = document.getElementById("app");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

function showApp() {
    loginPage.hidden = true;
    app.hidden = false;
    loadBulletins(); // the board uses the same sign-in
}

// Already signed in? Skip the login screen
if (localStorage.getItem("token")) showApp();

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "Checking...";

    try {
        await signIn(
            document.getElementById("username").value.trim(),
            document.getElementById("password").value
        );
        loginForm.reset();
        loginError.textContent = "";
        showApp();
    } catch (error) {
        loginError.textContent = error.message;
    }
});

document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("name");
    localStorage.removeItem("token");
    location.reload();
});