const TEAM_URL = "https://script.google.com/macros/s/AKfycbyGt8Af9xWg4pP5C6swmUJ6djILd_rQATSQgdsoHuOOicD5QsBpzU3KiCX0ar_Idb99/exec";

// Send a request to the team script
async function askScript(body) {
    const response = await fetch(TEAM_URL, {
        method: "POST",
        body: JSON.stringify(body)
    });
    const result = await response.json();
    if (result.error) throw new Error(result.error);
    return result;
}

// Sign in and keep the key the script gives back
function savedLogin(key) {
    return sessionStorage.getItem(key) || localStorage.getItem(key);
}

function clearLogin() {
    for (const place of [sessionStorage, localStorage]) {
        place.removeItem("name");
        place.removeItem("token");
    }
}

async function signIn(name, password, remember) {
    const result = await askScript({
        action: "login", name: name, passcode: password, device: "Reginald rewrite"
    });
    clearLogin();
    const place = remember ? localStorage : sessionStorage;
    place.setItem("name", result.name);
    place.setItem("token", result.token);
}

// Is this post for the current month?
function isForNow(post) {
    const month = new Date().getMonth() + 1;
    const when = String(post.when || "all");
    return when === "all" ||
        (when === "fall" && month >= 8) ||
        (when === "spring" && month <= 5) ||
        Number(when) === month;
}

function fillList(id, posts) {
    const list = document.getElementById(id);
    list.innerHTML = "";
    list.previousElementSibling.hidden = posts.length === 0; // hide empty headings

    for (const post of posts) {
        const li = document.createElement("li");
        li.textContent = post.text;

        const grades = document.createElement("span");
        grades.className = "bulletin-date"; // the small gray text
        grades.textContent = (post.grades || []).map(g => g + "th").join(", ");

        li.append(grades);
        list.append(li);
    }
}

const boardLogin = document.getElementById("board-login");
const boardMessage = document.getElementById("bulletin-message");

document.getElementById("bulletin-title").textContent =
    "Bulletin board · " + new Date().toLocaleString("en-US", { month: "long" });

async function loadBulletins() {
    boardMessage.textContent = "Loading...";

    try {
        const result = await askScript({
            action: "board-get",
            name: localStorage.getItem("name"),
            token: localStorage.getItem("token")
        });
        const posts = (result.items || []).filter(isForNow);
        fillList("bulletin-list", posts.filter(p => p.kind === "remind"));
        fillList("bulletin-questions", posts.filter(p => p.kind === "ask"));
        boardMessage.textContent = posts.length ? "" : "Nothing posted this month";
    } catch (error) {
        console.error("Bulletin board error:", error);
        boardMessage.textContent = "Couldn't load: " + error.message;
    }
}