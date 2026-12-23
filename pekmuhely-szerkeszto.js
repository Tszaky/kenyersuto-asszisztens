// ======================
// PÉKMŰHELY SZÖVEGSZERKESZTŐ
// ======================

function formatNote(command) {

    const editor =
        document.getElementById("noteEditor");

    editor.focus();

    document.execCommand(
        command,
        false,
        null
    );
}
// ======================
// JEGYZET BETÖLTÉSE ÉS MENTÉSE
// ======================

const noteTitleInput =
    document.getElementById("noteTitle");

const noteEditor =
    document.getElementById("noteEditor");

const saveNoteBtn =
    document.getElementById("saveNoteBtn");

// Mentett jegyzetek betöltése
let notes = JSON.parse(
    localStorage.getItem("pekmuhelyNotes")
) || [];

// Szerkesztendő jegyzet azonosítója
const editingNoteId = Number(
    sessionStorage.getItem("editingNoteId")
);

// Meglévő jegyzet betöltése
const editingNote = notes.find(
    note => note.id === editingNoteId
);

if (editingNote) {
    noteTitleInput.value = editingNote.title;
    noteEditor.innerHTML = editingNote.content;
}

// ======================
// MENTÉS GOMB
// ======================

saveNoteBtn.addEventListener("click", () => {

    const title = noteTitleInput.value.trim();

    if (!title) {
        alert("Adj címet a jegyzetnek!");
        return;
    }

    const content = noteEditor.innerHTML;

    if (editingNote) {

        // Meglévő jegyzet módosítása
        editingNote.title = title;
        editingNote.content = content;

    } else {

        // Új jegyzet létrehozása
        notes.push({
            id: Date.now(),
            title: title,
            content: content
        });

    }

    // Mentés
    localStorage.setItem(
        "pekmuhelyNotes",
        JSON.stringify(notes)
    );

    // Szerkesztési állapot törlése
    sessionStorage.removeItem("editingNoteId");

    // Vissza a Pékműhelyhez
    window.location.href = "pekmuhely.html";

});
// ======================
// PÉKMŰHELY - KÉPVÁLASZTÁS
// ======================

const insertImageBtn =
    document.getElementById("insertImageBtn");

const noteImageInput =
    document.getElementById("noteImageInput");

// Képválasztó megnyitása
insertImageBtn.addEventListener("click", () => {

    noteImageInput.click();

});
// ======================
// KÉP BESZÚRÁSA A JEGYZETBE
// ======================

noteImageInput.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (!file) return;

    // Csak képfájlt fogadunk el
    if (!file.type.startsWith("image/")) {
        alert("Kérlek, képfájlt válassz!");
        return;
    }

    compressNoteImage(file, (compressedData) => {

        const img = document.createElement("img");

        img.src = compressedData;

img.style.width = "350px";
img.style.maxWidth = "50%";
img.style.height = "auto";

img.style.float = "right";
img.style.margin = "10px 0 15px 10px";

img.style.borderRadius = "10px";

        // Kép beszúrása a szerkesztőbe
        noteEditor.appendChild(img);

        // Új sor a kép után
        const paragraph = document.createElement("p");
        paragraph.appendChild(document.createElement("br"));

noteEditor.appendChild(paragraph);
noteImageInput.value = "";
});
});
// ======================
// KÉPEK MÉRETÉNEK CSÖKKENTÉSE
// ======================

function compressNoteImage(file, callback) {

    const image = new Image();

    const reader = new FileReader();

    reader.onload = event => {

        image.onload = () => {

            const maxSize = 1200;

            let width = image.width;
            let height = image.height;

            if (width > maxSize || height > maxSize) {

                const ratio = Math.min(
                    maxSize / width,
                    maxSize / height
                );

                width = Math.round(width * ratio);
                height = Math.round(height * ratio);
            }

            const canvas = document.createElement("canvas");

            canvas.width = width;
            canvas.height = height;

            const context = canvas.getContext("2d");

            context.drawImage(image, 0, 0, width, height);

            const compressedData = canvas.toDataURL(
                "image/jpeg",
                0.75
            );

            callback(compressedData);
        };

        image.src = event.target.result;
    };

    reader.readAsDataURL(file);
}