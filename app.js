
// ========================================
// OMALIVE CONFIGURATION
// ========================================

const OMDB_API_KEY = '1d3c0152';

const STREAMING_API = 'https://vidapi.xyz/embed/movie';

const ALLOWED_STREAM_ORIGIN = 'https://vidapi.xyz';

// Offline movie database
const OFFLINE_MOVIES = [
    {
        Title: 'The Shawshank Redemption',
        Year: '1994',
        imdbID: 'tt0111161',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMDFkYTc0MGEtZmNhMC00ZDIzLWFmNTEtODM1ZDJjNWMwMzc1XkEyXkFqcGdeQXVyMzMwMzk3Mzg@._V1_SX300.jpg'
    },
    {
        Title: 'The Godfather',
        Year: '1972',
        imdbID: 'tt0068646',
        Poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmEtYTIzNS00NTU0LWExY2EtZDI1MDI1MDE2YTliXkEyXkFqcGdeQXVyNzU1NzE3NTg@._V1_SX300.jpg'
    },
    {
        Title: 'The Dark Knight',
        Year: '2008',
        imdbID: 'tt0468569',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF8yXkEyXkFqcGdeQXVyNzU1NzE3NTg@._V1_SX300.jpg'
    },
    {
        Title: 'Inception',
        Year: '2010',
        imdbID: 'tt1375666',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzc5NzAxN15BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg'
    },
    {
        Title: 'Interstellar',
        Year: '2014',
        imdbID: 'tt0816692',
        Poster: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDAtMmE0MS00ZDxhLWE3ZGQtODExMzc0ZDJiMzlmXkEyXkFqcGdeQXVyMzQ0MjMwOTc@._V1_SX300.jpg'
    },
    {
        Title: 'Avatar',
        Year: '2009',
        imdbID: 'tt0499549',
        Poster: 'https://m.media-amazon.com/images/M/MV5BMjEyOTYyMzUxNl8yXkEyXkFqcGdeQXVyMTUzMTg4Mzg@._V1_SX300.jpg'
    },
    {
        Title: 'Avatar: The Last Airbender',
        Year: '2024',
        imdbID: 'tt13822086',
        Poster: ''
    },
    {
        Title: 'Pulp Fiction',
        Year: '1994',
        imdbID: 'tt0110912',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItMDJlNDRlMDk1NDA1XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg'
    },
    {
        Title: 'The Matrix',
        Year: '1999',
        imdbID: 'tt0133093',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTAwLWI3NTctNzc1ZmQ2ZDkzNzA1XkEyXkFqcGdeQXVyNjU0OTQ0YQ@@._V1_SX300.jpg'
    },
    {
        Title: 'Forrest Gump',
        Year: '1994',
        imdbID: 'tt0109830',
        Poster: 'https://m.media-amazon.com/images/M/MV5BNWIwODRlMTAtY2ZjMS00Nzg5LWJjMGMtNmEyNWM3NzE1ODg1XkEyXkFqcGdeQXVyMTQxNzMzNTA@._V1_SX300.jpg'
    }
];

// ========================================
// DOM ELEMENTS
// ========================================

const searchInput = document.getElementById('searchInput');
const suggestionsContainer = document.getElementById('suggestions');
const moviesGrid = document.getElementById('moviesGrid');
const moviePlayer = document.getElementById('moviePlayer');
const movieFrame = document.getElementById('movieFrame');
const movieTitle = document.getElementById('movieTitle');
const backBtn = document.getElementById('backBtn');

let currentMovies = [];
let searchTimeout;
let searchRequestNumber = 0;

// ========================================
// SECURITY PROTECTION
// ========================================

// Block JavaScript popup windows.
window.open = function () {
    console.warn('Omalive blocked a popup.');
    return null;
};

// Block external links from navigating the main page.
document.addEventListener('click', function (event) {
    const link = event.target.closest('a');

    if (!link || !link.href) return;

    try {
        const destination = new URL(link.href, window.location.href);

        if (destination.origin !== window.location.origin) {
            event.preventDefault();
            event.stopImmediatePropagation();

            console.warn(
                'Omalive blocked external navigation:',
                destination.origin
            );
        }
    } catch {
        event.preventDefault();
    }
}, true);

// Prevent the movie iframe from being given weaker permissions.
movieFrame.setAttribute(
    'sandbox',
    'allow-scripts allow-presentation'
);

movieFrame.setAttribute('referrerpolicy', 'no-referrer');

// Only permit the configured streaming provider.
function createSafeStreamURL(movieId) {
    if (!/^tt\d+$/.test(movieId)) {
        return null;
    }

    const url = new URL(
        `${STREAMING_API}/${encodeURIComponent(movieId)}`
    );

    if (
        url.origin !== ALLOWED_STREAM_ORIGIN ||
        url.protocol !== 'https:'
    ) {
        return null;
    }

    return url.href;
}

// ========================================
// EVENT LISTENERS
// ========================================

searchInput.addEventListener('input', handleSearch);
searchInput.addEventListener('keydown', handleKeyPress);

backBtn.addEventListener('click', goBackToSearch);

document.addEventListener('click', function (event) {
    if (
        event.target !== searchInput &&
        !suggestionsContainer.contains(event.target)
    ) {
        suggestionsContainer.classList.remove('show');
    }
});

// ========================================
// MOVIE SEARCH
// ========================================

function handleSearch(event) {
    const query = event.target.value.trim();

    clearTimeout(searchTimeout);

    if (query.length < 2) {
        suggestionsContainer.classList.remove('show');
        return;
    }

    searchTimeout = setTimeout(() => {
        searchMovies(query);
    }, 300);
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        const query = searchInput.value.trim();

        if (query.length > 0) {
            clearTimeout(searchTimeout);
            searchMovies(query);
        }
    }
}

async function searchMovies(query) {
    const requestNumber = ++searchRequestNumber;

    try {
        const response = await fetch(
            `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${encodeURIComponent(OMDB_API_KEY)}`,
            {
                method: 'GET',
                headers: {
                    Accept: 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Movie search failed.');
        }

        const data = await response.json();

        // Ignore older searches that finished late.
        if (requestNumber !== searchRequestNumber) return;

        if (
            data.Response === 'True' &&
            Array.isArray(data.Search)
        ) {
            currentMovies = data.Search;
            displaySuggestions(currentMovies);
        } else {
            searchOfflineMovies(query);
        }

    } catch (error) {
        console.error('Movie search error:', error);

        if (requestNumber === searchRequestNumber) {
            searchOfflineMovies(query);
        }
    }
}

// ========================================
// OFFLINE SEARCH
// ========================================

function searchOfflineMovies(query) {
    const lowerQuery = query.toLowerCase();

    const results = OFFLINE_MOVIES.filter(movie =>
        movie.Title.toLowerCase().includes(lowerQuery) ||
        movie.Year.includes(query)
    );

    currentMovies = results;

    if (results.length > 0) {
        displaySuggestions(results);
    } else {
        suggestionsContainer.replaceChildren();

        const message = document.createElement('div');

        message.className = 'suggestion-item';
        message.textContent = `No movies found for "${query}"`;

        suggestionsContainer.appendChild(message);
        suggestionsContainer.classList.add('show');
    }
}

// ========================================
// DISPLAY MOVIE SUGGESTIONS
// ========================================

function displaySuggestions(movies) {
    suggestionsContainer.replaceChildren();

    movies.slice(0, 8).forEach(movie => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';

        const poster = document.createElement('img');
        poster.className = 'suggestion-poster';
        poster.alt = 'Movie poster';

        const fallbackImage =
            'data:image/svg+xml,' +
            encodeURIComponent(
                '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="60"><rect width="100%" height="100%" fill="#444"/></svg>'
            );

        let posterURL = fallbackImage;

        if (movie.Poster && movie.Poster !== 'N/A') {
            try {
                const parsedURL = new URL(movie.Poster);

                if (
                    parsedURL.protocol === 'https:' &&
                    parsedURL.hostname === 'm.media-amazon.com'
                ) {
                    posterURL = parsedURL.href;
                }
            } catch {
                // Keep the fallback image.
            }
        }

        poster.src = posterURL;

        poster.onerror = function () {
            poster.src = fallbackImage;
        };

        const info = document.createElement('div');
        info.className = 'suggestion-info';

        const title = document.createElement('div');
        title.className = 'suggestion-title';
        title.textContent = movie.Title;

        const year = document.createElement('div');
        year.className = 'suggestion-year';
        year.textContent = movie.Year;

        info.append(title, year);
        item.append(poster, info);

        item.addEventListener('click', () => {
            playMovie(movie);
        });

        suggestionsContainer.appendChild(item);
    });

    suggestionsContainer.classList.add('show');
}

// ========================================
// PLAY MOVIE
// ========================================

function playMovie(movie) {
    console.log('Playing movie:', movie.Title);

    const movieId = movie.imdbID;

    if (!movieId) {
        alert('Movie ID not found.');
        return;
    }

    const safeURL = createSafeStreamURL(movieId);

    if (!safeURL) {
        alert('This movie has an invalid streaming address.');
        return;
    }

    suggestionsContainer.classList.remove('show');

    moviePlayer.classList.remove('hidden');
    moviesGrid.replaceChildren();

    searchInput.value = movie.Title;

    movieTitle.textContent = `${movie.Title} (${movie.Year})`;

    // Load only the approved streaming URL.
    movieFrame.src = safeURL;

    moviePlayer.scrollIntoView({
        behavior: 'smooth'
    });
}

// ========================================
// BACK TO SEARCH
// ========================================

function goBackToSearch() {
    // Stop the current player.
    movieFrame.src = 'about:blank';

    moviePlayer.classList.add('hidden');

    suggestionsContainer.classList.remove('show');

    moviesGrid.replaceChildren();

    searchInput.value = '';

    searchInput.focus();
}

// ========================================
// INITIALIZE
// ========================================

function init() {
    console.log('🎬 Omalive initialized.');
    console.log('🛡️ Popup protection enabled.');
    console.log('🛡️ Main-page external navigation protection enabled.');
    console.log('🛡️ Streaming iframe sandbox enabled.');
    console.log('🔍 OMDB movie search ready.');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
