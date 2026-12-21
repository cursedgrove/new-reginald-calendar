const popup = document.querySelector("#popup");
const result = document.querySelector("#result");
const nameInput = document.querySelector("#student-name");

document.querySelector("#open").addEventListener("click", () => {
    popup.returnValue = "";   // forget the last answer
    nameInput.value = "";     // clear the last name
    result.textContent = "";  // clear the last message
    popup.showModal();
});

popup.addEventListener("close", () => {
    if (popup.returnValue === "add") {
        result.textContent = `${nameInput.value} added.`;
    }
});