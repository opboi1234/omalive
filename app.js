// API Configuration
const OMDB_API_KEY = '3e4b5ec1'; // Free OMDB API key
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
        console.log('🔍 Searching for:', query);
        
        // Using OMDB API
        const response = await fetch(
            `https://www.omdbapi.com/?s=${encodeURIComponent(query)}&type=movie&apikey=${OMDB_API_KEY}`
        );
        
        const data = await response.json();
        
        console.log('📡 API Response:', data);
        
        if (data.Response === 'True' && data.Search) {
            currentMovies = data.Search;
            displaySuggestions(data.Search);
            suggestionsContainer.classList.add('show');
        } else {
            suggestionsContainer.innerHTML = '<div class="suggestion-item" style="padding: 20px; text-align: center; color: #a8a8a8;">No movies found</div>';
            suggestionsContainer.classList.add('show');
        }
    } catch (error) {
        console.error('❌ Search error:', error);
        suggestionsContainer.innerHTML = '<div class="suggestion-item" style="padding: 20px; text-align: center; color: #ff6b6b;">Error connecting to API</div>';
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
    
    // Get IMDB ID - it should come from the OMDB API response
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
    console.log('✅ Ready to search for movies!');
    console.log('📝 Using OMDB API for search');
    console.log('🎥 Using VidAPI for streaming: https://vidapi.xyz/embed/movie/{id}');
}

// Run on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
