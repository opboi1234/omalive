const OMDB_API_KEY = '1d3c0152';

const OFFLINE_TITLES = [
    { Title: 'The Shawshank Redemption', Year: '1994', imdbID: 'tt0111161', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BMDFkYTc0MGEtZmNhMC00ZDIzLWFmNTEtODM1ZDJjNWMwMzc1XkEyXkFqcGdeQXVyMzMwMzk3Mzg@._V1_SX300.jpg' },
    { Title: 'The Godfather', Year: '1972', imdbID: 'tt0068646', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmEtYTIzNS00NTU0LWExY2EtZDI1MDI1MDE2YTliXkEyXkFqcGdeQXVyNzU1NzE3NTg@._V1_SX300.jpg' },
    { Title: 'The Dark Knight', Year: '2008', imdbID: 'tt0468569', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF8yXkEyXkFqcGdeQXVyNzU1NzE3NTg@._V1_SX300.jpg' },
    { Title: 'Inception', Year: '2010', imdbID: 'tt1375666', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzc5NzAxN15BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg' },
    { Title: 'Interstellar', Year: '2014', imdbID: 'tt0816692', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDAtMmE0MS00ZDxhLWE3ZGQtODExMzc0ZDJiMzlmXkEyXkFqcGdeQXVyMzQ0MjMwOTc@._V1_SX300.jpg' },
    { Title: 'Avatar', Year: '2009', imdbID: 'tt0499549', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BMjEyOTYyMzUxNl8yXkEyXkFqcGdeQXVyMTUzMTg4Mzg@._V1_SX300.jpg' },
    { Title: 'Pulp Fiction', Year: '1994', imdbID: 'tt0110912', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItMDJlNDRlMDk1NDA1XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg' },
    { Title: 'The Matrix', Year: '1999', imdbID: 'tt0133093', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTAwLWI3NTctNzc1ZmQ2ZDkzNzA1XkEyXkFqcGdeQXVyNjU0OTQ0YQ@@._V1_SX300.jpg' },
    { Title: 'Forrest Gump', Year: '1994', imdbID: 'tt0109830', Type: 'movie', Poster: 'https://m.media-amazon.com/images/M/MV5BNWIwODRlMTAtY2ZjMS00Nzg5LWJjMGMtNmEyNWM3NzE1ODg1XkEyXkFqcGdeQXVyMTQxNzMzNTA@._V1_SX300.jpg' },
    { Title: 'Breaking Bad', Year: '2008', imdbID: 'tt0903747', Type: 'series', Poster: '' },
    { Title: 'Planet Earth', Year: '2006', imdbID: 'tt0795176', Type: 'series', Poster: '' }
];

const searchInput = document.getElementById('searchInput');
const mediaType = document.getElementById('mediaType');
const suggestionsContainer = document.getElementById('suggestions');
const searchStatus = document.getElementById('searchStatus');
const moviePlayer = document.getElementById('moviePlayer');
const movieTitle = document.getElementById('movieTitle');
const movieFrame = document.getElementById('movieFrame');
const playerStatus = document.getElementById('playerStatus');
const backBtn = document.getElementById('backBtn');
const episodeControls = document.getElementById('episodeControls');
const seasonInput = document.getElementById('seasonInput');
const episodeInput = document.getElementById('episodeInput');
const playEpisodeBtn = document.getElementById('playEpisodeBtn');
const backupPlayerBtn = document.getElementById('backupPlayerBtn');

let searchTimeout;
let searchRequestNumber = 0;
let selectedTitle = null;
let streamDomain = 'vidapi.xyz';

searchInput.addEventListener('input', handleSearch);
searchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        clearTimeout(searchTimeout);
        searchTitles(searchInput.value.trim());
    }
});
mediaType.addEventListener('change', () => {
    clearTimeout(searchTimeout);
    if (searchInput.value.trim().length >= 2) {
        searchTitles(searchInput.value.trim());
    }
});
backBtn.addEventListener('click', goBackToSearch);
playEpisodeBtn.addEventListener('click', playSelectedEpisode);
backupPlayerBtn.addEventListener('click', switchStreamDomain);

document.addEventListener('click', event => {
    if (
        event.target !== searchInput &&
        !suggestionsContainer.contains(event.target)
    ) {
        closeSuggestions();
    }
});

function handleSearch() {
    const query = searchInput.value.trim();
    clearTimeout(searchTimeout);

    if (query.length < 2) {
        searchRequestNumber++;
        closeSuggestions();
        searchStatus.textContent = 'Search the catalog, then select a video file from your device to play it here.';
        return;
    }

    searchStatus.textContent = 'Searching…';
    searchTimeout = setTimeout(() => searchTitles(query), 300);
}

async function searchTitles(query) {
    if (query.length < 2) return;

    const requestNumber = ++searchRequestNumber;
    const type = mediaType.value;

    try {
        const params = new URLSearchParams({
            s: query,
            type,
            apikey: OMDB_API_KEY
        });
        const response = await fetch(`https://www.omdbapi.com/?${params}`, {
            headers: { Accept: 'application/json' }
        });

        if (!response.ok) {
            throw new Error(`Catalog search failed (${response.status}).`);
        }

        const data = await response.json();
        if (requestNumber !== searchRequestNumber) return;

        if (data.Response === 'True' && Array.isArray(data.Search)) {
            displaySuggestions(data.Search);
            searchStatus.textContent = `${data.totalResults || data.Search.length} ${type === 'series' ? 'shows' : 'movies'} found.`;
        } else {
            showOfflineResults(query, type);
        }
    } catch (error) {
        console.error('Catalog search error:', error);
        if (requestNumber === searchRequestNumber) {
            showOfflineResults(query, type);
        }
    }
}

function showOfflineResults(query, type) {
    const normalizedQuery = query.toLowerCase();
    const results = OFFLINE_TITLES.filter(title =>
        title.Type === type &&
        (title.Title.toLowerCase().includes(normalizedQuery) ||
            title.Year?.includes(query))
    );

    if (results.length) {
        displaySuggestions(results);
        searchStatus.textContent = 'Showing a small offline catalog because the movie database could not be reached.';
        return;
    }

    suggestionsContainer.replaceChildren();
    const message = document.createElement('div');
    message.className = 'suggestion-empty';
    message.textContent = `No ${type === 'series' ? 'shows' : 'movies'} found for “${query}”.`;
    suggestionsContainer.appendChild(message);
    suggestionsContainer.classList.add('show');
    searchInput.setAttribute('aria-expanded', 'true');
    searchStatus.textContent = 'Try another title or check your connection.';
}

function displaySuggestions(titles) {
    suggestionsContainer.replaceChildren();

    titles.slice(0, 8).forEach(title => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'suggestion-item';
        item.setAttribute('role', 'option');

        const poster = document.createElement('img');
        poster.className = 'suggestion-poster';
        poster.alt = '';
        poster.loading = 'lazy';
        poster.src = getPosterURL(title.Poster);
        poster.onerror = () => {
            poster.src = getPosterFallback();
        };

        const info = document.createElement('span');
        info.className = 'suggestion-info';

        const name = document.createElement('span');
        name.className = 'suggestion-title';
        name.textContent = title.Title;

        const details = document.createElement('span');
        details.className = 'suggestion-year';
        details.textContent = `${title.Year || 'Year unknown'} · ${title.Type === 'series' ? 'TV show' : 'Movie'}`;

        info.append(name, details);
        item.append(poster, info);
        item.addEventListener('click', () => selectTitle(title));
        suggestionsContainer.appendChild(item);
    });

    suggestionsContainer.classList.add('show');
    searchInput.setAttribute('aria-expanded', 'true');
}

function getPosterURL(poster) {
    if (typeof poster === 'string' && poster !== 'N/A') {
        try {
            const url = new URL(poster);
            if (url.protocol === 'https:' && url.hostname === 'm.media-amazon.com') {
                return url.href;
            }
        } catch {
            // Fall through to the local placeholder.
        }
    }
    return getPosterFallback();
}

function getPosterFallback() {
    return `data:image/svg+xml,${encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="84"><rect width="100%" height="100%" fill="#20283c"/><text x="50%" y="55%" text-anchor="middle" fill="#788198" font-size="24">▶</text></svg>'
    )}`;
}

function selectTitle(title) {
    closeSuggestions();
    moviePlayer.classList.remove('hidden');
    searchInput.value = title.Title;
    movieTitle.textContent = `${title.Title} (${title.Year || 'Year unknown'})`;
    searchStatus.textContent = '';
    selectedTitle = title;
    streamDomain = 'vidapi.xyz';
    episodeControls.classList.toggle('hidden', title.Type !== 'series');
    backupPlayerBtn.textContent = 'Try backup player (vidapi.site)';
    playerStatus.textContent = 'Pop-ups and top-level redirects are blocked. If playback is blocked, try the backup host; VidAPI may need to allow this site in its embed policy.';
    loadSelectedTitle();
    moviePlayer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function loadSelectedTitle() {
    if (!selectedTitle) return;

    const id = selectedTitle.imdbID;
    if (typeof id !== 'string' || !/^(tt\d+|\d+)$/.test(id)) {
        playerStatus.textContent = 'This catalog result does not have a valid IMDb or TMDB ID.';
        movieFrame.removeAttribute('src');
        return;
    }

    let path = `/embed/movie/${encodeURIComponent(id)}`;
    if (selectedTitle.Type === 'series') {
        const season = Number(seasonInput.value);
        const episode = Number(episodeInput.value);
        if (
            !Number.isInteger(season) || season < 1 ||
            !Number.isInteger(episode) || episode < 1
        ) {
            playerStatus.textContent = 'Enter a season and episode number greater than zero.';
            return;
        }
        path = `/embed/tv/${encodeURIComponent(id)}/${season}/${episode}`;
    }

    movieFrame.src = `https://${streamDomain}${path}`;
}

function playSelectedEpisode() {
    loadSelectedTitle();
}

function switchStreamDomain() {
    if (!selectedTitle) return;
    streamDomain = streamDomain === 'vidapi.xyz' ? 'vidapi.site' : 'vidapi.xyz';
    backupPlayerBtn.textContent = `Try ${streamDomain === 'vidapi.xyz' ? 'backup player (vidapi.site)' : 'vidapi.xyz'}`;
    loadSelectedTitle();
}

function closeSuggestions() {
    suggestionsContainer.classList.remove('show');
    searchInput.setAttribute('aria-expanded', 'false');
}

function goBackToSearch() {
    movieFrame.removeAttribute('src');
    selectedTitle = null;
    moviePlayer.classList.add('hidden');
    searchInput.value = '';
    searchStatus.textContent = 'Search the catalog, then select a video file from your device to play it here.';
    searchInput.focus();
}
