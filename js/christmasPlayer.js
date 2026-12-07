const MUSIC_API =
    "https://soundfreely.com/api/v1/tracks?limit=50&sort=newest";

// ========================================
// USTAWIENIA I ZMIENNE
// ========================================

const audio = new Audio();

audio.preload = "none";
audio.volume = 0.5;

let musicTracks = [];
let currentTrackIndex = 0;
let isPlaying = false;
let isLoading = true;
let loadError = false;

// ========================================
// TŁUMACZENIA
// ========================================

const MUSIC_MESSAGES = {
    loading: {
        en: "Loading music...",
        pl: "Ładowanie muzyki..."
    },
    error: {
        en: "Unable to load music.",
        pl: "Nie udało się załadować muzyki."
    },
    noTracks: {
        en: "No tracks found.",
        pl: "Nie znaleziono utworów."
    },
    play: {
        en: "Play",
        pl: "Odtwórz"
    },
    pause: {
        en: "Pause",
        pl: "Pauza"
    },
    previous: {
        en: "Previous track",
        pl: "Poprzedni utwór"
    },
    next: {
        en: "Next track",
        pl: "Następny utwór"
    },
    volume: {
        en: "Volume",
        pl: "Głośność"
    }
};

function getCurrentLanguage() {
    return localStorage.getItem("lang") === "pl" ? "pl" : "en";
}

function musicMessage(key) {
    const lang = getCurrentLanguage();

    return MUSIC_MESSAGES[key]?.[lang] ||
           MUSIC_MESSAGES[key]?.en ||
           "";
}

// ========================================
// ELEMENTY INTERFEJSU
// ========================================

function getDesktopPlayer() {
    return document.querySelector(".christmas-player-desktop");
}

function updateMusicInterface() {
    const track = musicTracks[currentTrackIndex];

    let displayedTitle;

    if (track) {
        displayedTitle = track.title;
    } else if (isLoading) {
        displayedTitle = musicMessage("loading");
    } else if (loadError) {
        displayedTitle = musicMessage("error");
    } else {
        displayedTitle = musicMessage("noTracks");
    }

    // Tytuł utworu – komputer i telefon
    document.querySelectorAll(
        "#music-track-desktop, #music-track-mobile"
    ).forEach(element => {
        element.textContent = displayedTitle;
    });

    // Informacja o autorstwie – komputer i telefon
    document.querySelectorAll(
        "#music-credit-desktop, #music-credit-mobile"
    ).forEach(element => {
        element.textContent = track?.credit || "";
    });

    // Ikony Play / Pause
    document.querySelectorAll(
        '[data-player-action="toggle"] i'
    ).forEach(icon => {
        icon.className = isPlaying
            ? "bi bi-pause-fill"
            : "bi bi-play-fill";
    });

    // Etykiety dostępności przycisków
    document.querySelectorAll(
        '[data-player-action="toggle"]'
    ).forEach(button => {
        button.setAttribute(
            "aria-label",
            isPlaying ? musicMessage("pause") : musicMessage("play")
        );
    });

    document.querySelectorAll(
        '[data-player-action="previous"]'
    ).forEach(button => {
        button.setAttribute("aria-label", musicMessage("previous"));
    });

    document.querySelectorAll(
        '[data-player-action="next"]'
    ).forEach(button => {
        button.setAttribute("aria-label", musicMessage("next"));
    });

    document.querySelectorAll(
        "[data-player-volume]"
    ).forEach(slider => {
        slider.setAttribute("aria-label", musicMessage("volume"));
        slider.value = audio.volume;
    });

    // Animacja wskaźnika odtwarzania
    getDesktopPlayer()?.classList.toggle("is-playing", isPlaying);
}

// Udostępnienie funkcji dla głównego mechanizmu tłumaczeń
window.updateChristmasPlayerLanguage = updateMusicInterface;

// ========================================
// OBSŁUGA ODPOWIEDZI API
// ========================================

function extractTracks(response) {
    let tracks = [];

    if (Array.isArray(response.data)) {
        tracks = response.data;
    } else if (Array.isArray(response.tracks)) {
        tracks = response.tracks;
    } else if (Array.isArray(response.results)) {
        tracks = response.results;
    } else if (Array.isArray(response.data?.tracks)) {
        tracks = response.data.tracks;
    }

    return tracks
        .map(item => {
            const track = item.track || item;

            return {
                title: track.title,
                streamUrl: track.streamUrl,
                credit: track.credit
            };
        })
        .filter(track =>
            typeof track.title === "string" &&
            typeof track.streamUrl === "string" &&
            track.streamUrl.startsWith("https://")
        );
}

// ========================================
// LOSOWANIE KOLEJNOŚCI UTWORÓW
// ========================================

function shuffleTracks(tracks) {
    for (let i = tracks.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
    }

    return tracks;
}

// ========================================
// WCZYTYWANIE UTWORU
// ========================================

function loadTrack(index, autoplay = false) {
    if (!musicTracks.length) {
        return;
    }

    // Zapętlenie playlisty
    currentTrackIndex =
        (index + musicTracks.length) % musicTracks.length;

    const track = musicTracks[currentTrackIndex];

    audio.pause();

    audio.src = track.streamUrl;
    audio.load();

    isPlaying = false;
    loadError = false;

    updateMusicInterface();

    if (autoplay) {
        startPlayback();
    }
}

// ========================================
// ODTWARZANIE I PAUZOWANIE
// ========================================

async function startPlayback() {
    if (!musicTracks.length) {
        return;
    }

    try {
        if (!audio.src) {
            loadTrack(currentTrackIndex);
        }

        await audio.play();

        isPlaying = true;
        updateMusicInterface();

    } catch (error) {
        console.error("Christmas Player - playback error:", error);

        isPlaying = false;
        updateMusicInterface();
    }
}

function toggleMusic() {
    if (!musicTracks.length) {
        return;
    }

    if (audio.paused) {
        startPlayback();
    } else {
        audio.pause();

        isPlaying = false;
        updateMusicInterface();
    }
}

// ========================================
// POPRZEDNI / NASTĘPNY UTWÓR
// ========================================

function nextTrack() {
    if (!musicTracks.length) {
        return;
    }

    loadTrack(currentTrackIndex + 1, true);
}

function previousTrack() {
    if (!musicTracks.length) {
        return;
    }

    loadTrack(currentTrackIndex - 1, true);
}

// ========================================
// POBIERANIE LISTY UTWORÓW
// ========================================

async function loadMusicTracks() {
    isLoading = true;
    loadError = false;

    updateMusicInterface();

    try {
        const response = await fetch(MUSIC_API);

        if (!response.ok) {
            throw new Error(
                `SoundFreely API error: ${response.status}`
            );
        }

        const result = await response.json();

        musicTracks = extractTracks(result);

        if (!musicTracks.length) {
            throw new Error("No music tracks found.");
        }

        // Losowa kolejność utworów
        shuffleTracks(musicTracks);

        currentTrackIndex = 0;

        isLoading = false;

        // Wczytanie pierwszego utworu bez automatycznego odtwarzania
        loadTrack(0);

        console.log(
            `Christmas Player: loaded ${musicTracks.length} tracks.`
        );

    } catch (error) {
        console.error("Christmas Player - loading error:", error);

        musicTracks = [];
        isLoading = false;
        loadError = true;
        isPlaying = false;

        updateMusicInterface();
    }
}

// ========================================
// OBSŁUGA PRZYCISKÓW
// ========================================

// Delegowanie zdarzeń pozwala obsłużyć również
// elementy dodane do DOM po załadowaniu skryptu.

document.addEventListener("click", event => {
    const actionButton = event.target.closest("[data-player-action]");

    if (actionButton) {
        const action = actionButton.dataset.playerAction;

        switch (action) {
            case "toggle":
                toggleMusic();
                break;

            case "previous":
                previousTrack();
                break;

            case "next":
                nextTrack();
                break;
        }

        return;
    }

    // Rozwijanie / zwijanie panelu desktopowego
    const desktopToggle = event.target.closest(
        ".christmas-player-toggle"
    );

    if (desktopToggle) {
        const player = getDesktopPlayer();

        player?.classList.toggle("is-open");
    }
});

// ========================================
// REGULACJA GŁOŚNOŚCI
// ========================================

function getSavedVolume() {
    const savedVolume = localStorage.getItem("christmasVolume");

    if (savedVolume === null) {
        return 0.5;
    }

    const volume = Number(savedVolume);

    if (!Number.isFinite(volume)) {
        return 0.5;
    }

    return Math.max(0, Math.min(1, volume));
}

audio.volume = getSavedVolume();

document.addEventListener("input", event => {
    const slider = event.target.closest("[data-player-volume]");

    if (!slider) {
        return;
    }

    const volume = Number(slider.value);

    audio.volume = Math.max(0, Math.min(1, volume));

    // Synchronizacja obu suwaków
    document.querySelectorAll(
        "[data-player-volume]"
    ).forEach(otherSlider => {
        otherSlider.value = audio.volume;
    });

    // Zapamiętanie głośności
    localStorage.setItem("christmasVolume", audio.volume);
});

// ========================================
// ZDARZENIA ELEMENTU AUDIO
// ========================================

audio.addEventListener("play", () => {
    isPlaying = true;
    updateMusicInterface();
});

audio.addEventListener("pause", () => {
    isPlaying = false;
    updateMusicInterface();
});

// Automatyczne odtwarzanie kolejnego utworu
audio.addEventListener("ended", () => {
    nextTrack();
});

// Błąd pobierania lub odtwarzania pliku
audio.addEventListener("error", () => {
    if (!audio.src) {
        return;
    }

    console.error("Christmas Player - audio file error.");

    isPlaying = false;
    updateMusicInterface();
});

// ========================================
// REAKCJA NA ZMIANĘ JĘZYKA
// ========================================

// Twój changeLanguage() zmienia klasę language-active.
// Obserwujemy te zmiany, aby zaktualizować etykiety
// przycisków odtwarzacza.

if (typeof MutationObserver !== "undefined") {
    const languageObserver = new MutationObserver(() => {
        updateMusicInterface();
    });

    document.querySelectorAll(
        ".language-pick-en, .language-pick-pl"
    ).forEach(element => {
        languageObserver.observe(element, {
            attributes: true,
            attributeFilter: ["class"]
        });
    });
}

// ========================================
// INICJALIZACJA
// ========================================

updateMusicInterface();
loadMusicTracks();
