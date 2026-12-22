

let warningSound = null;
// Kiválasztott kenyerek száma
let selectedBreadCount =
    Number(localStorage.getItem("selectedBreadCount")) || 0;
// ======================
// KÉPERNYŐ ÉBREN TARTÁSA
// ======================
const APP_VERSION = "2026-12-11 14:40";
let screenWakeLock = null;

let wakeLockWanted = false;

function updateWakeLockStatus(text) {
    const status = document.getElementById("wakeLockStatus");

    if (status) {
        status.textContent = text;
    }
}

async function enableScreenWakeLock() {
    wakeLockWanted = true;

    if (!("wakeLock" in navigator)) {
        updateWakeLockStatus("Nem támogatott");
        return;
    }

    if (document.visibilityState !== "visible") {
        updateWakeLockStatus("Az oldal nem aktív");
        return;
    }

    if (screenWakeLock && !screenWakeLock.released) {
        updateWakeLockStatus("✅ Aktív");
        return;
    }

    try {
        const lock = await navigator.wakeLock.request("screen");

        if (!wakeLockWanted) {
            await lock.release();
            return;
        }

        screenWakeLock = lock;
        updateWakeLockStatus("✅ Aktív");

        lock.addEventListener("release", () => {
            if (screenWakeLock === lock) {
                screenWakeLock = null;
            }

            if (wakeLockWanted) {
                updateWakeLockStatus("⚠️ Ébren tartás megszakadt");
            } else {
                updateWakeLockStatus("Kikapcsolva");
            }
        });

    } catch (error) {
        updateWakeLockStatus("⚠️ Nem sikerült");
        console.warn("Wake Lock hiba:", error);
    }
}

async function disableScreenWakeLock() {
    wakeLockWanted = false;

    const lock = screenWakeLock;
    screenWakeLock = null;

    if (lock && !lock.released) {
        await lock.release();
    }

    updateWakeLockStatus("Kikapcsolva");
}

document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("wakeLockToggle");

    if (!toggle) return;

    toggle.addEventListener("change", () => {
        if (toggle.checked) {
            enableScreenWakeLock();
        } else {
            disableScreenWakeLock();
        }
    });
});

document.addEventListener("visibilitychange", () => {
    if (
        document.visibilityState === "visible" &&
        wakeLockWanted
    ) {
        enableScreenWakeLock();
    }
});
// ======================
// KÉPEK
// ======================
// ======================
// RECEPTHEZ TARTOZÓ DIAVETÍTÉS
// ======================

const savedRecipe = JSON.parse(
    localStorage.getItem("selectedRecipe")
);

let slideshowImages =
    Array.isArray(savedRecipe?.slideshowImages) &&
    savedRecipe.slideshowImages.length > 0
        ? [...savedRecipe.slideshowImages]
        : JSON.parse(
            localStorage.getItem("selectedBreadImages")
          ) || [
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
        name: "1;Tészta összeállítása",
		type: "manual",
        duration: 0
    },
    {
        name: "2;Gyúrás, dagasztás",
		type: "timer",
        duration: 10
    },
    {
        name: "3;1.Hajtogatás + Pihentetés",
		type: "timer",
        duration: 32
    },

    {
        name: "4;2.Hajtogatás + Pihentetés",
		type: "timer",
        duration: 32
    },

    {
        name: "5;3.Hajtogatás + Formázás + Szakajtós kelesztés",
		type: "timer",
        duration: 34
    },

    {
        name: "6;Sütés fedett fazékban",
		type: "timer",
        duration: 45
    },

    {
        name: "7;Kivétel fazékból + Sütés rácson",
		type: "baking",
        duration: 10
    },

    {
        name: "Kész",
		type: "baking",
        duration: 0
    }

];
// ======================
// TÖBB KENYÉR ÜTEMEZÉSE
// ======================

// Sütőváltás ideje
const OVEN_CHANGE_MINUTES = 3;

// Előzetes figyelmeztetés
const NEXT_BREAD_WARNING_MINUTES = 2;
let activeWorkflow = workflow;

// Következő kenyerek figyelmeztetési állapota
const nextBreadAlerts = {
    2: {
        warningShown: false,
        startShown: false
    },
    3: {
        warningShown: false,
        startShown: false
    }
};
const selectedRecipe =
    JSON.parse(
        localStorage.getItem(
            "selectedRecipe"
        )
    );

if(
    selectedRecipe &&
    selectedRecipe.workflow
){
    activeWorkflow =
        selectedRecipe.workflow;
}
// ======================
// KENYEREK
// ======================


const breads = [
    {
        id: 1,
        name: "Kenyér #1",
        currentStep: 0,
        remainingSeconds: 0,
		stepEndTime: null,
        started: false,
        completed: false,
		
        preheatReminderShown: false,
        ovenPreheatStarted: false,
        stepWarningShown: false,
        stepAcknowledged: false,
		ovenAlertShown: false
    },

    {
        id: 2,
        name: "Kenyér #2",
        currentStep: 0,
        remainingSeconds: 0,
		stepEndTime: null,
        started: false,
        completed: false,
		
        preheatReminderShown: false,
        ovenPreheatStarted: false,
        stepWarningShown: false,
        stepAcknowledged: false,
		ovenAlertShown: false
    },

    {
        id: 3,
        name: "Kenyér #3",
        currentStep: 0,
        remainingSeconds: 0,
		stepEndTime: null,
        started: false,
        completed: false,

        preheatReminderShown: false,
        ovenPreheatStarted: false,
        stepWarningShown: false,
        stepAcknowledged: false,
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
let ovenWarningBread = null;
let pendingStartBreadId = null;

// ======================
// ÉRTESÍTÉSEK SORBA ÁLLÍTÁSA
// ======================

// Várakozó értesítések
const notificationQueue = [];

// Jelenleg megjelenített értesítés
let activeNotification = null;

// Új értesítés felvétele
function queueNotification(notification) {

// Az értesítés esedékességének rögzítése
    if (notification.dueAt == null) {
        notification.dueAt = Date.now();
    }

    notificationQueue.push(notification);

    showNextNotification();
}

// Következő értesítés megjelenítése
function showNextNotification() {

    // Ha már van nyitott értesítés, várunk
    if (activeNotification !== null) {
        return;
    }

    // Ha nincs várakozó értesítés
    if (notificationQueue.length === 0) {
        return;
    }
    // Következő értesítés kivétele a sorból
    activeNotification = notificationQueue.shift();

    const popup = document.getElementById("taskPopup");
    const text = document.getElementById("popupText");
    const button = document.getElementById("popupContinue");

    text.innerHTML = activeNotification.message;

    button.textContent = activeNotification.buttonText;

    popup.classList.remove("hidden");

    startWarningSound();
}
// ======================
// MOZGATHATÓ ÉRTESÍTŐABLAK
// ======================

const draggablePopup =
    document.querySelector(".task-popup-content");

if (draggablePopup) {

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;

    draggablePopup.addEventListener("pointerdown", (event) => {

        if (event.target.closest("button")) return;

        dragging = true;

        startX = event.clientX - offsetX;
        startY = event.clientY - offsetY;

        draggablePopup.setPointerCapture(event.pointerId);
        draggablePopup.style.cursor = "grabbing";
    });

    draggablePopup.addEventListener("pointermove", (event) => {

        if (!dragging) return;

        offsetX = event.clientX - startX;
        offsetY = event.clientY - startY;

        draggablePopup.style.transform =
            `translate(${offsetX}px, ${offsetY}px)`;
    });

    function stopDragging() {
        dragging = false;
        draggablePopup.style.cursor = "grab";
    }

    draggablePopup.addEventListener(
        "pointerup",
        stopDragging
    );

    draggablePopup.addEventListener(
        "pointercancel",
        stopDragging
    );
}
// Értesítések alaphelyzetbe állítása
function resetNotifications() {

    notificationQueue.length = 0;
    activeNotification = null;

    warningBread = null;
    ovenWarningBread = null;
    pendingStartBreadId = null;

    stopWarningSound();

    document.getElementById("taskPopup")
        ?.classList.add("hidden");

    nextBreadAlerts[2].warningShown = false;
    nextBreadAlerts[2].startShown = false;

    nextBreadAlerts[3].warningShown = false;
    nextBreadAlerts[3].startShown = false;
}
function showStepWarning(bread) {

    const currentStep =
        activeWorkflow[bread.currentStep];

    const nextStep =
        activeWorkflow[bread.currentStep + 1];

    queueNotification({
        type: "step",
        breadId: bread.id,
        stepIndex: bread.currentStep,

        message: `
            <div class="popup-bread">
                🍞 ${bread.name}
            </div>

            <div class="popup-step">
                ⏰ Befejeződő művelet:<br>
                <strong>${currentStep.name}</strong>
            </div>

            ${nextStep ? `
                <div class="popup-next-step">
                    ➡️ Következő művelet:<br>
                    <strong>${nextStep.name}</strong>
                </div>
            ` : ""}

            <div class="popup-alert">
                ⏰ Emeld fel a segged, meló van!
            </div>
        `,

        buttonText: "✅ Értettem"
    });
}
function showOvenPopup(bread) {

    queueNotification({
        type: "oven",
        breadId: bread.id,

        message: `
            <div class="popup-bread">
                🔥 Sütő
            </div>

            <div class="popup-step">
                ${bread.name}
            </div>

            <div class="popup-alert">
                🔥 Kapcsold be a sütőt!
            </div>
        `,

        buttonText: "✅ Értettem"
    });


}

// ======================
// KÖVETKEZŐ KENYÉR FIGYELMEZTETÉS
// ======================

function showNextBreadPopup(breadId, isStart) {

    // Csak kiválasztott kenyér kaphat értesítést
    if (
        breadId < 2 ||
        breadId > selectedBreadCount
    ) {
        return;
    }

    const message = isStart
        ? "🍞 Kezdheted a kenyér előkészítését!"
        : "🔔 Két perc múlva kezdheted az előkészítést!";

    queueNotification({

        type: isStart ? "start" : "warning",

        breadId: breadId,

        message: `
            <div class="popup-bread">
                🍞 Kenyér #${breadId}
            </div>

            <div class="popup-alert">
                ${message}
            </div>
        `,

        buttonText: isStart
            ? `▶ Kenyér #${breadId} indítása`
            : "✅ Értettem"

    });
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

		bread.stepEndTime =
			loadedBreads[index].stepEndTime ?? null;

		bread.started =
			loadedBreads[index].started;

        bread.completed =
            loadedBreads[index].completed;
		bread.awaitingCompletion =
			loadedBreads[index].awaitingCompletion === true;
			
	// Művelet jóváhagyására vár
		bread.awaitingStepConfirmation =
			loadedBreads[index].awaitingStepConfirmation === true;
        bread.stepWarningShown = loadedBreads[index].stepWarningShown === true;
        bread.stepAcknowledged = loadedBreads[index].stepAcknowledged === true;
	
    });
}
// ======================
// ELŐREHALADÁS
// ======================

function getProgress(bread){

    const totalSteps =
        activeWorkflow.length - 1;

    return Math.round(
        (bread.currentStep / totalSteps)
        * 100
    );

}
// ======================
// TELJES HÁTRALÉVŐ IDŐ
// ======================

function getTotalRemainingMinutes(bread){

    let total = 0;

    if(
			activeWorkflow[
            bread.currentStep
        ].type === "timer"
    ){
        total =
            Math.ceil(
                bread.remainingSeconds / 60
            );
    }

    for(
        let i = bread.currentStep + 1;
        i < activeWorkflow.length;
        i++
    ){

        if(
            activeWorkflow[i].type === "timer"
        ){
            total += activeWorkflow[i].duration;
		}

    }

    return Math.ceil(total);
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
    bread.stepAcknowledged = false;
	bread.awaitingStepConfirmation = false;

if (
    bread.currentStep >= activeWorkflow.length
) {
    bread.currentStep =
        activeWorkflow.length - 1;

    bread.awaitingCompletion = true;
    bread.remainingSeconds = 0;
    bread.stepEndTime = null;

    queueNotification({
        type: "complete",
        breadId: bread.id,

        message: `
            <div class="popup-bread">
                🍞 Kenyér #${bread.id}
            </div>

            <div class="popup-alert">
                ✅ A kenyér elkészült!
            </div>

            <div class="popup-step">
                Vedd ki a sütőből!
            </div>
        `,

        buttonText: `✅ Kenyér #${bread.id} kész`
    });

    return;
}


    bread.remainingSeconds =
        activeWorkflow[
            bread.currentStep
        ].duration * 60;
		
		// Az új lépés tervezett befejezési időpontja
bread.stepEndTime =
    bread.remainingSeconds > 0
        ? Date.now() + bread.remainingSeconds * 1000
        : null;

// A beégetett recept nulla idejű "Kész" lépését átugorjuk.
if (bread.remainingSeconds === 0 &&
    bread.currentStep === activeWorkflow.length - 1) {
    advanceBread(bread);
}
}
function resetBread(bread){

    bread.currentStep = 0;

    bread.remainingSeconds = 0;
	bread.stepEndTime = null;
	
    bread.started = false;
	
	bread.ovenAlertShown = false;
	bread.stepWarningShown = false;
    bread.stepAcknowledged = false;
	bread.ovenPreheatStarted = false;
	bread.preheatReminderShown = false;
    bread.completed = false;
	bread.awaitingCompletion = false;
	bread.awaitingStepConfirmation = false;
}
function resetAllBreads(){

    breads.forEach(bread => {

        resetBread(bread);

    });

    saveState();

}
// ======================
// KENYÉR BEFEJEZÉSE
// ======================

function completeBread(breadId) {

    const bread = breads.find(
        b => b.id === breadId
    );

    if (!bread) return;

// Csak a befejezésre váró kenyér zárható le
if (
    !bread.started ||
    bread.completed ||
    bread.awaitingCompletion !== true
) {
    return;
}

bread.completed = true;
bread.awaitingCompletion = false;
bread.remainingSeconds = 0;
bread.stepEndTime = null;

    // Csak a saját figyelmeztetését nyugtázzuk
    if (warningBread === bread) {

        stopWarningSound();
        warningBread = null;

        document
            .getElementById("taskPopup")
            ?.classList.add("hidden");
    }

saveState();
updateNextTask();
updateOvenPanel();
refreshCards();
updateStartBread1Button();
}
function resetFromBread(breadId){

    stopWarningSound();

    warningBread = null;
    ovenWarningBread = null;

    document
        .getElementById("taskPopup")
        .classList.add("hidden");

    breads.forEach(bread => {

        if(bread.id >= breadId){

            resetBread(bread);

        }

    });

    saveState();
    updateNextTask();
    updateOvenPanel();
    refreshCards();
    updateStartBread1Button();
}


// ======================
// KÖVETKEZŐ TEENDŐ PANEL
// ======================

function updateNextTask(){
    const manualNextBtn =
        document.getElementById("manualNextBtn");

    const bread1 = breads.find(
        bread => bread.id === 1
    );

    const showManualButton =
        bread1 &&
        bread1.started &&
        !bread1.completed &&
        bread1.currentStep === 0 &&
        activeWorkflow[0]?.type === "manual";

    //if(manualNextBtn){
      //  manualNextBtn.style.display =
        //    showManualButton ? "" : "none";
   // }
if (manualNextBtn) {
    manualNextBtn.style.display =
        showManualButton ? "" : "none";
}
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
        bread.started &&
        !bread.completed
    ){

        if(
            nextBread === null ||
            bread.remainingSeconds <
            nextBread.remainingSeconds
        ){
            nextBread = bread;
        }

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
                "📋 Várakozás";
        }

        return;

    }

if(countdown){

    const currentStep =
        activeWorkflow[
            nextBread.currentStep
        ];

    if(
        currentStep &&
        currentStep.type === "manual"
    ){

        countdown.textContent =
            "🔧 Katt a Kézi tovább gombra";
countdown.style.fontSize = "1.8rem";

    }
	
    else{
countdown.style.fontSize = "2.5rem";
        countdown.textContent =
            formatTime(
                nextBread.remainingSeconds
            );

    }

}

    if(taskBread){

        taskBread.textContent =
            "🍞 " +
            nextBread.name;

    }

    if(taskProcess){

        taskProcess.textContent =
            activeWorkflow[
                nextBread.currentStep
            ].name;

    }

}
// ======================
// SÜTŐ PANEL
// ======================

function getTimeUntilBaking(bread){

   const bakingStep =
    activeWorkflow.findIndex(
        step => step.type === "baking"
    );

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
            activeWorkflow[i].duration * 60;
    }

    return remaining;
}

// ======================
// KÖVETKEZŐ KENYÉR ÜTEMEZÉSE
// ======================

// ======================
// KÖVETKEZŐ KENYÉR ÜTEMEZÉSE
// ======================

function getNextBreadStartTime(previousBread){

if(
    !previousBread ||
    !previousBread.started
){
    return null;
}

    // Első sütési lépés
    const firstBakingIndex =
        activeWorkflow.findIndex(
            step => step.type === "baking"
        );

    if(firstBakingIndex === -1){
        return null;
    }

    // Utolsó sütési lépés
    let lastBakingIndex = firstBakingIndex;

    while(
        lastBakingIndex + 1 < activeWorkflow.length &&
        activeWorkflow[lastBakingIndex + 1].type === "baking"
    ){
        lastBakingIndex++;
    }

    // Mennyi idő van az előző kenyér
    // sütésének végéig?
    let remainingSeconds =
        previousBread.remainingSeconds;

    for(
        let i = previousBread.currentStep + 1;
        i <= lastBakingIndex;
        i++
    ){
        remainingSeconds +=
            Number(activeWorkflow[i].duration || 0) * 60;
    }

    // Mennyi idő kell a következő kenyérnek
    // az első sütési lépésig?
let preparationSeconds = 0;

for(
    let i = 0;
    i < firstBakingIndex;
    i++
){
    const step = activeWorkflow[i];

	if(step.type !== "manual"){
		preparationSeconds +=
			Number(step.duration || 0) * 60;
	}
}

    // 3 perc sütőváltás
    const ovenChangeSeconds =
        OVEN_CHANGE_MINUTES * 60;

    // A következő kenyér időzített
    // munkafolyamatának indítása
    return (
        remainingSeconds +
        ovenChangeSeconds -
        preparationSeconds
    );
}

// ======================
// KÖVETKEZŐ KENYEREK FIGYELÉSE
// ======================

function checkNextBreadSchedule(){

        for(let i = 1; i < Math.min(selectedBreadCount, breads.length); i++){

        const previousBread = breads[i - 1];
        const nextBread = breads[i];

        if(nextBread.started){
            continue;
        }

        const seconds =
            getNextBreadStartTime(previousBread);

        if(seconds === null){
            continue;
        }

        const alerts =
            nextBreadAlerts[nextBread.id];

        if(!alerts){
            continue;
        }

        // Indítás esedékes
        if(seconds <= 0){

            if(!alerts.startShown){

                alerts.startShown = true;
                alerts.warningShown = true;

showNextBreadPopup(nextBread.id, true);

            }

        }

        // Kétperces előzetes figyelmeztetés
        else if(
            seconds <= NEXT_BREAD_WARNING_MINUTES * 60
        ){

            if(!alerts.warningShown){

                alerts.warningShown = true;

showNextBreadPopup(nextBread.id, false);

            }

        }

    }

}
// ======================
// SÜTŐ PANEL
// ======================
function updateOvenPanel(){
	
	const ovenTimeLabel =
    document.getElementById("ovenTimeLabel");
	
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
            activeWorkflow[
                bread.currentStep
            ]?.type === "baking"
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

    activeWorkflow.forEach((step,index) => {
		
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
)
if(step.type === "manual"){
    icon = "🔧";
}
else if(step.type === "baking"){
    icon = "🔥";
}
else{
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
	if(ovenTimeLabel){
    ovenTimeLabel.textContent = "Sütő bekapcsolása:";
}

    if(activeBread){
		
	if(ovenTimeLabel){
    ovenTimeLabel.textContent = "Sütés vége:";
}	
if(
    activeWorkflow[
        activeBread.currentStep
    ]?.type === "baking"
){
    ovenStatus.textContent =
        "Sütés folyamatban";
}
else{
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
        activeWorkflow[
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
if(ovenBread){
    ovenBread.textContent =
        "Kenyér #" + nextBakeBread.id;
}
    const bakeInSeconds =
        getTimeUntilBaking(
            nextBakeBread
        );

const preheatMinutes =
    Number(selectedRecipe?.oven?.preheatMinutes ?? 20);

const preheatInSeconds =
    bakeInSeconds -
    preheatMinutes * 60;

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
    nextBakeBread.ovenPreheatStarted
        ? "Sütő melegszik"
        : "Bekapcsolás szükséges";
if(nextBakeBread.ovenPreheatStarted){

    if(ovenTimeLabel){
        ovenTimeLabel.textContent =
            "Sütő bekapcsolva:";
    }

    ovenRemaining.textContent = "✅";

}
        ovenNextTime.textContent =
            "Előmelegítés";

if(!nextBakeBread.ovenPreheatStarted){
    ovenRemaining.textContent = "MOST";
}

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

    activeWorkflow.forEach(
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

// A kenyérkártya összecsukása
const shouldCollapse =
    bread.completed === true ||
    (
        bread.id > 1 &&
        !bread.started &&
        bread.id > selectedBreadCount
    );

card.classList.toggle(
    "is-completed",
    shouldCollapse
);		
			
	// Befejezett kenyér megjelenítése
if (bread.completed) {

    const processTitle =
        card.querySelector(".process-title");

    const remainingTime =
        card.querySelector(".remaining-time");

    const finishTime =
        card.querySelector(".finish-time");

    const workflowContainer =
        card.querySelector(".workflow");

    if (processTitle) {
        processTitle.textContent = "Nem aktív";
    }

    if (remainingTime) {
        remainingTime.textContent = "";
    }

    if (finishTime) {
        finishTime.textContent = "";
    }

    if (workflowContainer) {
        workflowContainer.innerHTML = "";
    }

    return;
}
// Lezárt kenyér gombjainak letiltása
const completeBtn =
    card.querySelector(".bread-complete-btn");

const resetBtn =
    card.querySelector(".reset-btn");

if (completeBtn) {
    completeBtn.disabled = true;
}

if (resetBtn) {
    resetBtn.disabled = bread.completed === true;
}
// Kész gomb állapotának frissítése
const completeButton =
    card.querySelector(".bread-complete-btn");

if (completeButton) {

    completeButton.disabled = !(
        bread.started &&
        !bread.completed &&
        bread.awaitingCompletion === true
    );

}
        // Folyamat neve

        if(processTitle){

            if(!bread.started){

                processTitle.textContent =
                    "Még nem indult";

            }
else{



    processTitle.textContent =
        activeWorkflow[
            bread.currentStep
        ]?.name || "Nincs lépés";

}

        }


// Hátralévő idő

if(remainingTime){

    if(!bread.started){

        remainingTime.textContent = "";

    }
    else{

        const currentStep =
            activeWorkflow[
                bread.currentStep
            ];

        if(
            currentStep &&
            currentStep.type === "manual"
        ){

            remainingTime.textContent =
                "🔧 A kézi lépés! Ha kész, nyomj Tovább gombot!";

        }
        else{

            remainingTime.textContent =
                "⏳ " +
                formatTime(
                    bread.remainingSeconds
                );

        }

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



        // Workflow lista

        if(workflowContainer){

            workflowContainer.innerHTML = "";

            if(!bread.started){

                workflowContainer.innerHTML =
                    "<div>⚪ Még nem indult</div>";

            }
            else{

                activeWorkflow.forEach(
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

			if(progressBar){

				progressBar.style.width =
					getProgress(bread) + "%";

			}
	}

                        workflowContainer.appendChild(item);

                    }
                );

            }

        }

    });
      updateStartBread1Button();
}

// ======================
// VISSZASZÁMLÁLÓ - VALÓS IDŐ
// ======================

setInterval(() => {

    const now = Date.now();

    breads.forEach(bread => {

	if (
		bread.started &&
		!bread.completed &&
		!bread.awaitingCompletion &&
		!bread.awaitingStepConfirmation &&
		bread.remainingSeconds > 0
	) {


            // Régi mentés esetén, ha nincs időbélyeg
            if (!bread.stepEndTime) {
                bread.stepEndTime =
                    now + bread.remainingSeconds * 1000;
            }

            // Valós hátralévő idő kiszámítása
            bread.remainingSeconds = Math.max(
                0,
                Math.ceil(
                    (bread.stepEndTime - now) / 1000
                )
            );

            // 30 másodperces figyelmeztetés
            if (
                bread.remainingSeconds <= 30 &&
                !bread.stepWarningShown
            ) {
                bread.stepWarningShown = true;
                showStepWarning(bread);
            }

        // Lejáratkor csak akkor lép tovább, ha a figyelmeztetést nyugtázták.
        if (bread.remainingSeconds === 0) {
            bread.stepEndTime = null;
            if (bread.stepAcknowledged) {
                advanceBread(bread);
            } else {
                bread.awaitingStepConfirmation = true;
            }
        }
    }

	});

    checkNextBreadSchedule();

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
// ======================
// KÉZI TOVÁBB
// ======================

const manualNextBtn =
    document.getElementById(
        "manualNextBtn"
    );

if(manualNextBtn){

    manualNextBtn.addEventListener(
        "click",
        () => {

const nextBread = breads[0];



if (
    !nextBread ||
    !nextBread.started ||
    nextBread.completed ||
    nextBread.awaitingCompletion ||
    activeWorkflow[nextBread.currentStep]?.type !== "manual"
) {
    return;
}

            advanceBread(nextBread);

            saveState();
            updateNextTask();
            updateOvenPanel();
            refreshCards();

        }
    );

}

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
// ======================
// KENYÉRKÉPEK BEÁLLÍTÁSA
// ======================

const breadImageSettingsBtn =
    document.getElementById("breadImageSettingsBtn");

const breadImagePanel =
    document.getElementById("breadImagePanel");

const closeBreadImagesBtn =
    document.getElementById("closeBreadImagesBtn");

// ======================
// KENYÉRKÉPEK BETÖLTÉSE
// ======================

async function loadBreadImageOptions() {

    const container =
        document.getElementById("breadImageOptions");

    if (!container) return;

    container.textContent = "Képek betöltése...";

    try {

        const response = await fetch("recept-fajlok.json");

        if (!response.ok) {
            throw new Error("A képlista nem érhető el.");
        }

        const data = await response.json();

const images = data.bakingImages;

        container.innerHTML = "";

        if (!Array.isArray(images) || images.length === 0) {
            container.textContent = "Nincsenek választható képek.";
            return;
        }

        images.forEach(path => {

            const label = document.createElement("label");
            label.className = "bread-image-option";

            const img = document.createElement("img");
            img.src = path;
            img.alt = path.split("/").pop();

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = path;

            const name = document.createElement("span");
            name.textContent = path.split("/").pop();

            label.appendChild(img);
            label.appendChild(checkbox);
            label.appendChild(name);

            container.appendChild(label);

        });

    } catch (error) {

        container.textContent =
            "⚠️ Nem sikerült betölteni a képeket.";

        console.error("Képbetöltési hiba:", error);

    }
}

// ======================
// KÉPVÁLASZTÓ MEGNYITÁSA
// ======================

if (breadImageSettingsBtn && breadImagePanel) {

    breadImageSettingsBtn.addEventListener("click", () => {

        breadImagePanel.classList.remove("hidden");

        loadBreadImageOptions();

    });

}
// ======================
// KIVÁLASZTOTT KÉPEK MENTÉSE
// ======================
const saveBreadImagesBtn =
    document.getElementById("saveBreadImagesBtn");

if (saveBreadImagesBtn && breadImagePanel) {
    saveBreadImagesBtn.addEventListener("click", () => {

        const selectedImages = Array.from(
            document.querySelectorAll(
                "#breadImageOptions input[type='checkbox']:checked"
            )
        ).map(checkbox => checkbox.value);

        if (selectedImages.length === 0) {
            alert("Válassz ki legalább egy képet!");
            return;
        }

        localStorage.setItem(
            "selectedBreadImages",
            JSON.stringify(selectedImages)
        );
// Diavetítés frissítése a mentett képekkel
slideshowImages = selectedImages;
imageIndex = -1;
rotateSlides();
        breadImagePanel.classList.add("hidden");

        alert("✅ Képek kiválasztása elmentve!");
    });
}
// Képválasztó bezárása
if (closeBreadImagesBtn && breadImagePanel) {

    closeBreadImagesBtn.addEventListener("click", () => {

        breadImagePanel.classList.add("hidden");

    });

}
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
	const img3 =
		document.getElementById("bread3Image");
		
	if(img1){
        img1.src =
            slideshowImages[imageIndex];

    }

    if(img2){

        img2.src =
            slideshowImages[imageIndex];

    }
	if(img3){
		img3.src =
			slideshowImages[imageIndex];
	}	
}

setInterval(
    rotateSlides,
    1000
);

// ======================
// INDULÁS
// ======================
loadWorkflowSettings();
loadState();
// Oldalfrissítés után a még nem nyugtázott figyelmeztetést visszaállítjuk.
breads.forEach(bread => {
    if (bread.started && !bread.completed &&
        !bread.awaitingCompletion &&
        (bread.awaitingStepConfirmation || bread.stepWarningShown) &&
        !bread.stepAcknowledged) {
        showStepWarning(bread);
    }
});
// Van folyamatban lévő sütés?
const hasRunningBaking = breads.some(
    bread =>
        bread.started &&
        !bread.completed
);

// Ha nincs, tiszta lappal indulunk
if (!hasRunningBaking) {

    resetAllBreads();

    selectedBreadCount = 0;

    localStorage.removeItem(
        "selectedBreadCount"
    );
}

renderWorkflowSettings();

updateNextTask();
updateOvenPanel();
refreshCards();

const popupContinue =
    document.getElementById(
        "popupContinue"
    );



if (popupContinue) {
    popupContinue.addEventListener("click", () => {

        // Az éppen megjelenített értesítés
        const notification = activeNotification;

        // Hang leállítása
        stopWarningSound();

        // Ablak bezárása
        document.getElementById("taskPopup")
            .classList.add("hidden");

        // Aktuális értesítés lezárása
        activeNotification = null;
        // Egyetlen 30 mp-es értesítés: korai nyugtázáskor csak megjegyezzük,
        // lejárat után nyugtázva azonnal továbbengedjük a saját kenyerét.
        if (notification?.type === "step") {
            const bread = breads.find(b => b.id === notification.breadId);
            if (bread && bread.started && !bread.completed &&
                bread.currentStep === notification.stepIndex &&
                !bread.awaitingCompletion) {
                bread.stepAcknowledged = true;
                if (bread.awaitingStepConfirmation ||
                    (bread.stepEndTime && Date.now() >= bread.stepEndTime)) {
                    advanceBread(bread);
                }
                saveState();
                updateNextTask();
                updateOvenPanel();
                refreshCards();
            }
        }
        // Csak indítási értesítés indíthat kenyeret
        if (notification?.type === "start") {

            const breadId = notification.breadId;

            const bread = breads.find(
                b => b.id === breadId
            );

            if (
                bread &&
                breadId >= 2 &&
                breadId <= selectedBreadCount &&
                !bread.started &&
                !bread.completed
            ) {

                // Második és harmadik kenyér indítása
                bread.started = true;

                // Első kézi lépés kihagyása
                bread.currentStep = 1;

                // Első időzített lépés
                bread.remainingSeconds =
                    Number(activeWorkflow[1]?.duration || 0) * 60;

                bread.stepEndTime =
                    bread.remainingSeconds > 0
                        ? Date.now() + bread.remainingSeconds * 1000
                        : null;

                bread.stepWarningShown = false;

                saveState();
                updateNextTask();
                updateOvenPanel();
                refreshCards();
            }
        }
// Sütő bekapcsolásának visszaigazolása
if (notification?.type === "oven") {

    const bread = breads.find(
        b => b.id === notification.breadId
    );

    if (bread) {
        bread.ovenPreheatStarted = true;
        saveState();
        updateOvenPanel();
    }
}
// Kenyér befejezésének visszaigazolása
if (notification?.type === "complete") {

    const breadId = notification.breadId;

    completeBread(breadId);
}
        // Régi értesítési állapotok törlése
        warningBread = null;
        ovenWarningBread = null;
        pendingStartBreadId = null;

        // Következő várakozó értesítés
        showNextNotification();

    });
}

// ======================
// ÚJ SÜTÉS GOMB
// ======================
const newBakingBtn =
    document.getElementById("newBakingBtn");

if (newBakingBtn) {
    newBakingBtn.addEventListener("click", () => {

        const hasActiveBread = breads.some(
            bread => bread.started && !bread.completed
        );

        if (hasActiveBread) {
            const confirmed = confirm(
                "Van még folyamatban lévő kenyér! Biztosan új sütést kezdesz?"
            );

            if (!confirmed) {
                return;
            }
        }
resetAllBreads();
resetNotifications();

// Kenyérszám-választás törlése
selectedBreadCount = 0;

localStorage.removeItem("selectedBreadCount");
updateBreadCountButtons();

updateNextTask();
updateOvenPanel();
refreshCards();
updateStartBread1Button();
    });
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

if(bread.id === 1){

    bread.currentStep = 0;
    bread.remainingSeconds = 0;

}
else{

    bread.currentStep = 1;
    bread.remainingSeconds =
        activeWorkflow[1].duration * 60;

}
// Az indított lépés tervezett befejezési időpontja
bread.stepEndTime =
    bread.remainingSeconds > 0
        ? Date.now() + bread.remainingSeconds * 1000
        : null;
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

    }); 
// ======================
// KÉSZ GOMBOK
// ======================

document
    .querySelectorAll(".bread-complete-btn")
    .forEach(button => {

        button.addEventListener("click", () => {

            const breadId = Number(
                button.dataset.breadId
            );

            completeBread(breadId);

        });

    });

const saveWorkflowBtn =
    document.getElementById(
        "saveWorkflowBtn"
    );

if(saveWorkflowBtn){

saveWorkflowBtn.addEventListener(
    "click",
    () => {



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
// ======================
// ELSŐ KENYÉR INDÍTÁSA
// ======================

function updateStartBread1Button() {
    if (!startBread1Btn) return;

    const bread = breads[0];
    const isRunning = bread.started && !bread.completed;

    startBread1Btn.classList.toggle(
        "started",
        isRunning
    );

    startBread1Btn.textContent =
        isRunning ? "✓ Elindítva" : "▶ Indítás";

    startBread1Btn.disabled =
        bread.started || bread.completed;
}

if (startBread1Btn) {
    startBread1Btn.addEventListener("click", () => {
        const bread = breads[0];

        if (bread.started || bread.completed) return;

        bread.started = true;
        bread.currentStep = 0;
        bread.remainingSeconds = 0;
        bread.stepEndTime = null;

        saveState();
        updateStartBread1Button();
        updateNextTask();
        updateOvenPanel();
        refreshCards();
    });
}

updateStartBread1Button();
// ======================
// KENYÉRSZÁM KIVÁLASZTÁSA
// ======================


const breadCountButtons =
    document.querySelectorAll(".bread-count-btn");

// Kiválasztott gomb megjelenítése
function updateBreadCountButtons() {

    breadCountButtons.forEach(button => {

        const count = Number(button.dataset.count);

        button.classList.toggle(
            "selected",
            count === selectedBreadCount
        );

        button.setAttribute(
            "aria-pressed",
            String(count === selectedBreadCount)
        );

    });
}

// Gombok kezelése
breadCountButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectedBreadCount =
            Number(button.dataset.count);

        localStorage.setItem(
            "selectedBreadCount",
            selectedBreadCount
        );

        updateBreadCountButtons();
		refreshCards();
    });

});

// Mentett választás visszaállítása
updateBreadCountButtons();
