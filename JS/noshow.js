(() => {
    const button = document.querySelector(".noshow-button");
    const menu = document.querySelector(".noshow-menu");
    if (!button || !menu) return;

    function setOpen(open) {
        menu.hidden = !open;
        button.setAttribute("aria-expanded", open);
    }

    // Open or close the menu
    button.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(menu.hidden);
    });

    // Pick a reason
    menu.addEventListener("click", (e) => {
        const item = e.target.closest("[data-reason]");
        if (!item) return;
        setOpen(false);

        const reason = item.dataset.reason;
        const period = document.querySelector("#students").value;
        console.log("Didn't come in:", reason, "period", period);

        // Other files can listen for this to save it
        document.dispatchEvent(new CustomEvent("no-show", { detail: { reason, period } }));
    });

    // Close when clicking anywhere else, or pressing Escape
    document.addEventListener("click", (e) => {
        if (!menu.hidden && !menu.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
    });
})();