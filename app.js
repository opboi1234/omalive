'use strict';

const OMDB_API_KEY = '1d3c0152';
const OMDB_API = 'https://www.omdbapi.com/';
const WATCHLIST_KEY = 'omalive-watchlist-v1';
const OFFLINE_TITLES = [
    { Title: 'The Shawshank Redemption', Year: '1994', imdbID: 'tt0111161', Type: 'movie' },
    { Title: 'The Godfather', Year: '1972', imdbID: 'tt0068646', Type: 'movie' },
    { Title: 'The Dark Knight', Year: '2008', imdbID: 'tt0468569', Type: 'movie' },
    { Title: 'Inception', Year: '2010', imdbID: 'tt1375666', Type: 'movie' },
    { Title: 'Interstellar', Year: '2014', imdbID: 'tt0816692', Type: 'movie' },
    { Title: 'Avatar', Year: '2009', imdbID: 'tt0499549', Type: 'movie' },
    { Title: 'Avatar: The Last Airbender', Year: '2024', imdbID: 'tt13822086', Type: 'series' },
    { Title: 'Breaking Bad', Year: '2008', imdbID: 'tt0903747', Type: 'series' },
    { Title: 'Stranger Things', Year: '2016', imdbID: 'tt4574334', Type: 'series' },
    { Title: 'The Office', Year: '2005', imdbID: 'tt0386676', Type: 'series' },
    { Title: 'Pulp Fiction', Year: '1994', imdbID: 'tt0110912', Type: 'movie' },
    { Title: 'The Matrix', Year: '1999', imdbID: 'tt0133093', Type: 'movie' },
    { Title: 'Forrest Gump', Year: '1994', imdbID: 'tt0109830', Type: 'movie' }
];

const elements = {
    searchForm: document.getElementById('searchForm'),
    searchInput: document.getElementById('searchInput'),
    searchType: document.getElementById('searchType'),
    searchResults: document.getElementById('searchResults'),
    catalog: document.getElementById('catalog'),
    statusMessage: document.getElementById('statusMessage'),
    detailsSection: document.getElementById('detailsSection'),
    detailsTitle: document.getElementById('detailsTitle'),
    detailsContent: document.getElementById('detailsContent'),
    closeDetails: document.getElementById('closeDetails'),
    watchlist: document.getElementById('watchlist'),
    watchlistCount: document.getElementById('watchlistCount')
};

let watchlist = loadWatchlist();
let activeSearch = 0;
let searchTimer;
let currentObjectURL = null;
let selectedTitle = null;
let selectedEpisode = '';

elements.searchForm.addEventListener('submit', event => {
    event.preventDefault();
    clearTimeout(searchTimer);
    searchTitles(elements.searchInput.value.trim());
});

elements.searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const query = elements.searchInput.value.trim();
    if (query.length < 2) {
        activeSearch += 1;
        elements.searchResults.replaceChildren();
        setStatus('');
        return;
    }

    searchTimer = setTimeout(() => searchTitles(query), 300);
});

elements.searchType.addEventListener('change', () => {
    renderCatalog();
    const query = elements.searchInput.value.trim();
    if (query.length >= 2) searchTitles(query);
});

elements.closeDetails.addEventListener('click', closeDetails);
window.addEventListener('beforeunload', clearObjectURL);

renderWatchlist();
renderCatalog();

function loadWatchlist() {
    try {
        const saved = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || '[]');
        if (!Array.isArray(saved)) return [];
        return saved.filter(title =>
            title &&
            /^tt\d+$/.test(title.imdbID) &&
            typeof title.Title === 'string' &&
            (title.Type === 'movie' || title.Type === 'series')
        );
    } catch (error) {
        console.error('Could not read the saved watchlist.', error);
        return [];
    }
}

function saveWatchlist() {
    try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
        setStatus('Watchlist saved on this device.');
    } catch (error) {
        console.error('Could not save the watchlist.', error);
        setStatus('Could not save your watchlist. Check this browser’s storage settings.', true);
    }
}

function setStatus(message, isError = false) {
    elements.statusMessage.textContent = message;
    elements.statusMessage.classList.toggle('error', isError);
}

async function requestOMDb(params) {
    const url = new URL(OMDB_API);
    Object.entries({ ...params, apikey: OMDB_API_KEY }).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    const response = await fetch(url, {
        headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(`Title service returned ${response.status}.`);

    const data = await response.json();
    if (data.Response === 'False') throw new Error(data.Error || 'No results found.');
    return data;
}

async function searchTitles(query) {
    if (query.length < 2) return;
    const requestId = ++activeSearch;
    const type = elements.searchType.value;
    setStatus('Searching…');
    elements.searchResults.replaceChildren();

    try {
        const params = { s: query };
        if (type !== 'all') params.type = type;
        const data = await requestOMDb(params);
        if (requestId !== activeSearch) return;
        const matches = Array.isArray(data.Search) ? data.Search : [];
        showSearchResults(matches);
        setStatus(matches.length ? `${matches.length} results shown.` : 'No matching titles found.');
    } catch (error) {
        if (requestId !== activeSearch) return;
        const normalizedQuery = query.toLowerCase();
        const matches = OFFLINE_TITLES.filter(title =>
            title.Title.toLowerCase().includes(normalizedQuery) &&
            (type === 'all' || title.Type === type)
        );
        showSearchResults(matches);
        setStatus(matches.length
            ? 'Showing a few offline results. Connect to the internet for full search.'
            : 'Search is unavailable and there are no offline matches.', !matches.length);
        console.error('Title search failed.', error);
    }
}

function showSearchResults(titles) {
    elements.searchResults.replaceChildren();
    titles.slice(0, 10).forEach(title => {
        elements.searchResults.appendChild(createTitleCard(title, 'search'));
    });
}

function renderCatalog() {
    const type = elements.searchType.value;
    const titles = OFFLINE_TITLES.filter(title =>
        type === 'all' || title.Type === type
    );
    elements.catalog.replaceChildren();
    titles.forEach(title => {
        elements.catalog.appendChild(createTitleCard(title, 'catalog'));
    });
}

function createTitleCard(title, mode) {
    const card = document.createElement('article');
    card.className = 'title-card';

    const poster = document.createElement('img');
    poster.className = 'poster';
    poster.alt = `${title.Title} poster`;
    poster.loading = 'lazy';
    poster.referrerPolicy = 'no-referrer';
    poster.src = safePosterURL(title.Poster);

    const body = document.createElement('div');
    body.className = 'card-body';
    const heading = document.createElement('h3');
    heading.textContent = title.Title;
    const metadata = document.createElement('p');
    metadata.className = 'card-metadata';
    metadata.textContent = `${title.Year || 'Year unknown'} · ${title.Type === 'series' ? 'TV show' : 'Movie'}`;
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    if (mode !== 'watchlist') {
        const detailsButton = makeButton('Details', 'secondary-button', () => showDetails(title));
        actions.append(detailsButton);
        if (!watchlist.some(saved => saved.imdbID === title.imdbID)) {
            actions.append(makeButton('Add to watchlist', 'primary-button', () => addToWatchlist(title)));
        } else {
            actions.append(makeButton('Saved', 'secondary-button', () => showDetails(title), true));
        }
    } else {
        actions.append(makeButton('Open', 'secondary-button', () => showDetails(title)));
        actions.append(makeButton('Remove', 'text-button', () => removeFromWatchlist(title.imdbID)));
    }

    body.append(heading, metadata, actions);
    card.append(poster, body);
    return card;
}

function makeButton(label, className, onClick, disabled = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.disabled = disabled;
    button.addEventListener('click', onClick);
    return button;
}

function safePosterURL(poster) {
    if (typeof poster === 'string' && poster !== 'N/A') {
        try {
            const url = new URL(poster);
            if (url.protocol === 'https:' && url.hostname === 'm.media-amazon.com') {
                return url.href;
            }
        } catch (error) {
            console.warn('Ignoring an invalid poster URL.', error);
        }
    }

    return 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="360"><rect width="100%" height="100%" fill="#202738"/><text x="50%" y="50%" fill="#9ba6ba" text-anchor="middle" font-family="sans-serif" font-size="18">No poster</text></svg>'
    );
}

function addToWatchlist(title) {
    if (!title.imdbID || watchlist.some(saved => saved.imdbID === title.imdbID)) return;
    watchlist = [{
        imdbID: title.imdbID,
        Title: title.Title,
        Year: title.Year || '',
        Type: title.Type === 'series' ? 'series' : 'movie',
        Poster: safePosterURL(title.Poster)
    }, ...watchlist];
    saveWatchlist();
    renderWatchlist();
    renderCatalog();
    showSearchResultsFromCurrentQuery();
}

function showSearchResultsFromCurrentQuery() {
    const query = elements.searchInput.value.trim();
    if (query.length >= 2) searchTitles(query);
}

function removeFromWatchlist(id) {
    watchlist = watchlist.filter(title => title.imdbID !== id);
    saveWatchlist();
    renderWatchlist();
    renderCatalog();
    showSearchResultsFromCurrentQuery();
}

function renderWatchlist() {
    elements.watchlist.replaceChildren();
    elements.watchlistCount.textContent = String(watchlist.length);
    if (!watchlist.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Your list is empty. Search for a movie or show and add it here.';
        elements.watchlist.appendChild(empty);
        return;
    }
    watchlist.forEach(title => elements.watchlist.appendChild(createTitleCard(title, 'watchlist')));
}

async function showDetails(title) {
    selectedTitle = title;
    selectedEpisode = '';
    clearObjectURL();
    elements.detailsSection.hidden = false;
    elements.detailsTitle.textContent = title.Title;
    elements.detailsContent.replaceChildren();
    elements.detailsContent.appendChild(makeText('Loading title details…', 'section-caption'));
    elements.detailsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    let details = title;
    try {
        details = await requestOMDb({ i: title.imdbID, plot: 'short' });
    } catch (error) {
        console.error('Could not load title details.', error);
    }
    if (selectedTitle?.imdbID !== title.imdbID) return;

    elements.detailsTitle.textContent = details.Title || title.Title;
    elements.detailsContent.replaceChildren();

    const summary = document.createElement('p');
    summary.className = 'summary';
    summary.textContent = details.Plot && details.Plot !== 'N/A'
        ? details.Plot
        : 'Pick a video file from your device to watch this title here. Files are not uploaded.';
    elements.detailsContent.appendChild(summary);

    if (title.Type === 'series') {
        await renderSeasonPicker(title);
        if (selectedTitle?.imdbID !== title.imdbID) return;
    }

    const localPlayback = document.createElement('section');
    localPlayback.className = 'local-playback';
    const playbackHeading = document.createElement('h3');
    playbackHeading.textContent = title.Type === 'series'
        ? 'Watch an episode'
        : 'Watch this movie';
    const guidance = document.createElement('p');
    guidance.textContent = 'Choose a video file you own or are authorized to watch. It plays only in this page and is never uploaded.';
    const episodeLabel = document.createElement('p');
    episodeLabel.id = 'selectedEpisodeLabel';
    episodeLabel.className = 'section-caption';
    episodeLabel.textContent = selectedEpisode || title.Title;
    const fileLabel = document.createElement('label');
    fileLabel.className = 'file-picker';
    fileLabel.htmlFor = 'videoFile';
    fileLabel.textContent = 'Choose a video file';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.id = 'videoFile';
    fileInput.accept = 'video/*';
    fileInput.className = 'sr-only';
    fileInput.addEventListener('change', () => playLocalFile(fileInput.files?.[0]));
    const video = document.createElement('video');
    video.id = 'localVideo';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.hidden = true;
    video.setAttribute('aria-label', `Local video player for ${title.Title}`);
    localPlayback.append(playbackHeading, episodeLabel, guidance, fileLabel, fileInput, video);
    elements.detailsContent.appendChild(localPlayback);

    if (!watchlist.some(saved => saved.imdbID === title.imdbID)) {
        elements.detailsContent.appendChild(
            makeButton('Add to watchlist', 'primary-button', () => addToWatchlist(title))
        );
    }
}

async function renderSeasonPicker(title) {
    let totalSeasons = Number(title.totalSeasons) || 0;
    if (!totalSeasons) {
        try {
            const details = await requestOMDb({ i: title.imdbID });
            totalSeasons = Number(details.totalSeasons) || 0;
        } catch (error) {
            console.error('Could not load show seasons.', error);
        }
    }
    if (selectedTitle?.imdbID !== title.imdbID || !totalSeasons) return;

    const section = document.createElement('section');
    section.className = 'episodes-section';
    const label = document.createElement('label');
    label.htmlFor = 'seasonPicker';
    label.textContent = 'Season';
    const picker = document.createElement('select');
    picker.id = 'seasonPicker';
    for (let season = 1; season <= totalSeasons; season += 1) {
        const option = document.createElement('option');
        option.value = String(season);
        option.textContent = `Season ${season}`;
        picker.appendChild(option);
    }
    const episodes = document.createElement('div');
    episodes.className = 'episode-list';
    picker.addEventListener('change', () => {
        selectedEpisode = '';
        const label = document.getElementById('selectedEpisodeLabel');
        if (label) label.textContent = title.Title;
        loadEpisodes(title, picker.value, episodes);
    });
    section.append(label, picker, episodes);
    elements.detailsContent.appendChild(section);
    await loadEpisodes(title, picker.value, episodes);
}

async function loadEpisodes(title, season, container) {
    container.replaceChildren();
    const loading = makeText('Loading episodes…', 'section-caption');
    container.appendChild(loading);
    try {
        const data = await requestOMDb({ i: title.imdbID, Season: season });
        if (selectedTitle?.imdbID !== title.imdbID) return;
        container.replaceChildren();
        (data.Episodes || []).forEach(episode => {
            const episodeName = `Season ${season}, Episode ${episode.Episode}: ${episode.Title}`;
            const item = makeButton(episodeName, 'episode-button', () => {
                selectedEpisode = episodeName;
                const label = document.getElementById('selectedEpisodeLabel');
                if (label) label.textContent = `Selected: ${selectedEpisode}`;
            });
            container.appendChild(item);
        });
        if (!container.childElementCount) {
            container.appendChild(makeText('No episode information available for this season.', 'section-caption'));
        }
    } catch (error) {
        if (selectedTitle?.imdbID !== title.imdbID) return;
        container.replaceChildren(makeText('Episode information is unavailable. You can still choose a local video file below.', 'section-caption'));
        console.error('Could not load episodes.', error);
    }
}

function makeText(text, className) {
    const element = document.createElement('p');
    element.className = className;
    element.textContent = text;
    return element;
}

function playLocalFile(file) {
    const video = document.getElementById('localVideo');
    if (!file || !video) return;
    if (!file.type.startsWith('video/')) {
        setStatus('Choose a video file to play.', true);
        return;
    }
    clearObjectURL();
    currentObjectURL = URL.createObjectURL(file);
    video.src = currentObjectURL;
    video.hidden = false;
    video.load();
    video.play().catch(error => {
        if (error.name !== 'NotAllowedError') {
            console.error('Could not play the selected video.', error);
            setStatus('This video could not be played by your browser.', true);
        }
    });
}

function clearObjectURL() {
    const video = document.getElementById('localVideo');
    if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.hidden = true;
    }
    if (currentObjectURL) {
        URL.revokeObjectURL(currentObjectURL);
        currentObjectURL = null;
    }
}

function closeDetails() {
    selectedTitle = null;
    clearObjectURL();
    elements.detailsContent.replaceChildren();
    elements.detailsSection.hidden = true;
}
