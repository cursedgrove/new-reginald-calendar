(() => {
    const KEY = "reginald.quickIds";
    const box = document.querySelector("#quick-ids");
    if (!box) return;

    box.innerHTML = `
        <div class="qi-head">
            <h4>Quick IDs</h4>
            <span>
                <button type="button" class="qi-link" id="qi-copy-all">Copy all</button>
                <button type="button" class="qi-link" id="qi-clear">Clear</button>
            </span>
        </div>
        <input id="qi-search" type="text" placeholder="Find a student" autocomplete="off">
        <div id="qi-results"></div>
        <div id="qi-pins"></div>
        <p id="qi-status" role="status"></p>`;

    const search = box.querySelector("#qi-search");
    const results = box.querySelector("#qi-results");
    const pinsEl = box.querySelector("#qi-pins");
    const status = box.querySelector("#qi-status");
    const copyAllBtn = box.querySelector("#qi-copy-all");
    const clearBtn = box.querySelector("#qi-clear");

    let hits = [];
    let on = 0;

    // ---- Where the students come from: the cards students.js builds ----
    function getStudents() {
        return [...document.querySelectorAll("#student-list > *")].map((card) => ({
            name: card.firstElementChild.textContent.trim(),
            id: card.dataset.id || ""
        }));
    }

    // ---- Saved pins (this computer only) ----
    function getPins() {
        try {
            const list = JSON.parse(localStorage.getItem(KEY) || "[]");
            return Array.isArray(list) ? list : [];
        } catch {
            return [];
        }
    }

    function setPins(list) {
        try {
            localStorage.setItem(KEY, JSON.stringify(list.slice(0, 40)));
        } catch {
            /* storage blocked: pins just won't stick */
        }
    }

    // ---- Copying ----
    async function copy(text, message) {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const t = document.createElement("textarea");
            t.value = text;
            document.body.appendChild(t);
            t.select();
            try { document.execCommand("copy"); } catch { /* nothing else to try */ }
            t.remove();
        }
        flash(message);
    }

    let flashTimer;
    function flash(message) {
        status.textContent = message;
        clearTimeout(flashTimer);
        flashTimer = setTimeout(() => (status.textContent = ""), 2500);
    }

    // ---- Pinned list ----
    function renderPins() {
        const pins = getPins();
        const students = getStudents();

        // Fill in an ID if the student got one after being pinned
        for (const p of pins) {
            if (!p.id) {
                const s = students.find((x) => x.name.toLowerCase() === p.name.toLowerCase());
                if (s && s.id) p.id = s.id;
            }
        }

        pinsEl.replaceChildren();
        pins.forEach((p, i) => {
            const row = document.createElement("div");
            row.className = "qi-row";

            const name = document.createElement("span");
            name.className = "qi-name";
            name.textContent = p.name;
            name.title = p.name;

            let idPart;
            if (p.id) {
                idPart = document.createElement("button");
                idPart.type = "button";
                idPart.className = "qi-id";
                idPart.textContent = p.id;
                idPart.title = "Copy";
                idPart.onclick = () => copy(p.id, "Copied " + p.id);
            } else {
                idPart = document.createElement("span");
                idPart.className = "qi-noid";
                idPart.textContent = "no ID";
            }

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "qi-remove";
            remove.textContent = "✕";
            remove.title = "Remove";
            remove.onclick = () => {
                const list = getPins();
                list.splice(i, 1);
                setPins(list);
                renderPins();
            };

            row.append(name, idPart, remove);
            pinsEl.append(row);
        });

        copyAllBtn.hidden = !pins.some((p) => p.id);
        clearBtn.hidden = pins.length === 0;
    }

    function pin(student) {
        const list = getPins().filter((p) => p.name.toLowerCase() !== student.name.toLowerCase());
        list.unshift({ name: student.name, id: student.id });
        setPins(list);
        renderPins();
    }

    // ---- Search ----
    function showResults() {
        const t = search.value.trim().toLowerCase();
        hits = t.length < 2
            ? []
            : getStudents()
                .filter((s) => s.name.toLowerCase().includes(t) || s.id.includes(t))
                .slice(0, 8);
        on = 0;

        results.replaceChildren();
        if (t.length >= 2 && !hits.length) {
            const none = document.createElement("div");
            none.className = "qi-none";
            none.textContent = "No match";
            results.append(none);
            return;
        }

        hits.forEach((s, i) => {
            const item = document.createElement("div");
            item.className = "qi-hit" + (i === on ? " on" : "");
            item.textContent = s.name + (s.id ? "  ·  " + s.id : "");
            item.onmousedown = (e) => {
                e.preventDefault();
                pick(s);
            };
            results.append(item);
        });
    }

    function pick(student) {
        if (!student) return;
        search.value = "";
        results.replaceChildren();
        pin(student);
        if (student.id) copy(student.id, "Copied " + student.id);
        else flash("No ID for " + student.name);
    }

    search.addEventListener("input", showResults);

    search.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            pick(hits[on]);
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!hits.length) return;
            on = (on + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length;
            results.querySelectorAll(".qi-hit").forEach((d, i) => d.classList.toggle("on", i === on));
        } else if (e.key === "Escape") {
            search.value = "";
            showResults();
        }
    });

    // ---- Copy all / Clear ----
    copyAllBtn.onclick = () => {
        const ids = getPins().map((p) => p.id).filter(Boolean);
        copy(ids.join("\n"), `Copied ${ids.length} ID${ids.length === 1 ? "" : "s"}, one per line`);
    };

    clearBtn.onclick = () => {
        setPins([]);
        renderPins();
    };

    renderPins();
})();