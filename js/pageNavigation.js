import Swup from "https://cdn.jsdelivr.net/npm/swup@4/+esm";
import SwupHeadPlugin from "https://cdn.jsdelivr.net/npm/@swup/head-plugin@2/+esm";


const swup = new Swup({
    containers: [
        "#swup",
        "#page-modals"
    ],

    plugins: [
        new SwupHeadPlugin({
            awaitAssets: true,
            persistTags: "script[src]"
        })
    ]
});

// ========================================
// INICJALIZACJA PODSTRON
// ========================================

const PAGE_INITIALIZERS = {
    "fixtures.html": async () => {
        const module = await import("./leagueFixtures.js");
        module.initFixturesPage();
    },

    "results.html": async () => {
        const resultsModule = await import("./results.js");
        resultsModule.initResultsPage();
    },

    "tournaments.html": async () => {
        const module = await import("./tournaments.js");
        module.initTournamentsPage();
    },

    "stats.html": async () => {
        const module = await import("./clubStats.js");
        module.initClubStatsPage();
    },

    "gallery.html": async () => {
        const module = await import("./gallery.js");
        module.initGalleryPage();
    }
};

function getCurrentPage() {
    const segments = window.location.pathname
        .split("/")
        .filter(Boolean);

    return (segments.pop() || "index.html").toLowerCase();
}

// ========================================
// GOATCOUNTER – WIRTUALNE ODSŁONY
// ========================================

function updateVirtualPageView() {
    if (
        window.goatcounter &&
        typeof window.goatcounter.count === "function"
    ) {
        window.goatcounter.count({
            path: window.location.pathname + window.location.search,
            title: document.title
        });
    }
}

// ========================================
// INICJALIZACJA AKTUALNEJ STRONY
// ========================================

async function initializeCurrentPage() {
    const page = getCurrentPage();

    // Aktualizacja aktywnego linku w navbarze.
    window.updateActivePage?.();

    // Ponowne zastosowanie języka do nowej zawartości.
    window.refreshSiteLanguage?.();

    // Uruchomienie modułu konkretnej podstrony.
    const initializer = PAGE_INITIALIZERS[page];

    if (initializer) {
        try {
            await initializer();
        } catch (error) {
            console.error(
                `Nie udało się zainicjalizować ${page}:`,
                error
            );
        }
    }

    // Ponowne tłumaczenie elementów wygenerowanych przez JavaScript.
    window.refreshSiteLanguage?.();
}

// ========================================
// HOOKI SWUP
// ========================================

// Udostępniamy instancję do debugowania.
window.swup = swup;

// Wywoływane po każdej zmianie podstrony.
swup.hooks.on("page:view", async () => {
    await initializeCurrentPage();
    updateVirtualPageView();
});

// ========================================
// PIERWSZE URUCHOMIENIE
// ========================================

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeCurrentPage,
        { once: true }
    );
} else {
    initializeCurrentPage();
}
