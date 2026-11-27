
// ==========================================
// YOURMUSIC — JAVASCRIPT
// ==========================================

// Telegram Mini App
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();

    try {
        tg.setHeaderColor("#09070b");
        tg.setBackgroundColor("#09070b");
    } catch (error) {
        console.log("Telegram theme settings unavailable.");
    }
}


// ==========================================
// DEMO MUSIC CATALOG
// ==========================================

// Это тестовые данные интерфейса.
// Реальный музыкальный поиск подключим позже.

const tracks = [
    {
        id: "1",
        title: "Плохая девочка",
        artist: "INSTASAMKA",
        coverClass: "cover-one"
    },
    {
        id: "2",
        title: "heartless",
        artist: "MACAN",
        coverClass: "cover-two"
    },
    {
        id: "3",
        title: "Быть собой",
        artist: "НИКТО НЕ ВЕЧЕН",
        coverClass: "cover-three"
    }
];


// ==========================================
// LOCAL STORAGE
// ==========================================

function loadData(key) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Ошибка загрузки данных:", error);
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error("Ошибка сохранения данных:", error);
        showNotice("Не удалось сохранить данные.");
    }
}

let favorites = loadData("yourmusic_favorites");
let playlists = loadData("yourmusic_playlists");


// ==========================================
// NOTIFICATIONS
// ==========================================

function showNotice(message) {
    if (tg && typeof tg.showAlert === "function") {
        tg.showAlert(message);
    } else {
        window.alert(message);
    }
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const symbols = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return symbols[character];
    });
}


// ==========================================
// NAVIGATION
// ==========================================

function openView(viewName) {
    const targetView = document.getElementById(
        `${viewName}-view`
    );

    if (!targetView) return;

    document.querySelectorAll(".view").forEach(view => {
        view.classList.remove("active");
    });

    targetView.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.view === viewName
        );
    });

    if (viewName === "favorites") {
        renderFavorites();
    }

    if (viewName === "playlists") {
        renderPlaylists();
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ==========================================
// MUSIC PLAYER — SELECT TRACK
// ==========================================

function selectTrack(trackId) {
    const track = tracks.find(item => item.id === trackId);

    if (!track) return;

    const title = document.getElementById("playerTitle");
    const artist = document.getElementById("playerArtist");
    const cover = document.getElementById("playerCover");

    title.textContent = track.title;
    artist.textContent = track.artist;

    cover.className = `player-cover ${track.coverClass}`;
    cover.textContent = "♫";

    document.getElementById("currentTime").textContent = "0:00";
    document.getElementById("progressFill").style.width = "0%";

    showNotice(
        "Композиция выбрана! Подключение воспроизведения добавим следующим этапом."
    );
}


// ==========================================
// FAVORITES
// ==========================================

function toggleFavorite(trackId) {
    const track = tracks.find(item => item.id === trackId);

    if (!track) return;

    const exists = favorites.some(
        item => item.id === trackId
    );

    if (exists) {
        favorites = favorites.filter(
            item => item.id !== trackId
        );
    } else {
        favorites.push(track);
    }

    saveData("yourmusic_favorites", favorites);

    updateFavoriteButtons();
    renderFavorites();
    updateProfileCounters();
}

function updateFavoriteButtons() {
    document.querySelectorAll("[data-favorite]").forEach(button => {
        const exists = favorites.some(
            item => item.id === button.dataset.favorite
        );

        button.textContent = exists ? "♥" : "♡";
        button.setAttribute(
            "aria-label",
            exists ? "Убрать из избранного" : "Добавить в избранное"
        );
    });
}


// Добавляем сердечки к популярным трекам

function setupHomeFavorites() {
    document.querySelectorAll(".track-card[data-track-id]").forEach(card => {
        if (card.querySelector("[data-favorite]")) return;

        const button = document.createElement("button");

        button.type = "button";
        button.className = "text-button";
        button.dataset.favorite = card.dataset.trackId;
        button.textContent = "♡";

        card.appendChild(button);
    });

    updateFavoriteButtons();
}


// ==========================================
// RENDER TRACK LIST
// ==========================================

function renderTrackList(container, list, emptyText) {
    if (!container) return;

    if (!list.length) {
        container.innerHTML = `
            <p class="empty-message">
                ${escapeHTML(emptyText)}
            </p>
        `;
        return;
    }

    container.innerHTML = list.map(track => {
        const isFavorite = favorites.some(
            item => item.id === track.id
        );

        return `
            <div class="recommendation-card"
                 data-select-track="${escapeHTML(track.id)}">

                <div class="recommendation-icon ${escapeHTML(track.coverClass)}">
                    ♫
                </div>

                <div>
                    <h3>${escapeHTML(track.title)}</h3>
                    <p>${escapeHTML(track.artist)}</p>
                </div>

                <button
                    type="button"
                    class="text-button"
                    data-favorite="${escapeHTML(track.id)}"
                >
                    ${isFavorite ? "♥" : "♡"}
                </button>

            </div>
        `;
    }).join("");
}


// ==========================================
// RENDER FAVORITES
// ==========================================

function renderFavorites() {
    const container = document.getElementById("favoritesList");

    renderTrackList(
        container,
        favorites,
        "Пока здесь нет любимых композиций. Добавь музыку в избранное!"
    );
}


// ==========================================
// SEARCH
// ==========================================

function performSearch() {
    const input = document.getElementById("searchInput");
    const results = document.getElementById("searchResults");

    const query = input.value.trim().toLowerCase();

    if (!query) {
        renderTrackList(
            results,
            [],
            "Введи название композиции или исполнителя."
        );
        return;
    }

    const foundTracks = tracks.filter(track => {
        return (
            track.title.toLowerCase().includes(query) ||
            track.artist.toLowerCase().includes(query)
        );
    });

    renderTrackList(
        results,
        foundTracks,
        "По этому запросу ничего не найдено в тестовом каталоге."
    );
}

document.getElementById("searchInput").addEventListener(
    "input",
    performSearch
);


// ==========================================
// PLAYLISTS
// ==========================================

function renderPlaylists() {
    const container = document.getElementById("playlistsList");

    if (!container) return;

    if (playlists.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                Пока у тебя нет плейлистов.
                Создай свою первую подборку!
            </p>
        `;

        updateProfileCounters();
        return;
    }

    container.innerHTML = playlists.map(playlist => `
        <div class="recommendation-card">

            <div class="recommendation-icon">
                ♫
            </div>

            <div>
                <h3>${escapeHTML(playlist.name)}</h3>
                <p>${(playlist.tracks || []).length} треков</p>
            </div>

            <button
                type="button"
                class="text-button"
                data-delete-playlist="${escapeHTML(playlist.id)}"
                aria-label="Удалить плейлист"
            >
                ×
            </button>

        </div>
    `).join("");

    updateProfileCounters();
}


// Создание плейлиста

document.getElementById("createPlaylist").addEventListener(
    "click",
    () => {
        const name = window.prompt("Название нового плейлиста:");

        if (name === null) return;

        const cleanName = name.trim();

        if (!cleanName) {
            showNotice("Введи название плейлиста.");
            return;
        }

        playlists.push({
            id: String(Date.now()),
            name: cleanName,
            tracks: []
        });

        saveData("yourmusic_playlists", playlists);

        renderPlaylists();
        updateProfileCounters();

        showNotice("Плейлист создан!");
    }
);


// Удаление плейлиста

function deletePlaylist(playlistId) {
    playlists = playlists.filter(
        playlist => playlist.id !== playlistId
    );

    saveData("yourmusic_playlists", playlists);

    renderPlaylists();
    updateProfileCounters();
}


// ==========================================
// PROFILE
// ==========================================

function updateProfileCounters() {
    document.getElementById("favoriteCount").textContent =
        favorites.length;

    document.getElementById("playlistCount").textContent =
        playlists.length;
}

function setupProfile() {
    const nameElement = document.getElementById("profileName");

    const firstName = tg?.initDataUnsafe?.user?.first_name;

    if (firstName) {
        nameElement.textContent = firstName;
    }
}


// ==========================================
// CLICK HANDLERS
// ==========================================

document.addEventListener("click", event => {
    const target = event.target;

    // Избранное
    const favoriteButton = target.closest("[data-favorite]");

    if (favoriteButton) {
        event.preventDefault();
        event.stopPropagation();

        toggleFavorite(favoriteButton.dataset.favorite);
        updateFavoriteButtons();

        return;
    }

    // Удаление плейлиста
    const deleteButton = target.closest("[data-delete-playlist]");

    if (deleteButton) {
        deletePlaylist(deleteButton.dataset.deletePlaylist);
        return;
    }

    // Выбор композиции
    const trackCard = target.closest("[data-track-id]");

    if (trackCard) {
        selectTrack(trackCard.dataset.trackId);
        return;
    }

    // Выбор трека из поиска или избранного
    const trackRow = target.closest("[data-select-track]");

    if (trackRow) {
        selectTrack(trackRow.dataset.selectTrack);
        return;
    }

    // Переходы по вкладкам
    const navigationButton = target.closest("[data-view]");

    if (navigationButton) {
        openView(navigationButton.dataset.view);
    }
});


// ==========================================
// PLAYER BUTTON
// ==========================================

document.getElementById("playToggle").addEventListener(
    "click",
    () => {
        showNotice(
            "Аудиовоспроизведение пока не подключено. Мы добавим его на следующем этапе."
        );
    }
);


// ==========================================
// INITIALIZATION
// ==========================================

function initializeApp() {
    setupHomeFavorites();
    setupProfile();

    renderFavorites();
    renderPlaylists();

    updateProfileCounters();

    openView("home");

    console.log("YourMusic interface initialized!");
}

initializeApp();
