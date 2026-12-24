// ========================================
// ACTIVE NAVIGATION LINK + FUTSAL SUBMENU
// Obsługa desktopu, urządzeń dotykowych i Swup SPA.
// ========================================

function getPageName(pathname = window.location.pathname) {
    const segments = pathname.split("/").filter(Boolean);
    return (segments.pop() || "index.html").toLowerCase();
}

function setFutsalMenuOpen(item, isOpen) {
    if (!item) return;

    const toggle = item.querySelector(".futsal-dropdown-toggle");
    const submenu = item.querySelector(".futsal-submenu");

    item.classList.toggle("is-open", isOpen);
    toggle?.setAttribute("aria-expanded", String(isOpen));

    // Ustawiamy rzeczywistą wysokość listy. Dzięki temu podmenu
    // rozwija się także wewnątrz mobilnego Bootstrap collapse.
    if (submenu) {
        submenu.style.maxHeight = isOpen
            ? `${submenu.scrollHeight}px`
            : "0px";
    }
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

        if (linkUrl.origin !== window.location.origin) return;

        if (getPageName(linkUrl.pathname) === currentPage) {
            link.classList.add("active-page");
            link.setAttribute("aria-current", "page");
        }
    });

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

// Delegacja w fazie capture: przechwytuje tapnięcie również wtedy,
// gdy inny listener nawigacji/menu zatrzyma później propagację.
document.addEventListener("click", event => {
    const target = event.target instanceof Element
        ? event.target
        : event.target?.parentElement;

    if (!target) return;

    const toggle = target.closest(".futsal-dropdown-toggle");

    if (toggle) {
        event.preventDefault();

        const item = toggle.closest(".futsal-nav-item");
        const shouldOpen = !item?.classList.contains("is-open");

        setFutsalMenuOpen(item, shouldOpen);
        return;
    }

    const futsalItem = document.querySelector(".futsal-nav-item");

    if (futsalItem && !futsalItem.contains(target)) {
        setFutsalMenuOpen(futsalItem, false);
    }
}, true);

// Po zmianie szerokości ekranu przelicz wysokość otwartego podmenu.
window.addEventListener("resize", () => {
    const item = document.querySelector(".futsal-nav-item.is-open");
    if (item) setFutsalMenuOpen(item, true);
});

// Pierwsze uruchomienie.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.updateActivePage, {
        once: true
    });
} else {
    window.updateActivePage();
}

// Ponowne odświeżenie aktywnej strony po rozwinięciu hamburgera.
document.addEventListener("shown.bs.collapse", event => {
    if (event.target?.id === "navbarNav") {
        window.updateActivePage();
    }
});

window.addEventListener("popstate", () => {
    window.updateActivePage();
});
