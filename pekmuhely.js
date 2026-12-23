// ======================
// PÉKMŰHELY - JEGYZETEK
// ======================

// Ide kerülnek majd a mentett jegyzetek
let notes = JSON.parse(
    localStorage.getItem("pekmuhelyNotes")
) || [];
// ======================
// JEGYZETEK MENTÉSE
// ======================

function saveNotes() {
    localStorage.setItem(
        "pekmuhelyNotes",
        JSON.stringify(notes)
    );
}

// Jegyzetek helye
const notesContainer =
    document.getElementById("notesContainer");

// ======================
// JEGYZETEK MEGJELENÍTÉSE
// ======================

function renderNotes() {

    notesContainer.innerHTML = "";

    notes.forEach(note => {

        const card = document.createElement("details");

        card.className = "recipe-card";
card.draggable = true;
card.dataset.id = note.id;
        card.innerHTML = `
            <summary>
                ☰ 📖 ${note.title}
            </summary>

<div class="recipe-content">
    ${note.content}
</div>

<div class="recipe-actions">

    <button
        type="button"
        class="edit-recipe-btn"
        onclick="editNote(${note.id})">
        ✏️ Jegyzet szerkesztése
    </button>

    <button
        type="button"
        class="delete-recipe-btn"
        onclick="deleteNote(${note.id})">
        🗑️ Jegyzet törlése
    </button>

</div>
        `;

        notesContainer.appendChild(card);

    });
}



// Első megjelenítés
renderNotes();
// ======================
// ÚJ JEGYZET LÉTREHOZÁSA
// ======================

const newNoteBtn =
    document.getElementById("newNoteBtn");

if (newNoteBtn) {

    newNoteBtn.addEventListener("click", () => {

        const newNote = {
            id: Date.now(),
            title: "Új jegyzet",
            content: ""
        };

notes.push(newNote);

saveNotes();

renderNotes();

        // Az új kártya automatikusan kinyílik
        const cards =
            notesContainer.querySelectorAll(".recipe-card");

        const lastCard = cards[cards.length - 1];

        if (lastCard) {
            lastCard.open = true;
        }

    });

}
// ======================
// JEGYZET TÖRLÉSE
// ======================

function deleteNote(noteId) {

    const note = notes.find(
        n => n.id === noteId
    );

    if (!note) return;

    const confirmed = confirm(
        `"${note.title}" törlése?`
    );

    if (!confirmed) return;

    notes = notes.filter(
        n => n.id !== noteId
    );

    saveNotes();
    renderNotes();
}
// ======================
// MEGLÉVŐ JEGYZET SZERKESZTÉSE
// ======================

function editNote(noteId) {

    // Eltároljuk, melyik jegyzetet szerkesztjük
    sessionStorage.setItem(
        "editingNoteId",
        noteId
    );

    // Megnyitjuk a szerkesztőoldalt
    window.location.href =
        "pekmuhely-szerkeszto.html";
}
// ======================
// JEGYZETEK FOGD ÉS VIDD
// ======================

let draggedNoteId = null;

// Húzás kezdete
notesContainer.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".recipe-card");

    if (!card) return;

    draggedNoteId = Number(card.dataset.id);
    event.dataTransfer.effectAllowed = "move";
});

// Lerakás engedélyezése
notesContainer.addEventListener("dragover", (event) => {
    const card = event.target.closest(".recipe-card");

    if (!card || draggedNoteId === null) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
});

// Jegyzet áthelyezése
notesContainer.addEventListener("drop", (event) => {
    event.preventDefault();

    const targetCard = event.target.closest(".recipe-card");

    if (!targetCard || draggedNoteId === null) return;

    const targetId = Number(targetCard.dataset.id);

    if (targetId === draggedNoteId) return;

    const fromIndex = notes.findIndex(
        note => note.id === draggedNoteId
    );

    const toIndex = notes.findIndex(
        note => note.id === targetId
    );

    if (fromIndex === -1 || toIndex === -1) return;

    const [movedNote] = notes.splice(fromIndex, 1);

    notes.splice(toIndex, 0, movedNote);

    // Új sorrend mentése
    saveNotes();

    // Kártyák újrarajzolása
    renderNotes();

    draggedNoteId = null;
});

// Húzás befejezése
notesContainer.addEventListener("dragend", () => {
    draggedNoteId = null;
});