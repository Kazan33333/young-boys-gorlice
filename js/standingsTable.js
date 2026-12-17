
/**
 * Renders shared standings columns with consistent ordering
 * and Young Boys Gorlice highlighting.
 */

export function renderStandingsRows(
    tableBody,
    teams,
    { emptyMissing = false } = {}
) {
    if (!tableBody) {
        console.error("Standings: tableBody element not found.");
        return;
    }

    if (!Array.isArray(teams)) {
        console.error("Standings: expected an array of teams, received:", teams);
        tableBody.innerHTML = "";
        return;
    }

    tableBody.innerHTML = "";

    teams.forEach(team => {
        if (!team) return;

        const row = document.createElement("tr");

        if (team.team === "Young Boys Gorlice") {
            row.style.color = "gold";
        }

        const getField = key => {
            const value = team[key];

            return emptyMissing
                ? (value ?? "")
                : (value ?? "");
        };

        const values = [
            team.position ?? "",
            team.team ?? "",
            getField("matches"),
            getField("points"),
            getField("balance")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = String(value);
            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });

    console.log(
        `Standings: rendered ${teams.length} teams.`
    );
}
