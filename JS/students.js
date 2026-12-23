let allStudents = [];

const studentList = document.getElementById("student-list");
const studentMessage = document.getElementById("student-message");
const studentSearch = document.querySelector("#mentoring .search-bar input");

const cleanName = (name) => String(name).trim().toLowerCase();

async function loadStudents() {
    studentMessage.textContent = "Loading students...";

    try {
        const data = await askScript({
            action: "my-data",
            name: localStorage.getItem("name"),
            token: localStorage.getItem("token")
        });

        // Find the last day each student came in
        const lastSeen = {};
        for (const call of data.calls || []) {
            if (!/^came/i.test(call.result)) continue;
            const key = cleanName(call.student);
            if (!lastSeen[key] || call.date > lastSeen[key]) lastSeen[key] = call.date;
        }

        allStudents = (data.students || [])
            .filter(s => s.active !== false)
            .map(s => ({ ...s, lastSeen: lastSeen[cleanName(s.name)] || "" }))
            .sort((a, b) => a.name.localeCompare(b.name));

        // Group the pull-outs by day for the calendar
        pullOuts = {};
        for (const call of data.calls || []) {
            (pullOuts[call.date] ||= []).push(call);
        }
        for (const day of Object.values(pullOuts)) {
            day.sort((a, b) => String(a.time).localeCompare(String(b.time)));
        }
        renderCalendar();

        showStudents();
        loadIds();
    } catch (error) {
        console.error("Students error:", error);
        studentMessage.textContent = "Couldn't load students: " + error.message;
    }
}

function showStudents() {
    const search = cleanName(studentSearch.value);
    const matches = allStudents.filter(s => cleanName(s.name).includes(search));

    studentList.innerHTML = "";
    studentMessage.textContent = matches.length
        ? matches.length + (matches.length === 1 ? " student" : " students")
        : "No students found";

    for (const student of matches) {
        const card = document.createElement("div");
        card.className = "student-card";

        const name = document.createElement("b");
        name.textContent = student.name;

        const info = document.createElement("span");
        info.textContent = [
            student.grade && "Grade " + student.grade,
            student.period && "Period " + student.period
        ].filter(Boolean).join(" · ");

        const seen = document.createElement("span");
        seen.textContent = student.lastSeen
            ? "Last came in " + new Date(student.lastSeen + "T12:00")
                .toLocaleDateString("en-US", { month: "short", day: "numeric" })
            : "Hasn't come in yet";

        const idLine = document.createElement("span");
        idLine.className = "student-id";
        idLine.textContent = student.idnum ? "ID " + student.idnum : "No ID";
        
        card.dataset.id = student.idnum || "";
        card.append(name, info, seen, idLine);
        studentList.append(card);
    }
}

// Filter while you type
studentSearch.addEventListener("input", showStudents);


// Read student IDs off the mentor planner (they aren't in my-data)
const nameWords = (name) =>
    cleanName(name).replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean);

async function loadIds() {
    try {
        const planner = await askScript({
            action: "planner-live",
            name: localStorage.getItem("name"),
            token: localStorage.getItem("token")
        });

        // Rebuild each tab into rows: rows[row][column] = value
        const roster = [];
        for (const tab of planner.tabs || []) {
            const rows = {};
            for (const [row, col, , value] of tab.cells || []) {
                (rows[row] ||= {})[col] = String(value ?? "").trim();
            }

            // An ID is a 5–8 digit number; the name is in the 3 columns before it
            for (const cols of Object.values(rows)) {
                for (const [col, value] of Object.entries(cols)) {
                    if (!/^\d{5,8}$/.test(value)) continue;
                    const c = Number(col);
                    const name = [cols[c - 3], cols[c - 2], cols[c - 1]]
                        .filter(v => v && /[a-z]/i.test(v))
                        .join(" ");
                    const words = nameWords(name);
                    if (words.length >= 2) roster.push({ words, id: value });
                }
            }
        }

        // Match by name: every word of the roster name must be in the student's name
        let found = 0;
        for (const student of allStudents) {
            if (student.idnum) continue;
            const words = nameWords(student.name);
            const hit = roster.find(r => r.words.every(w => words.includes(w)));
            if (hit) {
                student.idnum = hit.id;
                found++;
            }
        }

        console.log(`IDs: matched ${found} of ${allStudents.length} students`);
        if (found) showStudents();

        // Let Quick IDs know the IDs are ready
        document.dispatchEvent(new Event("ids-loaded"));
    } catch (error) {
        console.error("ID error:", error);
    }
}