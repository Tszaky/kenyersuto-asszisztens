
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

loadWorkflowSettings();
renderWorkflowSettings();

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