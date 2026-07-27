// API Configuration - REPLACE WITH YOUR OWN KEY!
// Get free key at: https://www.omdbapi.com/apikey.aspx
const OMDB_API_KEY = 'YOUR_OWN_OMDB_KEY_HERE'; 
const STREAMING_API = 'https://vidapi.xyz/embed/movie';

// Offline movie database (fallback when API is unavailable)
const OFFLINE_MOVIES = [
    { Title: 'The Shawshank Redemption', Year: '1994', imdbID: 'tt0111161', Poster: 'https://m.media-amazon.com/images/M/MV5BMDFkYTc0MGEtZmNhMC00ZDIzLWFmNTEtODM1ZDJjNWMwMzc1XkEyXkFqcGdeQXVyMzMwMzk3Mzg@._V1_SX300.jpg' },
    { Title: 'The Godfather', Year: '1972', imdbID: 'tt0068646', Poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmEtYTIzNS00NTU0LWExY2EtZDI1MDI1MDE2YTliXkEyXkFqcGdeQXVyNzU1NzE3NTg@._V1_SX300.jpg' },
    { Title: 'The Dark Knight', Year: '2008', imdbID: 'tt0468569', Poster: 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF8yXkEyXkFqcGdeQXVyNzU1NzE3NTg@._V1_SX300.jpg' },
    { Title: 'Inception', Year: '2010', imdbID: 'tt1375666', Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzc5NzAxN15BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg' },
    { Title: 'Interstellar', Year: '2014', imdbID: 'tt0816692', Poster: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDAtMmE0MS00ZDxhLWE3ZGQtODExMzc0ZDJiMzlmXkEyXkFqcGdeQXVyMzQ0MjMwOTc@._V1_SX300.jpg' },
    { Title: 'Avatar', Year: '2009', imdbID: 'tt0499549', Poster: 'https://m.media-amazon.com/images/M/MV5BMjEyOTYyMzUxNl8yXkEyXkFqcGdeQXVyMTUzMTg4Mzg@._V1_SX300.jpg' },
    { Title: 'Avatar: The Last Airbender', Year: '2024', imdbID: 'tt13822086', Poster: '' },
    { Title: 'Pulp Fiction', Year: '1994', imdbID: 'tt0110912', Poster: 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItMDJlNDRlMDk1NDA1XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg' },
    { Title: 'The Matrix', Year: '1999', imdbID: 'tt0133093', Poster: 'https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTAwLWI3NTctNzc1ZmQ2ZDkzNzA1XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg' },
    { Title: 'Forrest Gump', Year: '1994', imdbID: 'tt0109830', Poster: 'https://m.media-amazon.com/images/M/MV5BNWIwODRlMTAtY2ZjMS00Nzg5LWJjMGMtNmEyNWM3NzE1ODg1XkEyXkFqcGdeQXVyMTQxNzMzNTA@._V1_SX300.jpg' },
];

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
let usingOfflineMode = false;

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

// Search Movies using OMDB or offline fallback
async function searchMovies(query) {
    try {
        console.log('🔍 Searching for:', query);
        
        // Check if API key is set up
        if (OMDB_API_KEY === 'YOUR_OWN_OMDB_KEY_HERE') {
            console.log('⚠️ Using offline mode - API key not configured');
            searchOfflineMovies(query);
            return;
        }
        
        // Try OMDB API
        const response = await fetch(
            `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${OMDB_API_KEY}`,
            { method: 'GET', headers: { 'Accept': 'application/json' } }
        );
        
        const data = await response.json();
        
        console.log('📡 API Response:', data);
        
        if (data.Response === 'True' && data.Search && data.Search.length > 0) {
            currentMovies = data.Search;
            displaySuggestions(data.Search);
            suggestionsContainer.classList.add('show');
            usingOfflineMode = false;
        } else {
            console.log('ℹ️ No results from API, trying offline database');
            searchOfflineMovies(query);
        }
    } catch (error) {
        console.error('❌ API error:', error);
        console.log('⚠️ Switching to offline mode');
        searchOfflineMovies(query);
    }
}

// Search offline movie database
function searchOfflineMovies(query) {
    const lowerQuery = query.toLowerCase();
    const results = OFFLINE_MOVIES.filter(movie => 
        movie.Title.toLowerCase().includes(lowerQuery) ||
        movie.Year.includes(query)
    );
    
    if (results.length > 0) {
        displaySuggestions(results);
        suggestionsContainer.classList.add('show');
        usingOfflineMode = true;
        console.log('✅ Found', results.length, 'movies in offline database');
    } else {
        suggestionsContainer.innerHTML = '<div class="suggestion-item" style="padding: 20px; text-align: center; color: #a8a8a8;">No movies found for "' + query + '"</div>';
        suggestionsContainer.classList.add('show');
    }
}

// Display Suggestions
function displaySuggestions(movies) {
    suggestionsContainer.innerHTML = '';
    
    movies.slice(0, 8).forEach(movie => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.style.cursor = 'pointer';
        
        const posterUrl = movie.Poster && movie.Poster !== 'N/A' 
            ? movie.Poster 
            : 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2260%22%3E%3Crect fill=%22%23444%22 width=%2240%22 height=%2260%22/%3E%3Ctext fill=%22%23888%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2210%22%3ENo Img%3C/text%3E%3C/svg%3E';
        
        div.innerHTML = `
            <img 
                src="${posterUrl}" 
                alt="${movie.Title}" 
                class="suggestion-poster"
                style="width: 40px; height: 60px; border-radius: 4px; object-fit: cover;"
                onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2260%22%3E%3Crect fill=%22%23444%22 width=%2240%22 height=%2260%22/%3E%3C/svg%3E'"
            >
            <div class="suggestion-info">
                <div class="suggestion-title">${movie.Title}</div>
                <div class="suggestion-year">${movie.Year}</div>
                <div class="suggestion-year" style="font-size: 0.8em; color: #ff6b6b;">ID: ${movie.imdbID}</div>
            </div>
        `;
        
        div.addEventListener('click', () => {
            playMovie(movie);
        });
        
        div.addEventListener('mouseover', () => {
            div.style.background = 'rgba(255, 107, 107, 0.3)';
        });
        
        div.addEventListener('mouseout', () => {
            div.style.background = '';
        });
        
        suggestionsContainer.appendChild(div);
    });
}

// Play Movie
function playMovie(movie) {
    console.log('▶️ Playing movie:', movie);
    
    suggestionsContainer.classList.remove('show');
    moviePlayer.classList.remove('hidden');
    moviesGrid.innerHTML = '';
    searchInput.value = movie.Title;
    
    // Get IMDB ID
    const movieId = movie.imdbID;
    
    if (!movieId) {
        movieTitle.textContent = `Error: No movie ID found`;
        movieFrame.src = '';
        alert('Error: Could not find movie ID. Please try another movie.');
        return;
    }
    
    movieTitle.textContent = `${movie.Title} (${movie.Year})`;
    
    // Build the streaming URL
    const streamingUrl = `${STREAMING_API}/${movieId}`;
    console.log('🎥 Loading stream URL:', streamingUrl);
    
    movieFrame.src = streamingUrl;
    
    // Scroll to player
    moviePlayer.scrollIntoView({ behavior: 'smooth' });
}

// Go Back to Search
function goBackToSearch() {
    moviePlayer.classList.add('hidden');
    suggestionsContainer.classList.remove('show');
    moviesGrid.innerHTML = '';
    searchInput.value = '';
    searchInput.focus();
}

// Initialize
function init() {
    console.log('🎬 Omalive Movie Streaming Website Initialized');
    
    if (OMDB_API_KEY === 'YOUR_OWN_OMDB_KEY_HERE') {
        console.warn('⚠️ WARNING: Using offline mode (demo movies only)');
        console.log('📝 To enable full search, get your own OMDB API key:');
        console.log('1. Go to https://www.omdbapi.com/apikey.aspx');
        console.log('2. Sign up for free');
        console.log('3. Copy your API key');
        console.log('4. Edit app.js and replace YOUR_OWN_OMDB_KEY_HERE with your key');
    } else {
        console.log('✅ OMDB API is configured and ready!');
    }
    console.log('📝 Using VidAPI for streaming');
}

// Run on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
