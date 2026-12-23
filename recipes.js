// ======================
// ALAPÉRTELMEZETT RECEPTEK
// ======================

const defaultRecipes = [
    {
        "id": 1,
        "slideshowImages": [],
        "name": "Rozsos kenyér, gyenge 3 óra alatt",
        "ingredients": [
            {
                "name": "BL80 búzaliszt",
                "amount": 500,
                "isFlour": true
            },
            {
                "name": "Rozsliszt",
                "amount": 125,
                "isFlour": true
            },
            {
                "name": "Só",
                "amount": 15,
                "isFlour": false
            },
            {
                "name": "Friss élesztő",
                "amount": 12.5,
                "isFlour": false
            },
            {
                "name": "2 ek olaj",
                "amount": null,
                "isFlour": false
            },
            {
                "name": "1 közepes méretű burgonya",
                "amount": null,
                "isFlour": false
            }
        ],
        "hydration": 72,
        "workflow": [
    {
        name: "1;Gyúrás, dagasztás",
		type: "manual",
        duration: 10
    },
    {
        name: "2;1.Hajtogatás + Pihentetés",
		type: "timer",
        duration: 32
    },

    {
        name: "3;2.Hajtogatás + Pihentetés",
		type: "timer",
        duration: 32
    },

    {
        name: "4;3.Hajtogatás + Formázás + Szakajtós kelesztés",
		type: "timer",
        duration: 34
    },

    {
        name: "5;Sütés fedett fazékban",
		type: "timer",
        duration: 45
    },

    {
        name: "6;Kivétel fazékból + Sütés rácson",
		type: "baking",
        duration: 10
    },

    {
        name: "Kész",
		type: "baking",
        duration: 0
    }
        ],
        "oven": {
            "preheatMinutes": 30,
            "temperature": 230
        },
        "instructions": "Fogok egy közepes méretű burgonyát, becsomagolom vizes törlőpapírba, és mehet a mikróba 4 percre. \nKimérem a langyosvizet, a keverőtálba. Belemorzsolom az élesztőt. (igen, a vízbe) \nEgy másik tálba kimérem a liszteket, és a sót, beleteszem a tört főtt burgonyát majd összekeverem. \nÖssze öntöm a kettőt a keverőtálba, majd fakanállal összekeverem. Most mehet a gépi munka. Kb. 5 percig kevertetem. \nKiöntöm a lisztezett deszkára, majd körbe gurgatom. Ezután megemelem, és mint az olaszok a pizza tésztát, kinyújtom. De lehet deszkán is. \nA kilós kenyér tésztáját kb. 60x60 cm-re, majd először 3-ba hajtom, majd mindig kicsit visszahúzva, hogy szoros legyen feltekerem, és letakarom konyharuhával. \nJön az első pihentetés, ami ~30perc Ha letelt a 30 perc, jöhet a \nmásodik nyújtás, feltekerés, és pihentetés. Ha megint letelt a 30 perc, jöhet a harmadik nyújtás, de itt már nem csak feltekerem, hanem megformázom a szakajtós kelesztéshez. \nEzután mehet a rizsliszttel kilisztezett szakajtóba. Így pihen további 30 percet. \nSütőedényt tegyük a sütőbe, kapcsoljuk be a sütőnket, és állítsuk 230°c-ra. Edénnyel együtt melegszik. Alsó-felső sütés, légekeverés nélkül. \nHa letelt a harmadik 30 perc, még a szakajtóban beszórom rizsliszttel.(Azért a rizsliszt, mert az nem sül rá) Ráterítem a sütőpapírt, majd megfordítom, így kezembe marad a tészta. \nLeteszem a deszkára, bevágom a tetejét, hogy tudjon rendesen tágulni, aztán a sütőpapír sarkait összefogva, mehet a fazékba. Lespriccelem vízzel, lefedem, és mehet 45 percre a sütőbe.\nHa letelt a 45 perc, kiöntöm a fazékból, lesöpröm róla a rizslisztet, majd még 10 percre mehet vissza a sütőbe. \nKözben egy vágódeszkára két fakanalat fektetek.\nEzekre megy majd a kenyerünk. Így át tudja járni a levegő. Letakarjuk konyharuhával, és hagyjuk kihűlni. (Mondom, hagyjuk kihűlni! Még a csücskét sem!)\nJó étvágyat\n"
    }
];


// ======================
// RECEPTEK BETÖLTÉSE
// ======================

let recipes =
    JSON.parse(
        localStorage.getItem("recipes")
    ) ||
    structuredClone(defaultRecipes);
// ======================
// ALAPRECEPT VÉDELME ÉS SORRENDJE
// ======================

// Az első recept mindig létezzen
if (!recipes.some(recipe => recipe.id === 1)) {
    recipes.unshift(
        structuredClone(defaultRecipes[0])
    );
}

// Az alaprecept mindig legfelül legyen
recipes.sort((a, b) => {
    if (a.id === 1) return -1;
    if (b.id === 1) return 1;
    return 0;
});

// A sorrend mentése
localStorage.setItem(
    "recipes",
    JSON.stringify(recipes)
);

// ======================
// DOM ELEMEK
// ======================

const recipesContainer =
    document.getElementById(
        "recipesContainer"
    );

// ======================
// RECEPT SZERKESZTÉSI ÁLLAPOT
// ======================

// null = jelenleg egyik receptet sem szerkesztjük
let editingRecipeId = null;
// ======================
// RECEPTKÁRTYÁK NYITOTT ÁLLAPOTA
// ======================

const savedOpenRecipes =
    sessionStorage.getItem("openRecipeIds");

let openRecipeIds = savedOpenRecipes !== null
    ? new Set(JSON.parse(savedOpenRecipes).map(Number))
    : new Set([1]);

function saveOpenRecipeIds() {
    sessionStorage.setItem(
        "openRecipeIds",
        JSON.stringify([...openRecipeIds])
    );
}

document.addEventListener("toggle", (event) => {
    const card = event.target;

    if (!card.matches(".recipe-card")) {
        return;
    }

    const recipeId = Number(card.dataset.id);

    if (card.open) {
        openRecipeIds.add(recipeId);
    } else {
        openRecipeIds.delete(recipeId);
    }

    saveOpenRecipeIds();
}, true);
// ======================
// KIVÁLASZTOTT RECEPTFÁJLOK
// ======================

// A mentésre váró képek és PDF-ek
const pendingRecipeFiles = new Map();

// ======================
// ELÉRHETŐ RECEPTFÁJLOK
// ======================

let availableRecipeFiles = {
    images: [],
    pdfs: [],
    bakingImages: []
};
async function loadAvailableRecipeFiles(){

    try {

        const response = await fetch(
            "recept-fajlok.json"
        );

        if(!response.ok){
            throw new Error(
                "A receptfájl-lista nem érhető el."
            );
        }

        availableRecipeFiles = await response.json();

        console.log(
            "Receptfájlok betöltve:",
            availableRecipeFiles
        );

    } catch(error){

        console.error(
            "Hiba a receptfájlok betöltésekor:",
            error
        );

    }
}
// ======================
// RECEPTFÁJLOK KIVÁLASZTÁSA
// ======================

function selectRecipeImageFromList(recipeId, path){

    if(!path){
        return;
    }

    const recipe = recipes.find(
        r => r.id === recipeId
    );

    if(!recipe){
        return;
    }

    recipe.image = path;

    renderRecipes();
}

function selectRecipePdfFromList(recipeId, path){

    if(!path){
        return;
    }

    const recipe = recipes.find(
        r => r.id === recipeId
    );

    if(!recipe){
        return;
    }

    recipe.pdf = path;

    renderRecipes();
}
// ======================
// MENTÉS
// ======================
// ======================
// RECEPT DIAVETÍTÉS KÉPEINEK MENTÉSE
// ======================
// ======================
// RECEPTOLDALI KÉPVÁLASZTÓ
// ======================

let imagePickerRecipeId = null;

function openRecipeImagePicker(recipeId) {

    const recipe = recipes.find(
        r => r.id === recipeId
    );

    if (!recipe) return;

    imagePickerRecipeId = recipeId;

    const panel =
        document.getElementById("recipeImagePanel");

    const container =
        document.getElementById("recipeImageOptions");

    if (!panel || !container) return;

    container.innerHTML = "";

    const images =
        availableRecipeFiles.bakingImages || [];

    const selected =
        recipe.slideshowImages || [];

    images.forEach(path => {

        const label = document.createElement("label");
        label.className = "bread-image-option";

        const img = document.createElement("img");
        img.src = path;
        img.alt = path.split("/").pop();

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = path;
        checkbox.checked = selected.includes(path);

        const name = document.createElement("span");
        name.textContent = path.split("/").pop();

        label.appendChild(img);
        label.appendChild(checkbox);
        label.appendChild(name);

        container.appendChild(label);
    });

    panel.classList.remove("hidden");
}

// Mégse gomb
document.getElementById("closeRecipeImagesBtn")
    ?.addEventListener("click", () => {

        document.getElementById("recipeImagePanel")
            ?.classList.add("hidden");

        imagePickerRecipeId = null;
    });
	// ======================
// RECEPTOLDALI KÉPEK MENTÉSE
// ======================

document.getElementById("saveRecipeImagesBtn")
    ?.addEventListener("click", () => {

        if (imagePickerRecipeId === null) return;

        const recipe = recipes.find(
            r => r.id === imagePickerRecipeId
        );

        if (!recipe) return;

        // Kipipált képek összegyűjtése
        const selectedImages = Array.from(
            document.querySelectorAll(
                "#recipeImageOptions input[type='checkbox']:checked"
            )
        ).map(checkbox => checkbox.value);

        // Legalább egy kép szükséges
        if (selectedImages.length === 0) {
            alert("Válassz ki legalább egy képet!");
            return;
        }

        // Képek hozzárendelése a recepthez
        recipe.slideshowImages = selectedImages;

        // Recept mentése
        saveRecipes();

        // Ablak bezárása
        document.getElementById("recipeImagePanel")
            ?.classList.add("hidden");

        imagePickerRecipeId = null;

        alert("✅ A recept diavetítési képei elmentve!");
    });
function updateRecipeSlideshow(recipeId, select) {

    const recipe = recipes.find(
        r => r.id === recipeId
    );

    if (!recipe) return;

    recipe.slideshowImages = Array.from(
        select.selectedOptions
    ).map(option => option.value);

    saveRecipes();
}
function saveRecipes(){

    localStorage.setItem(
        "recipes",
        JSON.stringify(recipes)
    );

}


// ======================
// RECEPTEK KIRAJZOLÁSA
// ======================

function renderRecipes(){

    const existingCards =
        document.querySelectorAll(".recipe-card");

    if(existingCards.length > 0){
        openRecipeIds = new Set(
            [...existingCards]
                .filter(card => card.open)
                .map(card => Number(card.dataset.id))
        );
    }

    saveOpenRecipeIds();

    if(!recipesContainer){
        return;
    }

    recipesContainer.innerHTML = "";

    recipes.forEach(recipe => {
	const isEditing =
		editingRecipeId === recipe.id;
        recipesContainer.innerHTML += `

<details
    class="recipe-card"
    data-id="${recipe.id}"
	draggable="${recipe.id !== 1}"
${
openRecipeIds.has(recipe.id)
        ? "open"
        : ""
}
>
<summary>
    ${recipe.id === 1 ? "" : `
        <span class="recipe-drag-handle"
              title="Recept áthelyezése">
            ☰
        </span>
    `}
    🍞 ${recipe.name}
</summary>
    <div class="recipe-layout">

        <div class="recipe-image-panel">
<div class="recipe-info">

    <label>Recept neve:</label>

    ${isEditing ? `
        <input
            type="text"
            value="${recipe.name}"
            onchange="
                updateRecipeName(
                    ${recipe.id},
                    this.value
                )
            "
        >
    ` : `
        <span class="recipe-name-view">
            ${recipe.name}
        </span>
    `}

</div>
${Array.isArray(recipe.ingredients) ? `

    <!-- ÚJ TÍPUSÚ RECEPT -->
    <div
        class="recipe-ingredients-preview"
        onclick="viewRecipe(${recipe.id})"
        title="Teljes recept megtekintése"
        role="button"
        tabindex="0"
        onkeydown="if(event.key==='Enter' || event.key===' '){event.preventDefault();viewRecipe(${recipe.id});}"
    >

        <h3>🥣 Hozzávalók</h3>

        <ul>
            ${recipe.ingredients.map(item => `
                <li>
                    <span>${item.name}</span>
                    <strong>
    ${item.amount == null || item.amount === ""
        ? ""
        : item.amount + " g"}
</strong>
                </li>
            `).join("")}

            <li>
                <span>💧 Víz</span>
                <strong>
                    ${(
                        recipe.ingredients
                            .filter(item =>
                                item.name.toLowerCase().includes("liszt")
                            )
                            .reduce((sum, item) =>
                                sum + Number(item.amount), 0
                            )
                        * Number(recipe.hydration || 0) / 100
                    ).toFixed(0)} g
                </strong>
            </li>
        </ul>

        <div class="recipe-hydration">
            Hidratáció: ${recipe.hydration ?? 0}%
        </div>

        <div class="recipe-preview-link">
            📖 Kattints a teljes recept megtekintéséhez!
        </div>

    </div>

` : `

    <!-- RÉGI PDF-ES RECEPT -->
    <div class="recipe-image-wrapper">
        <a
            href="${recipe.pdf}"
            target="_blank"
            title="Recept megnyitása"
        >
            <img
                src="${recipe.image}"
                alt="${recipe.name}"
                class="recipe-image"
            >

            <div class="recipe-image-overlay">
                📄 Receptért kattints a képre
            </div>
        </a>
    </div>

`}	
${isEditing ? `
    <div class="recipe-file-selectors">

        <label>
            🖼️ Receptkép kiválasztása

            <select
                onchange="selectRecipeImageFromList(
                    ${recipe.id},
                    this.value
                )"
            >
                <option value="">
                    -- Válassz képet --
                </option>

                ${availableRecipeFiles.images.map(path => `
                    <option
                        value="${path}"
                        ${recipe.image === path ? "selected" : ""}
                    >
                        ${path.split("/").pop()}
                    </option>
                `).join("")}

            </select>
        </label>

        <label>
            📄 Recept PDF kiválasztása

            <select
                onchange="selectRecipePdfFromList(
                    ${recipe.id},
                    this.value
                )"
            >
                <option value="">
                    -- Válassz PDF-et --
                </option>

                ${availableRecipeFiles.pdfs.map(path => `
                    <option
                        value="${path}"
                        ${recipe.pdf === path ? "selected" : ""}
                    >
                        ${path.split("/").pop()}
                    </option>
                `).join("")}

            </select>
			
        </label>
		
	
		
		
<label>
    🎞️ Sütésvezérlő képei

    <button
        type="button"
        class="edit-recipe-btn"
        onclick="openRecipeImagePicker(${recipe.id})"
    >
        🖼️ Képek kiválasztása
    </button>
</label>

    </div>
` : ""}


        </div>
<div class="recipe-side-panel">


        <div class="workflow-panel">

            <h3>
                ⚙️ Munkafolyamat
            </h3>
<br>
            <ul>

                ${recipe.workflow
.map((step, index) => {

    const icon =
        step.type === "manual" ? "🔧" :
        step.type === "baking" ? "🔥" : "⏳";

    if(!isEditing){

        return `
            <li class="workflow-view-row">

                <span class="workflow-view-name">
                    ${step.name}
                </span>

                <span class="workflow-view-duration">
                    ${step.type === "manual"
                        ? ""
                        : step.duration ?? 0}
                </span>

                <span class="workflow-view-icon">
                    ${icon}
                </span>

            </li>
        `;
    }

    return `
        <li>

            <input
                type="text"
                value="${step.name}"
                onchange="
                    updateStepName(
                        ${recipe.id},
                        ${index},
                        this.value
                    )
                "
                style="
                    width:350px;
                    margin-right:5px;
                "
            >

            ${(
                step.type === "timer" ||
                step.type === "baking"
            ) ? `
                <input
                    type="number"
                    min="0"
                    value="${step.duration ?? 0}"
                    onchange="
                        updateStepDuration(
                            ${recipe.id},
                            ${index},
                            this.value
                        )
                    "
                    style="
                        width:50px;
                        margin-right:5px;
                    "
                >
            ` : ""}

            <select
                ${index === 0 ? "disabled" : ""}
                onchange="
                    updateStepType(
                        ${recipe.id},
                        ${index},
                        this.value
                    )
                "
            >

                <option
                    value="timer"
                    ${step.type === "timer" ? "selected" : ""}
                >
                    ⏳
                </option>

                <option
                    value="manual"
                    ${step.type === "manual" ? "selected" : ""}
                >
                    🔧
                </option>

                <option
                    value="baking"
                    ${step.type === "baking" ? "selected" : ""}
                >
                    🔥
                </option>

            </select>

            <button
                class="insert-step-btn"
                onclick="
                    insertStep(
                        ${recipe.id},
                        ${index}
                    )
                "
            >
                ➕
            </button>

            ${index > 0 ? `
                <button
                    class="delete-step-btn"
                    onclick="
                        deleteStep(
                            ${recipe.id},
                            ${index}
                        )
                    "
                >
                    🗑
                </button>
            ` : ""}

        </li>
    `;

})
.join("")}

            </ul>
			
<button
    type="button"
    class="edit-recipe-btn"
    onclick="toggleRecipeEdit(${recipe.id})"
>
    ${isEditing
        ? "💾 Mentés és bezárás"
        : "✏️ Recept szerkesztése"}
</button>
</div>	




		
<div class="oven-settings">
<br>
    <h3>🔥 Sütő beállítások</h3>
	<br>
<div class="oven-settings-fields">

    <div class="oven-setting-row">

        <span>Előmelegítés (perc):</span>

        ${isEditing ? `
            <input
                type="number"
                min="0"
                value="${recipe.oven?.preheatMinutes ?? 30}"
                onchange="
                    updateOvenPreheat(
                        ${recipe.id},
                        this.value
                    )
                "
            >
        ` : `
            <span>
                ${recipe.oven?.preheatMinutes ?? 30}
            </span>
        `}

    </div>

    <div class="oven-setting-row">

        <span>Hőmérséklet (°C):</span>

        ${isEditing ? `
            <input
                type="number"
                min="0"
                value="${recipe.oven?.temperature ?? 230}"
                onchange="
                    updateOvenTemperature(
                        ${recipe.id},
                        this.value
                    )
                "
            >
        ` : `
            <span>
                ${recipe.oven?.temperature ?? 230}
            </span>
        `}

    </div>

</div>
 
</div>
<div class="recipe-actions">

<button
    class="select-recipe-btn"
    onclick="selectRecipe(${recipe.id})"
    style="${isEditing ? 'visibility:hidden;' : ''}"
>
    🔥 Süssük meg!
</button>



    <button
        class="delete-recipe-btn"
        onclick="
            deleteRecipe(${recipe.id});
        "
    >
        🗑️ Recept törlése
    </button>

</div>
</div>
 


</details>

        `;
    });
}
// ======================
// RECEPTEK FOGD ÉS VIDD
// ======================

let draggedRecipeId = null;

// Húzás kezdete
recipesContainer.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".recipe-card");

    if (!card || Number(card.dataset.id) === 1) {
        event.preventDefault();
        return;
    }

    draggedRecipeId = Number(card.dataset.id);

    event.dataTransfer.effectAllowed = "move";
});

// Húzás közben engedélyezzük a lerakást
recipesContainer.addEventListener("dragover", (event) => {
    const card = event.target.closest(".recipe-card");

    if (!card || Number(card.dataset.id) === 1) {
        return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
});

// Recept lerakása
recipesContainer.addEventListener("drop", (event) => {
    event.preventDefault();

    const targetCard = event.target.closest(".recipe-card");

    if (!targetCard || draggedRecipeId === null) {
        return;
    }

    const targetId = Number(targetCard.dataset.id);

    // Az alaprecept helye nem változhat
    if (targetId === 1 || draggedRecipeId === 1) {
        return;
    }

    // Saját magára nem mozgatjuk
    if (targetId === draggedRecipeId) {
        return;
    }

    const fromIndex = recipes.findIndex(
        recipe => recipe.id === draggedRecipeId
    );

    const toIndex = recipes.findIndex(
        recipe => recipe.id === targetId
    );

    if (fromIndex === -1 || toIndex === -1) {
        return;
    }

    // Kivesszük a mozgatott receptet
    const [movedRecipe] = recipes.splice(fromIndex, 1);

    // Beillesztjük az új helyére
    recipes.splice(toIndex, 0, movedRecipe);

    // Új sorrend mentése
    saveRecipes();

    // Kártyák újrarajzolása
    renderRecipes();

    draggedRecipeId = null;
});

// Húzás befejezése
recipesContainer.addEventListener("dragend", () => {
    draggedRecipeId = null;
});



// ======================
// RECEPT TÖRLÉSE
// ======================
function deleteRecipe(recipeId){
	    // Az alaprecept nem törölhető
    if (recipeId === 1) {
        alert(
            "🍞 Az alaprecept nem törölhető!\n" +
            "Ha szeretnéd, a Recept szerkesztése gombbal módosíthatod."
        );
        return;
    }
    const recipe = recipes.find(
        r => r.id === recipeId
    );

    if(!recipe){
        return;
    }

    const confirmed = confirm(
        `"${recipe.name}" törlése?`
    );

    if(!confirmed){
        return;
    }

    recipes = recipes.filter(
        r => r.id !== recipeId
    );

    saveRecipes();
    renderRecipes();
}

// ======================
// RECEPT ADATOK
// ======================

function updateRecipeName(
    recipeId,
    value
){

    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    recipe.name = value;



}


// ======================
// MUNKAFOLYAMAT - NÉV
// ======================

function updateStepName(
    recipeId,
    stepIndex,
    value
){

    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    recipe.workflow[
        stepIndex
    ].name = value;

}


// ======================
// MUNKAFOLYAMAT - IDŐ
// ======================

function updateStepDuration(
    recipeId,
    stepIndex,
    value
){

    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    recipe.workflow[
        stepIndex
    ].duration = Number(value);

}
function updateStepType(
    recipeId,
    stepIndex,
    value
){

    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    recipe.workflow[
        stepIndex
    ].type = value;

}
function updateOvenPreheat(
    recipeId,
    value
){
    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    if(!recipe.oven){
        recipe.oven = {
            preheatMinutes: 40,
            temperature: 250
        };
    }

    recipe.oven.preheatMinutes =
        Number(value);

    saveRecipes();
}
function updateOvenTemperature(
    recipeId,
    value
){
    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    if(!recipe.oven){
        recipe.oven = {
            preheatMinutes: 40,
            temperature: 250
        };
    }

    recipe.oven.temperature =
        Number(value);

    saveRecipes();
}
renderRecipes();
// ======================
// MUNKAFOLYAMAT - BESZÚRÁS
// ======================

function insertStep(
    recipeId,
    stepIndex
){

    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    recipe.workflow.splice(
        stepIndex + 1,
        0,
        {
            name: "Új lépés",
        type: "timer",
            duration: 0
        }
    );

	renderRecipes();

}


// ======================
// MUNKAFOLYAMAT - TÖRLÉS
// ======================

function deleteStep(
    recipeId,
    stepIndex
){

    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

    if(recipe.workflow.length <= 1){

        alert(
            "Legalább egy lépésnek maradnia kell."
        );

        return;
    }

    recipe.workflow.splice(
        stepIndex,
        1
    );

	renderRecipes();

}


// ======================
// ÚJ RECEPT
// ======================

function addRecipe(){

const newRecipe = {

    id: Date.now(),

    name: "Új recept",

    image: "foto/index/alap.png",

    pdf: "",

    workflow: [
        {
            name: "Tészta összeállítása",
            type: "manual",
            duration: 0
        }
    ],

    oven: {
        preheatMinutes: 40,
        temperature: 250
    }

};
    recipes.push(newRecipe);
    saveRecipes();
    renderRecipes();

    const newCard = document.querySelector(
        `.recipe-card[data-id="${newRecipe.id}"]`
    );

if(newCard){
    newCard.open = true;
    openRecipeIds.add(newRecipe.id);
    saveOpenRecipeIds();
}
}



// ======================
// RECEPTEK VISSZAÁLLÍTÁSA
// ======================

function resetRecipes(){

    localStorage.removeItem(
        "recipes"
    );

    location.reload();

}


// ======================
// ÚJ RECEPT - SZERKESZTŐ MEGNYITÁSA
// ======================
const newRecipeBtn =
    document.getElementById("newRecipeBtn");

if (newRecipeBtn) {
    newRecipeBtn.addEventListener("click", () => {
        sessionStorage.removeItem("editingRecipeId");
        window.location.href = "recept-szerkeszto.html";
    });
}


// ======================
// INDÍTÁS
// ======================

// Először betöltjük a GitHubon lévő fájllistát,
// majd megjelenítjük a recepteket.

loadAvailableRecipeFiles().then(() => {
    renderRecipes();
});

// ======================
// Recept kiválasztása gomb
// ======================
function saveCurrentRecipe(recipeId){

    const recipe = recipes.find(
        r => r.id === recipeId
    );

    if(!recipe){
        return;
    }

    saveRecipes();

    alert("✅ Recept sikeresen elmentve!");
}
function selectRecipe(recipeId){
    saveRecipes();
    const recipe =
        recipes.find(
            r => r.id === recipeId
        );

    if(!recipe){
        return;
    }

localStorage.setItem(
    "selectedRecipe",
    JSON.stringify(recipe)
);

// Új sütésnél a korábbi kenyérállapot törlése
localStorage.removeItem("breadState");

location.href = "sutes.html";

    location.href = "sutes.html";

}
function toggleRecipeEdit(recipeId) {

    // A szerkesztendő recept azonosítója
    sessionStorage.setItem(
        "editingRecipeId",
        recipeId
    );

    // Receptszerkesztő megnyitása
    window.location.href = "recept-szerkeszto.html";
}
function previewRecipeImage(recipeId, file){

    if(!file){
        return;
    }

    if(!["image/png", "image/jpeg", "image/webp"].includes(file.type)){
        alert("PNG, JPG vagy WebP képet válassz!");
        return;
    }

    const card = document.querySelector(
        `.recipe-card[data-id="${recipeId}"]`
    );

    const image = card?.querySelector(".recipe-image");

    if(!image){
        return;
    }
const pending =
    pendingRecipeFiles.get(recipeId) || {};

pending.image = file;

pendingRecipeFiles.set(recipeId, pending);
    const reader = new FileReader();

    reader.onload = function(){
        image.src = reader.result;
    };

    reader.readAsDataURL(file);
}
// ======================
// RECEPTKÉP ELŐKÉSZÍTÉSE
// ======================

function downloadRecipeImage(recipeId){

    const pending =
        pendingRecipeFiles.get(recipeId);

    if(!pending || !pending.image){
        alert("Nincs kiválasztott receptkép!");
        return;
    }

    const file = pending.image;

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;
    link.download = file.name;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}
// ======================
// RECEPT PDF KIVÁLASZTÁSA
// ======================

function selectRecipePdf(recipeId, file){

    if(!file){
        return;
    }

    if(
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ){
        alert("PDF-fájlt válassz!");
        return;
    }

    const pending =
        pendingRecipeFiles.get(recipeId) || {};

    pending.pdf = file;

    pendingRecipeFiles.set(recipeId, pending);

    console.log(
        "Kiválasztott PDF:",
        file.name
    );
}
// ======================
// VISSZA A FOLYAMATBAN LÉVŐ SÜTÉSHEZ
// ======================

function updateReturnToBakingButton() {
    const button =
        document.getElementById("returnToBakingBtn");

    if (!button) return;

    button.style.display = "inline-block";
}

updateReturnToBakingButton();
// ======================
// RECEPTOLDALI SÜTÉSFIGYELŐ
// ======================

function updateBakingStatus() {

    const status =
        document.getElementById("bakingStatus");

    if (!status) return;

    const savedState =
        localStorage.getItem("breadState");

    if (!savedState) {
        status.textContent = "Nincs aktív kenyér";
        return;
    }

    let breads;

    try {
        breads = JSON.parse(savedState);
    } catch (error) {
        status.textContent = "Nincs aktív kenyér";
        return;
    }

    if (!Array.isArray(breads)) {
        status.textContent = "Nincs aktív kenyér";
        return;
    }

    const activeBreads = breads.filter(bread =>
        bread.started && !bread.completed
    );

    if (activeBreads.length === 0) {
        status.textContent = "Nincs aktív kenyér";
        return;
    }

    // A legközelebb lejáró időzített lépés
    const timedBreads = activeBreads
        .filter(bread =>
            Number.isFinite(Number(bread.stepEndTime)) &&
            Number(bread.stepEndTime) > 0
        )
        .sort((a, b) =>
            Number(a.stepEndTime) -
            Number(b.stepEndTime)
        );

    if (timedBreads.length === 0) {
        status.textContent = "🔧 Kézi műveletre vár";
        return;
    }

    const nextBread = timedBreads[0];

    const remainingSeconds = Math.max(
        0,
        Math.ceil(
            (Number(nextBread.stepEndTime) - Date.now()) / 1000
        )
    );

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    const formattedTime =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");

    status.textContent =
        `🥖 Kenyér #${nextBread.id} ⏳ ${formattedTime}`;
}

// Első megjelenítés
updateBakingStatus();

// Frissítés másodpercenként
setInterval(updateBakingStatus, 1000);

// ======================
// RECEPT MEGTEKINTÉSE
// ======================
function viewRecipe(recipeId) {

    // Kiválasztott recept azonosítójának mentése
    sessionStorage.setItem(
        "viewRecipeId",
        recipeId
    );

    // Receptnézet megnyitása
    window.location.href = "recept-nezet.html";
}


