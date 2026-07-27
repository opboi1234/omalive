// API Configuration
const OMDB_API_KEY = '3e4b5ec1'; // Get free key from https://www.omdbapi.com/
const TMDB_API_KEY = '3747f1375b1102797700f2ba321a001d'; // Get free key from https://www.themoviedb.org/settings/api
const STREAMING_API = 'https://vidapi.xyz/embed/movie';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const suggestionsContainer = document.getElementById('suggestions');
const moviesGrid = document.getElementById('moviesGrid');
const moviePlayer = document.getElementById('moviePlayer');
const movieFrame = document.getElementById('movieFrame');
const movieTitle = document.getElementById('movieTitle');
const backBtn = document.getElementById('backBtn');

let currentMovies = [];
let searchTimeout;

// Event Listeners
searchInput.addEventListener('input', handleSearch);
searchInput.addEventListener('keydown', handleKeyPress);
backBtn.addEventListener('click', goBackToSearch);
document.addEventListener('click', (e) => {
    if (e.target !== searchInput && !suggestionsContainer.contains(e.target)) {
        suggestionsContainer.classList.remove('show');
    }
});

// Search Handler
function handleSearch(e) {
    const query = e.target.value.trim();
    
    clearTimeout(searchTimeout);
    
    if (query.length < 2) {
        suggestionsContainer.classList.remove('show');
        return;
    }
    
    searchTimeout = setTimeout(() => {
        searchMovies(query);
    }, 300);
}

// Handle Enter Key
function handleKeyPress(e) {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query.length > 0) {
            searchMovies(query);
        }
    }
}

// Search Movies using OMDB
async function searchMovies(query) {
    try {
        // Using OMDB API (free tier available)
        const response = await fetch(
            `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${OMDB_API_KEY}`
        );
        
        const data = await response.json();
        
        if (data.Search) {
            currentMovies = data.Search;
            displaySuggestions(data.Search);
            suggestionsContainer.classList.add('show');
        } else {
            suggestionsContainer.innerHTML = '<div class="suggestion-item">No movies found</div>';
            suggestionsContainer.classList.add('show');
        }
    } catch (error) {
        console.error('Search error:', error);
        showOfflineSearch(query);
    }
}

// Display Suggestions
function displaySuggestions(movies) {
    suggestionsContainer.innerHTML = '';
    
    movies.slice(0, 8).forEach(movie => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.innerHTML = `
            <img 
                src="${movie.Poster !== 'N/A' ? movie.Poster : 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2260%22%3E%3Crect fill=%22%23333%22 width=%2240%22 height=%2260%22/%3E%3Ctext fill=%22%23666%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2210%22%3EN/A%3C/text%3E%3C/svg%3E'}" 
                alt="${movie.Title}" 
                class="suggestion-poster"
                onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2260%22%3E%3Crect fill=%22%23333%22 width=%2240%22 height=%2260%22/%3E%3C/svg%3E'"
            >
            <div class="suggestion-info">
                <div class="suggestion-title">${movie.Title}</div>
                <div class="suggestion-year">${movie.Year}</div>
            </div>
        `;
        
        div.addEventListener('click', () => {
            playMovie(movie);
        });
        
        suggestionsContainer.appendChild(div);
    });
}

// Play Movie
function playMovie(movie) {
    suggestionsContainer.classList.remove('show');
    moviePlayer.classList.remove('hidden');
    moviesGrid.innerHTML = '';
    searchInput.value = movie.Title;
    
    // Extract IMDB ID
    let movieId = movie.imdbID || extractImdbId(movie.Title, movie.Year);
    
    if (movieId) {
        // Use IMDB ID
        movieTitle.textContent = `${movie.Title} (${movie.Year})`;
        movieFrame.src = `${STREAMING_API}/${movieId}`;
    } else {
        movieTitle.textContent = `${movie.Title} (${movie.Year})`;
        // Fallback: try with title
        movieFrame.src = `${STREAMING_API}/${movie.Title}`;
    }
    
    // Scroll to player
    document.querySelector('header').scrollIntoView({ behavior: 'smooth' });
}

// Extract IMDB ID from movie data
function extractImdbId(title, year) {
    // This is a placeholder - in real scenario, you'd get this from OMDB API response
    return null;
}

// Go Back to Search
function goBackToSearch() {
    moviePlayer.classList.add('hidden');
    suggestionsContainer.classList.remove('show');
    moviesGrid.innerHTML = '';
    searchInput.value = '';
    searchInput.focus();
}

// Offline Search (using local data)
function showOfflineSearch(query) {
    const offlineMovies = [
        { Title: 'The Shawshank Redemption', Year: '1994', Poster: '', imdbID: 'tt0111161' },
        { Title: 'The Godfather', Year: '1972', Poster: '', imdbID: 'tt0068646' },
        { Title: 'The Dark Knight', Year: '2008', Poster: '', imdbID: 'tt0468569' },
        { Title: 'Inception', Year: '2010', Poster: '', imdbID: 'tt1375666' },
        { Title: 'Interstellar', Year: '2014', Poster: '', imdbID: 'tt0816692' },
    ];
    
    const filtered = offlineMovies.filter(m => 
        m.Title.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filtered.length > 0) {
        displaySuggestions(filtered);
        suggestionsContainer.classList.add('show');
    }
}

// Initialize
function init() {
    console.log('🎬 Omalive Movie Streaming Website Initialized');
    console.log('⚠️  To enable full search functionality:');
    console.log('1. Get OMDB API key from: https://www.omdbapi.com/apikey.aspx');
    console.log('2. Get TMDB API key from: https://www.themoviedb.org/settings/api');
    console.log('3. Replace API_KEYs in app.js');
}

// Run on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
