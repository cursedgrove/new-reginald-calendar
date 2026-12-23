const loginPage = document.getElementById("login-page");
const app = document.getElementById("app");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const passwordInput = document.getElementById("password");
const showButton = document.getElementById("show-password");

function showApp() {
    loginPage.hidden = true;
    app.hidden = false;
    loadBulletins();
    loadStudents();
}

function hidePassword() {
    passwordInput.type = "password";
    showButton.textContent = "Show";
}

// Already signed in? Skip the login screen
if (savedLogin("token")) showApp();

showButton.addEventListener("click", () => {
    if (passwordInput.type === "text") return hidePassword();
    passwordInput.type = "text";
    showButton.textContent = "Hide";
});

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.textContent = "Checking...";

    try {
        await signIn(
            document.getElementById("username").value.trim(),
            passwordInput.value,
            document.getElementById("remember").checked
        );
        loginForm.reset();
        hidePassword();
        loginError.textContent = "";
        showApp();
    } catch (error) {
        loginError.textContent = error.message;
    }
});

document.getElementById("logout-btn").addEventListener("click", () => {
    clearLogin();
    location.reload();
});