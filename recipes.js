// ======================
// ALAPÉRTELMEZETT RECEPTEK
// ======================

const defaultRecipes = [
    {
        id: 1,
        name: "Dagasztás nélküli rozsos",
        image: "foto/index/index1.png",
        pdf: "receptek/Dagasztas_nelkuli_rozsos_hutos_verzio.pdf",

        workflow: [
            {
                name: "Pihentetés 1",
				type: "timer",
                duration: 30
            },
            {
                name: "Hajtogatás 1 + Pihentetés 2",
				type: "timer",
                duration: 35
            },
            {
                name: "Sütés fedett fazékban",
				type: "timer",
                duration: 45
            }
        ]
    },

    {
        id: 2,
        name: "Kovászos fehérkenyér",
        image: "foto/index/index2.png",
        pdf: "receptek/Dagasztas_nelkuli_rozsos_hutos_verzio.pdf",

        workflow: [
            {
                name: "Pihentetés 1",
				type: "timer",
                duration: 30
            },
            {
                name: "Hajtogatás 1 + Pihentetés 2",
				type: "timer",
                duration: 35
            },
            {
                name: "Sütés fedett fazékban",
				type: "timer",
                duration: 45
            }
        ]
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
// DOM ELEMEK
// ======================

const recipesContainer =
    document.getElementById(
        "recipesContainer"
    );


// ======================
// MENTÉS
// ======================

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
	
let openedRecipeId = null;

const openedCard =
    document.querySelector(
        ".recipe-card[open]"
    );

if(openedCard){
    openedRecipeId =
        openedCard.dataset.id;
}
    if(!recipesContainer){
        return;
    }

    recipesContainer.innerHTML = "";

    recipes.forEach(recipe => {

        recipesContainer.innerHTML += `

<details
    class="recipe-card"
    data-id="${recipe.id}"
    ${
        recipe.id == openedRecipeId
            ? "open"
            : ""
    }
>
<summary>
    🍞 ${recipe.name}

</summary>
    <div class="recipe-layout">

        <div class="recipe-image-panel">
        <div class="recipe-info">

            <label>Recept neve:</label>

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

        </div>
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
<div class="recipe-side-panel">


        <div class="workflow-panel">

            <h3>
                ⚙️ Munkafolyamat
            </h3>
<br>
            <ul>

                ${recipe.workflow
                    .map((step, index) => `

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
            width:190px;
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

                    `)
                    .join("")}

            </ul>
			<button
    type="button"
    class="save-recipe-btn"
    onclick="saveCurrentRecipe(${recipe.id})"
>
    💾 Recept mentése
</button>
</div>			
<div class="oven-settings">
<br>
    <h3>🔥 Sütő beállítások</h3>
	<br>
    <div class="oven-settings-fields">
	
    <label>Előmelegítés (perc):</label>

<input
    type="number"
	style="width:60px;"
    value="${recipe.oven?.preheatMinutes || 40}"
    onchange="
        updateOvenPreheat(
            ${recipe.id},
            this.value
        )
    "
>

<br>

<label>Hőmérséklet (°C):</label>
<input
    type="number"
	style="width:60px;"
    value="${recipe.oven?.temperature || 250}"
    onchange="
        updateOvenTemperature(
            ${recipe.id},
            this.value
        )
    "
>


</div>
 
</div>
<div class="recipe-actions">

    <button
        class="select-recipe-btn"
        onclick="
            selectRecipe(${recipe.id})
        "
    >
        ▶ Recept kiválasztása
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
// RECEPT TÖRLÉSE
// ======================
function deleteRecipe(recipeId){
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
// ESEMÉNYKEZELŐK
// ======================

const newRecipeBtn =
    document.getElementById(
        "newRecipeBtn"
    );

if(newRecipeBtn){

    newRecipeBtn.addEventListener(
        "click",
        addRecipe
    );

}


// ======================
// INDÍTÁS
// ======================

renderRecipes();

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

    location.href = "index.html";

}