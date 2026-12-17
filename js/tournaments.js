
import { renderStandingsRows } from "./standingsTable.js";
import { clubScoreColor, highlightClub } from "./matchUtils.js";
import { tournamentResultsData } from "./tournamentsData.js";
import { standingsData } from "./tournamentsStandingsData.js";

// ========================================
// INICJALIZACJA STRONY TURNIEJÓW
// ========================================

export function initTournamentsPage() {

    const tableBody = document.getElementById("resultsTableBody");
    const seasonButton = document.getElementById("seasonDropdown");
    const standingsTableBody = document.getElementById("standingsTableBody");
    const seasonTitle = document.getElementById("seasonTitle");
    const medalIcon = document.getElementById("medalIcon");
    const pdfLink = document.getElementById("pdfLink");
    const resultsModalEl = document.getElementById("resultsModal");

    // Zabezpieczenie przed wielokrotną inicjalizacją.
    if (!tableBody || tableBody.dataset.initialized === "true") {
        return;
    }

    tableBody.dataset.initialized = "true";

    // ========================================
    // KONFIGURACJA TURNIEJÓW
    // ========================================

    const DEFAULT_SEASON = "Turniej Futsal - Gorlice 2026";

    const seasonMedals = {
        "Turniej Małego Pola - Gorlice 2019": "images/pedestal-podium.svg",
        "Turniej Małego Pola - Gorlice 2021": "images/bronze-medal-static.svg",
        "Turniej Futsal - Gorlice 2025": "images/pedestal-podium.svg",
        "Turniej Małego Pola - Sękowa 2025": "images/pedestal-podium.svg",
        "Turniej Futsal - Gorlice 2026": "images/gold-medal-static.svg"
    };

    const seasonPdfs = {
        "Turniej Małego Pola - Gorlice 2019": "male-pole-2019.pdf",
        "Turniej Małego Pola - Gorlice 2021": "male-pole-2021.pdf",
        "Turniej Futsal - Gorlice 2025": "turniej_futsal_2025.pdf",
        "Turniej Małego Pola - Sękowa 2025": "male-pole-2025.pdf",
        "Turniej Futsal - Gorlice 2026": "turniej_futsal_2025.pdf"
    };

    let currentSeason = DEFAULT_SEASON;

    // ========================================
    // TŁUMACZENIA
    // ========================================

    function t(key) {
        return window.translations?.[window.currentLang]?.[key] || key;
    }

    // ========================================
    // WYNIKI TURNIEJÓW
    // ========================================

    function updateTable(season) {

        if (!tableBody) return;

        const matches = tournamentResultsData[season] || [];

        if (matches.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="3">${t("table.noData")}</td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = matches.map(match => {

            const scoreColor = clubScoreColor(match);
            const highlightedTeam = highlightClub(match.team);

            const scoreDisplay = match.score
                ? match.score
                : `<span data-i18n="table.toBePlayed">${t("table.toBePlayed")}</span>`;

            return `
                <tr class="match-row">
                    <td>${match.date}</td>
                    <td>${highlightedTeam}</td>
                    <td style="color: ${scoreColor};">${scoreDisplay}</td>
                </tr>
            `;

        }).join("");

    }

    // ========================================
    // UKRYWANIE PUSTYCH KOLUMN W TABELI
    // ========================================

    function hideEmptyColumns() {

        const table = standingsTableBody;

        if (!table || !resultsModalEl) return;

        const rows = table.getElementsByTagName("tr");
        const modalDialog = resultsModalEl.querySelector(".modal-dialog");

        const headers = resultsModalEl.querySelectorAll("thead th");

        if (!modalDialog || headers.length < 5) return;

        let hasMatches = false;
        let hasPoints = false;
        let hasBalance = false;

        // Przywrócenie widoczności wszystkich kolumn.
        resultsModalEl.querySelectorAll("thead th, tbody td").forEach(el => {
            el.style.display = "";
        });

        // Sprawdzenie, które kolumny zawierają dane.
        for (const row of rows) {

            const cells = row.getElementsByTagName("td");

            if (cells.length >= 5) {

                hasMatches = hasMatches || cells[2].textContent.trim() !== "";
                hasPoints = hasPoints || cells[3].textContent.trim() !== "";
                hasBalance = hasBalance || cells[4].textContent.trim() !== "";

            }

        }

        // Ukrywanie pustych nagłówków.
        if (!hasMatches) headers[2].style.display = "none";
        if (!hasPoints) headers[3].style.display = "none";
        if (!hasBalance) headers[4].style.display = "none";

        // Ukrywanie pustych komórek.
        for (const row of rows) {

            const cells = row.getElementsByTagName("td");

            if (cells.length >= 5) {

                if (!hasMatches) cells[2].style.display = "none";
                if (!hasPoints) cells[3].style.display = "none";
                if (!hasBalance) cells[4].style.display = "none";

            }

        }

        // Dopasowanie szerokości tabeli.
        if (!hasMatches && !hasPoints && !hasBalance) {

            headers[0].style.width = "20%";
            headers[1].style.width = "80%";

            modalDialog.classList.remove("modal-lg");
            modalDialog.classList.add("modal-md");

        } else {

            headers[0].style.width = "10%";
            headers[1].style.width = "50%";

            if (hasMatches) headers[2].style.width = "11%";
            if (hasPoints) headers[3].style.width = "11%";
            if (hasBalance) headers[4].style.width = "18%";

            modalDialog.classList.remove("modal-md");
            modalDialog.classList.add("modal-lg");

        }

    }

    // ========================================
    // TABELA KOŃCOWA
    // ========================================

    function loadStandings(season) {

        if (!standingsTableBody || !seasonTitle) return;

        seasonTitle.textContent = season;

        const standings = standingsData[season] || [];

        renderStandingsRows(
            standingsTableBody,
            standings,
            { emptyMissing: true }
        );

        hideEmptyColumns();

    }

    // ========================================
    // MEDALE
    // ========================================

    function updateMedal(season) {

        if (!medalIcon) return;

        if (seasonMedals[season]) {
            medalIcon.src = seasonMedals[season];
        }

    }

    // ========================================
    // PDF
    // ========================================

    function updatePdfLink(season) {

        if (!pdfLink) return;

        const pdfFilename = seasonPdfs[season];

        if (!pdfFilename) {
            pdfLink.removeAttribute("href");
            return;
        }

        pdfLink.href = `pdf/tournaments/${pdfFilename}`;

    }

    // ========================================
    // ZMIANA TURNIEJU
    // ========================================

    function changeSeason(season) {

        currentSeason = season;

        if (seasonButton) {
            seasonButton.textContent = season;
        }

        updateTable(season);
        loadStandings(season);
        updateMedal(season);
        updatePdfLink(season);

    }

    // ========================================
    // OBSŁUGA MENU TURNIEJÓW
    // ========================================

    const seasonMenu = seasonButton?.parentElement.querySelector(
        ".dropdown-menu"
    );

    seasonMenu?.addEventListener("click", event => {

        const item = event.target.closest(".dropdown-item");

        if (!item || !seasonMenu.contains(item)) {
            return;
        }

        const selectedSeason = item.textContent.trim();

        changeSeason(selectedSeason);

    });

    // ========================================
    // MODAL TABELI KOŃCOWEJ
    // ========================================

    if (resultsModalEl) {

        resultsModalEl.addEventListener("shown.bs.modal", () => {

            hideEmptyColumns();

        });

    }

    if (medalIcon && resultsModalEl) {

        medalIcon.addEventListener("click", () => {

            loadStandings(currentSeason);

            const modalElement = document.getElementById("resultsModal");

            let modal = bootstrap.Modal.getInstance(modalElement);

            if (!modal) {
                modal = new bootstrap.Modal(modalElement);
            }

            modal.show();

        });

    }

    // ========================================
    // DOMYŚLNY TURNIEJ
    // ========================================

    changeSeason(DEFAULT_SEASON);

    console.log("Tournaments page initialized.");

}
