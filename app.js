

let warningSound = null;

// ======================
// KÉPEK
// ======================
const slideshowImages = [
    "Hajtogatas_1.png",
    "Hajtogatas_4.png",
    "Hajtogatas_7.png"
];
const OVEN_PREHEAT_SECONDS = 30 * 60;
// ======================
// MUNKAFOLYAMAT
// percekben
// ======================

const workflow = [

    {
        name: "Pihentetés 1",
        duration: 30
    },

    {
        name: "Hajtogatás 1 + Pihentetés 2",
        duration: 32
    },

    {
        name: "Hajtogatás 2 + Pihentetés 3",
        duration: 32
    },

    {
        name: "Hajtogatás 3 + Formázás + Szakajtós kelesztés",
        duration: 34
    },

    {
        name: "Sütés fedett fazékban",
        duration: 45
    },

    {
        name: "Kivétel fazékból + Sütés rácson",
        duration: 10
    },

    {
        name: "Kész",
        duration: 0
    }

];

// ======================
// KENYEREK
// ======================


const breads = [
    {
        id: 1,
        name: "Kenyér #1",
        currentStep: 5,
        remainingSeconds: 480,
        started: true,
        completed: false,
		
        preheatReminderShown: false,
        ovenPreheatStarted: false,
        stepWarningShown: false,
		ovenAlertShown: false
    },

    {
        id: 2,
        name: "Kenyér #2",
        currentStep: 1,
        remainingSeconds: 120,
        started: true,
        completed: false,
		
        preheatReminderShown: false,
        ovenPreheatStarted: false,
        stepWarningShown: false,
		ovenAlertShown: false
    },

    {
        id: 3,
        name: "Kenyér #3",
        currentStep: 0,
        remainingSeconds: 0,
        started: false,
        completed: false,

        preheatReminderShown: false,
        ovenPreheatStarted: false,
        stepWarningShown: false,
		ovenAlertShown: false	
		}
];

// ======================
// SEGÉDFÜGGVÉNY
// ======================

function formatTime(seconds){

    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return String(mins).padStart(2, "0")
        + ":"
        + String(secs).padStart(2, "0");

}
let warningBread = null;

function showStepWarning(bread){
    startWarningSound();
    warningBread = bread;

document
    .getElementById("popupText")
    .innerHTML =
    `
    <div class="popup-bread">
        🍞${bread.name}
    </div>

    <div class="popup-step">
        ${workflow[bread.currentStep].name}
    </div>

    <div class="popup-alert">
        ⏰ Emeld fel a segged, meló van!
    </div>
    `;
    document
        .getElementById("taskPopup")
        .classList.remove("hidden");
}
function showOvenPopup(bread){

    startWarningSound();

    warningBread = null;

    document
        .getElementById("popupText")
        .innerHTML =
        `
        <div class="popup-bread">
            🔥 Sütő
        </div>

        <div class="popup-step">
            ${bread.name}
        </div>

        <div class="popup-alert">
            🔥 Kapcsold be a sütőt!
        </div>
        `;

    document
        .getElementById("taskPopup")
        .classList.remove("hidden");
}

function playBeep() {

    const audioContext =
        new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

    const oscillator =
        audioContext.createOscillator();

    const gainNode =
        audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.value = 1000;

    gainNode.gain.value = 0.2;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();

    setTimeout(() => {

        oscillator.stop();
        audioContext.close();

    }, 250);
}
// ======================
// Hang indítása
// ======================
function startWarningSound(){

    if(warningSound){
        return;
    }

    warningSound =
        setInterval(
            playBeep,
            2000
        );
}
// ======================
// Hang leállítása
// ======================
function stopWarningSound(){

    if(!warningSound){
        return;
    }

    clearInterval(
        warningSound
    );

    warningSound = null;
}


// ======================
// ÁLLAPOT MENTÉSE
// ======================

function saveState(){

    localStorage.setItem(
        "breadState",
        JSON.stringify(breads)
    );

}


// ======================
// ÁLLAPOT BETÖLTÉSE
// ======================

function loadState(){

    const saved =
        localStorage.getItem(
            "breadState"
        );

    if(!saved){
        return;
    }

    const loadedBreads =
        JSON.parse(saved);

    breads.forEach((bread, index) => {

        bread.currentStep =
            loadedBreads[index].currentStep;

        bread.remainingSeconds =
            loadedBreads[index].remainingSeconds;

        bread.started =
            loadedBreads[index].started;

        bread.completed =
            loadedBreads[index].completed;

    });
}
// ======================
// ELŐREHALADÁS
// ======================

function getProgress(bread){

    const totalSteps =
        workflow.length - 1;

    return Math.round(
        (bread.currentStep / totalSteps)
        * 100
    );

}
// ======================
// TELJES HÁTRALÉVŐ IDŐ
// ======================

function getTotalRemainingMinutes(bread){

    let total =
        Math.ceil(
            bread.remainingSeconds / 60
        );

    for(
        let i = bread.currentStep + 1;
        i < workflow.length;
        i++
    ){
        total += workflow[i].duration;
    }

    return total;

}
// ======================
// MUNKAFOLYAMAT VEZÉRLÉS
// ======================

function getNextBread(){

    const active =
        breads.filter(
            bread =>
                bread.started &&
                !bread.completed
        );

    active.sort(
        (a,b) =>
            a.remainingSeconds -
            b.remainingSeconds
    );

    return active[0];

}


function advanceBread(bread){

    bread.currentStep++;

    bread.stepWarningShown = false;

    if(
        bread.currentStep >= workflow.length - 1
    ){

        bread.currentStep =
            workflow.length - 1;

        bread.completed = true;

        bread.remainingSeconds = 0;

        return;
    }

    bread.remainingSeconds =
        workflow[
            bread.currentStep
        ].duration * 60;
}
function resetBread(bread){

    bread.currentStep = 0;

    bread.remainingSeconds = 0;

    bread.started = false;
	
	bread.ovenAlertShown = false;

    bread.completed = false;

}
function resetAllBreads(){

    breads.forEach(bread => {

        resetBread(bread);

    });

    saveState();

}
function resetFromBread(breadId){

    breads.forEach(bread => {

        if(bread.id >= breadId){

            resetBread(bread);

        }

    });

    saveState();

    updateNextTask();

    updateOvenPanel();


    refreshCards();

}
// ======================
// KÖVETKEZŐ TEENDŐ PANEL
// ======================

function updateNextTask(){

    const countdown =
        document.getElementById(
            "mainCountdown"
        );

    const taskBread =
        document.querySelector(
            ".next-bread"
        );

    const taskProcess =
        document.querySelector(
            ".next-process"
        );

    let nextBread = null;

    breads.forEach(bread => {

        if(
            bread.remainingSeconds > 0 &&
            (
                nextBread === null ||
                bread.remainingSeconds <
                nextBread.remainingSeconds
            )
        ){
            nextBread = bread;
        }

    });

    if(!nextBread){

        if(countdown){
            countdown.textContent =
                "--:--";
        }

        if(taskBread){
            taskBread.textContent =
                "🍞 Nincs aktív kenyér";
        }

        if(taskProcess){
            taskProcess.textContent =
                "Várakozás";
        }

        return;

    }

    if(countdown){

        countdown.textContent =
            formatTime(
                nextBread.remainingSeconds
            );

    }

    if(taskBread){

        taskBread.textContent =
            "🍞 " +
            nextBread.name;

    }

    if(taskProcess){

        taskProcess.textContent =
            workflow[
                nextBread.currentStep
            ].name;

    }

}
// ======================
// SÜTŐ PANEL
// ======================

function getTimeUntilBaking(bread){

    const bakingStep = 4;

    if (
        !bread.started ||
        bread.completed ||
        bread.currentStep >= bakingStep
    ) {
        return 0;
    }

    let remaining =
        bread.remainingSeconds;

    for(
        let i = bread.currentStep + 1;
        i < bakingStep;
        i++
    ){
        remaining +=
            workflow[i].duration * 60;
    }

    return remaining;
}



function updateOvenPanel(){
	

    const ovenBread =
        document.getElementById(
            "ovenBread"
        );

    const ovenRemaining =
        document.getElementById(
            "ovenRemaining"
        );

    const ovenStatus =
        document.getElementById(
            "ovenStatus"
        );

    const ovenNextTime =
        document.getElementById(
            "ovenNextTime"
        );
	const ovenWorkflow =
		document.getElementById(
			"ovenWorkflow"
    );

    // Sütőt használó kenyér keresése
    const activeBread =
        breads.find(
            bread =>

                bread.started &&
                !bread.completed &&

                (
                    bread.currentStep === 4 ||
                    bread.currentStep === 5
                )
        );


// Legközelebbi sütés keresése
const nextBakeBread =
    breads
        .filter(
            bread =>
                bread.started &&
                !bread.completed &&
                getTimeUntilBaking(bread) > 0
        )
        .sort(
            (a,b) =>
                getTimeUntilBaking(a) -
                getTimeUntilBaking(b)
        )[0];


// ======================
// Workflow lista
// ======================

if(
    ovenWorkflow &&
    nextBakeBread
){
    ovenWorkflow.innerHTML = "";

    workflow.forEach((step,index) => {

        let icon = "⚪";

        if(
            index <
            nextBakeBread.currentStep
        ){
            icon = "✅";
        }
        else if(
            index ===
            nextBakeBread.currentStep
        ){
            icon = "⏳";
        }

ovenWorkflow.innerHTML +=
    `<div class="workflow-item">
        ${icon} ${step.name}
    </div>`;
    });
}
else if(ovenWorkflow){

    ovenWorkflow.innerHTML =
        "Nincs aktív kenyér";
}


// ----------------------
// Sütés folyamatban
// ----------------------

    if(activeBread){

        if(ovenStatus){
            ovenStatus.textContent =
                "Foglalt";
        }

        if(ovenBread){
            ovenBread.textContent =
                "Kenyér #" +
                activeBread.id;
        }

        if(ovenNextTime){
            ovenNextTime.textContent =
                workflow[
                    activeBread.currentStep
                ].name;
        }

        if(ovenRemaining){

            const minutes =
                Math.floor(
                    activeBread.remainingSeconds / 60
                );

            const seconds =
                activeBread.remainingSeconds % 60;

            ovenRemaining.textContent =
                `${minutes}:${seconds
                    .toString()
                    .padStart(2,"0")}`;
        }

        return;
    }


    // ----------------------
    // Nincs aktív sütés,
    // de jön a következő
    // ----------------------
if(nextBakeBread){

    const bakeInSeconds =
        getTimeUntilBaking(
            nextBakeBread
        );

    const preheatInSeconds =
        bakeInSeconds -
        OVEN_PREHEAT_SECONDS;

    if(preheatInSeconds <= 0){

        if(
            !nextBakeBread.ovenAlertShown
        ){

            nextBakeBread.ovenAlertShown = true;

            showOvenPopup(
                nextBakeBread
            );
        }

        ovenStatus.textContent =
            "Melegítés";

        ovenNextTime.textContent =
            "Előmelegítés";

        ovenRemaining.textContent =
            "MOST";

    }else{

        ovenStatus.textContent =
            "Szabad";

        ovenNextTime.textContent =
            "Várakozás";

        if(preheatInSeconds < 60){

            ovenRemaining.textContent =
                preheatInSeconds +
                " mp múlva";

        }else{

            ovenRemaining.textContent =
                Math.ceil(
                    preheatInSeconds / 60
                ) +
                " perc múlva";
        }
    }

    return;
}


    // ----------------------
    // Nincs aktív kenyér
    // ----------------------

    if(ovenStatus){
        ovenStatus.textContent =
            "Szabad";
    }

    if(ovenBread){
        ovenBread.textContent = "-";
    }

    if(ovenRemaining){
        ovenRemaining.textContent = "-";
    }

    if(ovenNextTime){
        ovenNextTime.textContent = "-";
    }
}
// ======================
// WORKFLOW BEÁLLÍTÁSOK
// ======================

function renderWorkflowSettings(){

    const container =
        document.getElementById(
            "workflowSettings"
        );

    if(!container){
        return;
    }

    container.innerHTML = "";

    workflow.forEach(
        (step,index) => {

            if(step.duration === 0){
                return;
            }

            const row =
                document.createElement(
                    "div"
                );

            row.className =
                "setting-row";

            row.innerHTML = `

                <label>
                    ${step.name}
                </label>

                <input
                    type="number"
                    min="1"
                    value="${step.duration}"
                    data-index="${index}"
                >

            `;

            container.appendChild(
                row
            );

        }
    );

}

// ======================
// KÁRTYÁK FRISSÍTÉSE
// ======================

function refreshCards(){

    breads.forEach((bread) => {

        const card =
            document.getElementById(
                `bread${bread.id}`
            );

        if(!card){
            return;
        }

        const processTitle =
            card.querySelector(
                ".process-title"
            );

        const remainingTime =
            card.querySelector(
                ".remaining-time"
            );

        const finishTime =
            card.querySelector(
                ".finish-time"
            );

        const progressBar =
            card.querySelector(
                ".progress-bar"
            );

        const workflowContainer =
            card.querySelector(
                ".workflow"
            );
        const startButton =
            card.querySelector(
                ".start-btn"
            );

        // Folyamat neve

        if(processTitle){

            if(!bread.started){

                processTitle.textContent =
                    "Még nem indult";

            }
            else{

                processTitle.textContent =
                    workflow[
                        bread.currentStep
                    ].name;

            }

        }


        // Hátralévő idő

        if(remainingTime){

            if(!bread.started){

                remainingTime.textContent = "";

            }
            else{

                remainingTime.textContent =
                    "⏳ " +
                    formatTime(
                        bread.remainingSeconds
                    );

            }

        }


        // Teljes hátralévő idő

        if(finishTime){

            if(!bread.started){

                finishTime.textContent =
                    "🏁 --:--";

            }
            else{

                finishTime.textContent =
                    "🏁 " +
                    getTotalRemainingMinutes(
                        bread
                    ) +
                    " perc";

            }

        }


        // Progress bar

        if(progressBar){

            progressBar.style.width =
                getProgress(bread) + "%";

        }


        // Workflow lista

        if(workflowContainer){

            workflowContainer.innerHTML = "";

            if(!bread.started){

                workflowContainer.innerHTML =
                    "<div>⚪ Még nem indult</div>";

            }
            else{

                workflow.forEach(
                    (step, stepIndex) => {

                        const item =
                            document.createElement(
                                "div"
                            );

                        if(
                            stepIndex <
                            bread.currentStep
                        ){

                            item.textContent =
                                "✅ " +
                                step.name;

                            item.className =
                                "done";

                        }
                        else if(
							stepIndex ===
							bread.currentStep
					){

						if(bread.completed){

							item.textContent =
							"✅ " +
							step.name;

						item.className =
						"done";

					}
						else{

						item.textContent =
						"⏳ " +
						step.name;

						item.className =
						"current";

    }

}

                        workflowContainer
                            .appendChild(
                                item
                            );

                    }
                );

            }

        }

    });

}

// ======================
// VISSZASZÁMLÁLÓ
// ======================


setInterval(() => {


    breads.forEach(bread => {



if(
    bread.started &&
    !bread.completed &&
    bread.remainingSeconds > 0
){

    bread.remainingSeconds--;
if(
    bread.remainingSeconds <= 30 &&
    !bread.stepWarningShown
){

    bread.stepWarningShown = true;

    showStepWarning(bread);

}
if (
    bread.remainingSeconds === 0
){
    console.log(
        "LEJÁRT:",
        bread.id,
        "step:",
        bread.currentStep
    );

    // Utolsó lépés
    if (
        bread.currentStep === workflow.length - 1
    ){
    console.log(
        "TOVÁBB:",
        bread.id
    );

        advanceBread(bread);

    }
    else{

if(
    bread.currentStep === workflow.length - 1
){
    advanceBread(bread);
}

    }   // <-- EZ AZ ELSE LEZÁRÁSA

}       // <-- bread.remainingSeconds===0

}       // <-- bread.started...

});     // <-- forEach

    saveState();


    updateNextTask();


    updateOvenPanel();


    refreshCards();


}, 1000);


// ======================
// KÉSZ GOMB
// ======================


const completeBtn =
    document.getElementById(
        "completeTaskBtn"
    );


if(completeBtn){


    completeBtn.addEventListener(
        "click",
        () => {


            const nextBread =
                getNextBread();


            if(!nextBread){
                return;
            }


            advanceBread(nextBread);


            updateNextTask();


            updateOvenPanel();


            refreshCards();


        }
    );


}
const resetAllBtn =
    document.getElementById(
        "resetAllBtn"
    );


if(resetAllBtn){


    resetAllBtn.addEventListener(
        "click",
        () => {


            if(
                confirm(
                    "Biztosan törlöd az összes kenyér állapotát?"
                )
            ){


                resetAllBreads();


                updateNextTask();


                updateOvenPanel();
                
                refreshCards();


            }


        }
    );


}
// ======================
// DIAVETÍTÉS
// ======================

let imageIndex = 0;

function rotateSlides(){

    imageIndex++;

    if(
        imageIndex >=
        slideshowImages.length
    ){
        imageIndex = 0;
    }

    const img1 =
        document.getElementById(
            "bread1Image"
        );

    const img2 =
        document.getElementById(
            "bread2Image"
        );

    if(img1){

        img1.src =
            slideshowImages[imageIndex];

    }

    if(img2){

        img2.src =
            slideshowImages[imageIndex];

    }

}

setInterval(
    rotateSlides,
    4000
);

// ======================
// INDULÁS
// ======================


loadWorkflowSettings();

loadState();

renderWorkflowSettings();

updateNextTask();
updateOvenPanel();
refreshCards();

const popupContinue =
    document.getElementById(
        "popupContinue"
    );

if(popupContinue){

    popupContinue.addEventListener(
        "click",
        () => {
		    stopWarningSound();
			
            document
                .getElementById(
                    "taskPopup"
                )
                .classList.add(
                    "hidden"
                );

            if(warningBread){

                advanceBread(
                    warningBread
                );

                warningBread = null;

                saveState();
                updateNextTask();
                updateOvenPanel();
                refreshCards();
            }
        }
    );
}
// ======================
// START GOMBOK
// ======================

const startBtn =
    document.getElementById(
        "startBtn"
    );

if(startBtn){

    startBtn.addEventListener(
        "click",
        () => {

            const bread =
                breads.find(
                    b => !b.started
                );

            if(!bread){
                return;
            }

            bread.started = true;

            bread.currentStep = 0;

            bread.remainingSeconds =
                workflow[0].duration * 60;

            saveState();

            updateNextTask();
            
            updateOvenPanel();
            
            refreshCards();

        }
    );

}

document
    .querySelectorAll(".reset-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const card =
                    button.closest(
                        ".bread-card"
                    );

                const breadId =
                    Number(
                        card.id.replace(
                            "bread",
                            ""
                        )
                    );

                resetFromBread(
                    breadId
                );

            }
        );

    });   // <<< EZ HIÁNYZIK

const saveWorkflowBtn =
    document.getElementById(
        "saveWorkflowBtn"
    );

if(saveWorkflowBtn){
console.log("SAVE GOMB REGISZTRALVA");
saveWorkflowBtn.addEventListener(
    "click",
    () => {

        console.log("CLICK");

        document
            .querySelectorAll(
                "#workflowSettings input"
            )
            .forEach(input => {

                const index =
                    Number(input.dataset.index);

                workflow[index].duration =
                    Number(input.value);

            });

        console.log(
            "MENTETT:",
            workflow[0]
        );

        localStorage.setItem(
            "workflowSettings",
            JSON.stringify(workflow)
        );
    }
);
}
function loadWorkflowSettings(){

    const saved =
        localStorage.getItem(
            "workflowSettings"
        );

    if(!saved){
        return;
    }

    const loaded =
        JSON.parse(saved);

    loaded.forEach(
        (step,index) => {

            workflow[index].duration =
                step.duration;

        }
    );

}
