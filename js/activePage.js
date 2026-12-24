// ========================================
// ACTIVE NAVIGATION LINK + FUTSAL SUBMENU
// Kompatybilne z klasycznym ładowaniem i Swup SPA.
// ========================================

function getPageName(pathname = window.location.pathname) {
    const segments = pathname.split("/").filter(Boolean);
    return (segments.pop() || "index.html").toLowerCase();
}

function setFutsalMenuOpen(item, isOpen) {
    if (!item) return;

    const toggle = item.querySelector(".futsal-dropdown-toggle");
    item.classList.toggle("is-open", isOpen);
    toggle?.setAttribute("aria-expanded", String(isOpen));
}

window.updateActivePage = function () {
    const currentPage = getPageName();
    const links = document.querySelectorAll(".navbar .nav-link[href]");

    links.forEach(link => {
        link.classList.remove("active-page");
        link.removeAttribute("aria-current");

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

        if (getPageName(linkUrl.pathname) === currentPage) {
            link.classList.add("active-page");
            link.setAttribute("aria-current", "page");
        }
    });

    // Gdy aktywną stroną jest Terminarz lub Wyniki,
    // podświetlamy również Futsal League i otwieramy podmenu.
    const futsalItem = document.querySelector(".futsal-nav-item");

    if (futsalItem) {
        const hasActiveChild = Boolean(
            futsalItem.querySelector(".futsal-submenu .active-page")
        );

        futsalItem.classList.toggle("has-active-child", hasActiveChild);
        futsalItem.querySelector(".futsal-dropdown-toggle")
            ?.classList.toggle("active-page", hasActiveChild);

        setFutsalMenuOpen(futsalItem, hasActiveChild);
    }
};

// Rozwijanie / zwijanie Futsal League. Delegacja sprawia,
// że obsługa pozostaje aktywna po nawigacji Swup.
document.addEventListener("click", event => {
    const toggle = event.target.closest(".futsal-dropdown-toggle");

    if (toggle) {
        const item = toggle.closest(".futsal-nav-item");
        const shouldOpen = !item.classList.contains("is-open");
        setFutsalMenuOpen(item, shouldOpen);
        return;
    }

    // Kliknięcie poza menu zamyka ręcznie rozwinięte podmenu.
    const futsalItem = document.querySelector(".futsal-nav-item");

    if (futsalItem && !futsalItem.contains(event.target)) {
        setFutsalMenuOpen(futsalItem, false);
    }
});

// Pierwsze uruchomienie przy zwykłym wejściu na stronę.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.updateActivePage, {
        once: true
    });
} else {
    window.updateActivePage();
}

// Dodatkowe odświeżenie po rozwinięciu mobilnego menu Bootstrap.
document.addEventListener("shown.bs.collapse", event => {
    if (event.target?.id === "navbarNav") {
        window.updateActivePage();
    }
});

// Obsługa historii przeglądarki.
window.addEventListener("popstate", () => {
    window.updateActivePage();
});
