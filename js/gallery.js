
 // ========================================
 // INICJALIZACJA GALERII
 // ========================================

export function initGalleryPage() {

    const galleryMain = document.querySelector("#swup");

    const pageModals = document.getElementById("page-modals");

    if (!galleryMain || !pageModals) {
        console.error("Gallery: missing #swup or #page-modals.");
        return;
    }

    // Zabezpieczenie przed wielokrotnym dodaniem listenera.
    if (galleryMain.dataset.galleryInitialized === "true") {
        return;
    }

    galleryMain.dataset.galleryInitialized = "true";

    // ========================================
    // HTML MODALA
    // ========================================

    let modalElement = document.getElementById("imageModal");

    if (!modalElement) {

        const modalHTML = `
            <div class="modal fade" id="imageModal"
                 tabindex="-1" aria-hidden="true">

                <div class="modal-dialog modal-dialog-centered modal-lg">

                    <div class="modal-content bg-dark text-light">

                        <div class="modal-header border-0">
                            <h5 id="modalCaption" class="modal-title"></h5>

                            <button type="button"
                                    class="btn-close btn-close-white"
                                    data-bs-dismiss="modal"
                                    aria-label="Close">
                            </button>
                        </div>

                        <div class="modal-body text-center">
                            <img id="modalImage"
                                 src=""
                                 alt="Image"
                                 class="img-fluid">
                        </div>

                    </div>

                </div>
            </div>
        `;

        pageModals.insertAdjacentHTML("beforeend", modalHTML);

        modalElement = document.getElementById("imageModal");
    }

    const modalImage = modalElement.querySelector("#modalImage");
    const modalCaption = modalElement.querySelector("#modalCaption");

    if (!modalImage || !modalCaption) {
        console.error("Gallery: modal elements not found.");
        return;
    }

    const imageModal =
        bootstrap.Modal.getInstance(modalElement) ||
        new bootstrap.Modal(modalElement);

    // ========================================
    // KLIKANIE ZDJĘĆ
    // ========================================

    // Delegowanie zdarzeń – obsługujemy zdjęcia
    // znajdujące się w aktualnym kontenerze main.

    galleryMain.querySelectorAll("img").forEach(img => {
        img.style.cursor = "pointer";
    });

    galleryMain.addEventListener("click", event => {

        const clickedImage = event.target.closest("img");

        if (!clickedImage || !galleryMain.contains(clickedImage)) {
            return;
        }

        modalImage.src = clickedImage.currentSrc || clickedImage.src;
        modalImage.alt = clickedImage.alt || "Image";

        const language = window.currentLang || "en";

        const seasonText =
            window.translations?.[language]?.season || "Season";

        modalCaption.textContent =
            `${seasonText} ${clickedImage.alt || ""}`.trim();

        imageModal.show();

    });

    console.log("Gallery page initialized.");

}
