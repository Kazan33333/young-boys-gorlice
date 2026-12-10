const MUSIC_TRACKS = [
    {
        title: "Oh, Christmas Tree",
        src: "music/oh-christmas-tree.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100366"
    },
    {
        title: "Up on a Housetop",
        src: "music/up-on-a-housetop.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100365"
    },
    {
        title: "Jingle Bells",
        src: "music/jingle-bells.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100187"
    },
    {
        title: "Dance of the Sugar Plum Fairies",
        src: "music/dance-of-the-sugar-plum-fairies.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100270"
    },
    {
        title: "Oh, Little Town of Bethlehem",
        src: "music/oh-little-town-of-bethlehem.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100307"
    },
    {
        title: "Divertimento K131",
        src: "music/divertimento-k131.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100533"
    },
    {
        title: "Silent Night",
        src: "music/silent-night.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100075"
    },
    {
        title: "We Wish You a Merry Christmas",
        src: "music/we-wish-you-a-merry-christmas.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100369"
    },
    {
        title: "What Child Is This",
        src: "music/what-child-is-this.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100012"
    },
    {
        title: "Jingle Bells (Calm)",
        src: "music/jingle-bells-calm.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100188"
    },
    {
        title: "Angels We Have Heard on High",
        src: "music/angels-we-have-heard-on-high.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100329"
    },
    {
        title: "Jesu, Joy of Man's Desiring",
        src: "music/jesu-joy-of-mans-desiring.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100189"
    },
    {
        title: "Oh Holy Night",
        src: "music/oh-holy-night.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100127"
    },
    {
        title: "Deck the Halls A",
        src: "music/deck-the-halls-a.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100263"
    },
    {
        title: "Deck the Halls B",
        src: "music/deck-the-halls-b.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100368"
    },
    {
        title: "It Came Upon a Midnight Clear",
        src: "music/it-came-upon-a-midnight-clear.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100191"
    },
    {
        title: "Wish Background",
        src: "music/wish-background.mp3",
        artist: "Kevin MacLeod",
        sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100391"
    }
];


const MUSIC_ARTIST_URL = "https://incompetech.com/";
const MUSIC_LICENSE_NAME = "CC BY 4.0";
const MUSIC_LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";

// ========================================
// USTAWIENIA I ZMIENNE
// ========================================

const audio = new Audio();

audio.preload = "none";

let musicTracks = [];
let currentTrackIndex = -1;

// Historia odtwarzania – umożliwia cofanie utworów.
let playbackHistory = [];
let historyPosition = -1;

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
    },
    licensedUnder: {
        en: "Licensed under",
        pl: "Licencja"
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

function createExternalLink(text, url) {
    const link = document.createElement("a");

    link.textContent = text;
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    return link;
}

// ========================================
// INFORMACJA O LICENCJI CC BY 4.0
// ========================================

function renderTrackCredit(element, track) {
    element.replaceChildren();

    if (!track) {
        return;
    }

    const titleLink = createExternalLink(
        `„${track.title}”`,
        track.sourceUrl || "https://incompetech.com/music/royalty-free/"
    );

    const artistLink = createExternalLink(
        track.artist || "Kevin MacLeod",
        track.artistUrl || MUSIC_ARTIST_URL
    );

    const licenseLink = createExternalLink(
        MUSIC_LICENSE_NAME,
        MUSIC_LICENSE_URL
    );

    element.append(
        titleLink,
        document.createTextNode(" by "),
        artistLink,
        document.createTextNode(
            ` — ${musicMessage("licensedUnder")} `
        ),
        licenseLink
    );
}

// ========================================
// AKTUALIZACJA INTERFEJSU
// ========================================

function updateMusicInterface() {
    const track = musicTracks[currentTrackIndex] || null;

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

    // Tytuł utworu – komputer i telefon.
    document.querySelectorAll(
        "#music-track-desktop, #music-track-mobile"
    ).forEach(element => {
        element.textContent = displayedTitle;
    });

    // Atrybucja CC BY 4.0 – komputer i telefon.
    document.querySelectorAll(
        "#music-credit-desktop, #music-credit-mobile"
    ).forEach(element => {
        renderTrackCredit(element, track);
    });

    // Ikony Play / Pause.
    document.querySelectorAll(
        '[data-player-action="toggle"] i'
    ).forEach(icon => {
        icon.className = isPlaying
            ? "bi bi-pause-fill"
            : "bi bi-play-fill";
    });

    // Etykiety dostępności przycisków.
    document.querySelectorAll(
        '[data-player-action="toggle"]'
    ).forEach(button => {
        button.setAttribute(
            "aria-label",
            isPlaying ? musicMessage("pause") : musicMessage("play")
        );

        button.disabled = musicTracks.length === 0;
    });

    document.querySelectorAll(
        '[data-player-action="previous"]'
    ).forEach(button => {
        button.setAttribute("aria-label", musicMessage("previous"));
        button.disabled = musicTracks.length < 2 || historyPosition <= 0;
    });

    document.querySelectorAll(
        '[data-player-action="next"]'
    ).forEach(button => {
        button.setAttribute("aria-label", musicMessage("next"));
        button.disabled = musicTracks.length < 2;
    });

    // Synchronizacja suwaków głośności.
    document.querySelectorAll(
        "[data-player-volume]"
    ).forEach(slider => {
        slider.setAttribute("aria-label", musicMessage("volume"));
        slider.value = audio.volume;
    });

    // Animacja wskaźnika odtwarzania.
    getDesktopPlayer()?.classList.toggle("is-playing", isPlaying);
}

// Udostępnienie funkcji dla głównego mechanizmu tłumaczeń.
window.updateChristmasPlayerLanguage = updateMusicInterface;

// ========================================
// LOSOWANIE UTWORÓW
// ========================================

function getRandomTrackIndex(excludeIndex = -1) {
    if (musicTracks.length === 0) {
        return -1;
    }

    if (musicTracks.length === 1) {
        return 0;
    }

    // Tworzymy listę indeksów bez aktualnego utworu.
    const availableIndexes = musicTracks
        .map((track, index) => index)
        .filter(index => index !== excludeIndex);

    const randomPosition = Math.floor(
        Math.random() * availableIndexes.length
    );

    return availableIndexes[randomPosition];
}

// ========================================
// WCZYTYWANIE UTWORU
// ========================================

function loadTrack(index, autoplay = false) {
    if (
        !musicTracks.length ||
        index < 0 ||
        index >= musicTracks.length
    ) {
        return;
    }

    currentTrackIndex = index;

    const track = musicTracks[currentTrackIndex];

    audio.pause();

    audio.src = track.src;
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
    if (!musicTracks.length || currentTrackIndex < 0) {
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
        console.error(
            "Christmas Player - playback error:",
            error
        );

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
// POPRZEDNI / LOSOWY NASTĘPNY UTWÓR
// ========================================

function nextTrack() {
    if (musicTracks.length < 2) {
        return;
    }

    // Po cofnięciu w historii usuwamy jej dalszą część.
    playbackHistory = playbackHistory.slice(
        0,
        historyPosition + 1
    );

    // Losujemy utwór inny niż aktualny.
    const nextIndex = getRandomTrackIndex(currentTrackIndex);

    if (nextIndex === -1) {
        return;
    }

    // Zapisujemy nowy utwór w historii.
    playbackHistory.push(nextIndex);
    historyPosition = playbackHistory.length - 1;

    loadTrack(nextIndex, true);
}

function previousTrack() {
    if (historyPosition <= 0) {
        return;
    }

    historyPosition--;

    const previousIndex = playbackHistory[historyPosition];

    loadTrack(previousIndex, true);
}

// ========================================
// WCZYTYWANIE LISTY LOKALNYCH UTWORÓW
// ========================================

function loadMusicTracks() {
    isLoading = true;
    loadError = false;

    updateMusicInterface();

    try {
        // Kopiujemy i sprawdzamy konfigurację z tablicy MUSIC_TRACKS.
        musicTracks = MUSIC_TRACKS
            .filter(track => {
                return (
                    track &&
                    typeof track.title === "string" &&
                    track.title.trim() !== "" &&
                    typeof track.src === "string" &&
                    track.src.trim() !== ""
                );
            })
            .map(track => ({
                title: track.title.trim(),
                src: track.src,
                artist: track.artist || "Kevin MacLeod",
                artistUrl: track.artistUrl || MUSIC_ARTIST_URL,
                sourceUrl: track.sourceUrl ||
                    "https://incompetech.com/music/royalty-free/"
            }));

        if (musicTracks.length === 0) {
            throw new Error("No tracks configured in MUSIC_TRACKS.");
        }

        // Pierwszy utwór również wybieramy losowo.
        const firstIndex = getRandomTrackIndex();

        playbackHistory = [firstIndex];
        historyPosition = 0;

        isLoading = false;

        // Wczytujemy pierwszy utwór, ale go nie odtwarzamy.
        loadTrack(firstIndex);

        console.log(
            `Christmas Player: loaded ${musicTracks.length} local tracks.`
        );

    } catch (error) {
        console.error(
            "Christmas Player - loading error:",
            error
        );

        musicTracks = [];
        playbackHistory = [];
        historyPosition = -1;
        currentTrackIndex = -1;

        isLoading = false;
        loadError = true;
        isPlaying = false;

        updateMusicInterface();
    }
}

// ========================================
// OBSŁUGA PRZYCISKÓW
// ========================================

document.addEventListener("click", event => {
    const actionButton = event.target.closest(
        "[data-player-action]"
    );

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

    // Rozwijanie / zwijanie panelu desktopowego.
    const desktopToggle = event.target.closest(
        ".christmas-player-toggle"
    );

    if (desktopToggle) {
        getDesktopPlayer()?.classList.toggle("is-open");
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
    const slider = event.target.closest(
        "[data-player-volume]"
    );

    if (!slider) {
        return;
    }

    const volume = Number(slider.value);

    audio.volume = Math.max(0, Math.min(1, volume));

    // Synchronizacja suwaków na komputerze i telefonie.
    document.querySelectorAll(
        "[data-player-volume]"
    ).forEach(otherSlider => {
        otherSlider.value = audio.volume;
    });

    // Zapamiętanie głośności.
    localStorage.setItem(
        "christmasVolume",
        audio.volume
    );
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

// Po zakończeniu utworu losujemy następny.
audio.addEventListener("ended", nextTrack);

// Błąd pobierania lub odtwarzania pliku.
audio.addEventListener("error", () => {
    if (!audio.src) {
        return;
    }

    console.error(
        "Christmas Player - audio file error. Check the file path and filename:",
        musicTracks[currentTrackIndex]?.src
    );

    isPlaying = false;
    updateMusicInterface();
});

// ========================================
// REAKCJA NA ZMIANĘ JĘZYKA
// ========================================

// Obserwujemy klasy language-active ustawiane przez changeLanguage().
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

updateMusicInterface();
loadMusicTracks();
