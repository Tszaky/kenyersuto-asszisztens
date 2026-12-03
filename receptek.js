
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


renderWorkflowSettings();