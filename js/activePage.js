// ========================================
// ACTIVE NAVIGATION LINK
// Kompatybilne z klasycznym ładowaniem i Swup SPA.
// ========================================

function getPageName(pathname = window.location.pathname) {
    const segments = pathname.split("/").filter(Boolean);
    return (segments.pop() || "index.html").toLowerCase();
}

window.updateActivePage = function () {
    const currentPage = getPageName();

    document.querySelectorAll(".navbar .nav-link[href]").forEach(link => {
        link.classList.remove("active-page");

        const href = link.getAttribute("href");

        if (!href || href.startsWith("#") || href.startsWith("javascript:")) {
            return;
        }

        let linkUrl;

        try {
            linkUrl = new URL(href, window.location.href);
        } catch {
            return;
        }

        if (linkUrl.origin !== window.location.origin) {
            return;
        }

        const linkPage = getPageName(linkUrl.pathname);

        if (linkPage === currentPage) {
            link.classList.add("active-page");
        }
    });
};

// Pierwsze uruchomienie przy zwykłym wejściu na stronę.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.updateActivePage, {
        once: true
    });
} else {
    window.updateActivePage();
}
