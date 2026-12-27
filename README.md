# 🎬 Omalive - Movie Streaming Website

A modern, fully functional movie streaming website built with HTML, CSS, and JavaScript.

## Features

✨ **Search Movies** - Real-time movie search with suggestions
🎥 **Stream Movies** - Integrated streaming via VidAPI
📱 **Responsive Design** - Works on desktop, tablet, and mobile
🎨 **Modern UI** - Beautiful gradient design with smooth animations
⚡ **Fast Performance** - Lightweight and optimized

## Live Demo

Access the website at: `https://yourusername.github.io/omalive`

## Setup Instructions

### 1. Prerequisites

You need API keys from:

- **OMDB API** (for movie search)
  - Go to: https://www.omdbapi.com/apikey.aspx
  - Sign up for a free API key
  - Free tier: 1,000 requests/day

- **TMDB API** (optional, for additional data)
  - Go to: https://www.themoviedb.org/settings/api
  - Create a free account
  - Get your API key

### 2. Configuration

Open `app.js` and replace the API keys:

```javascript
const OMDB_API_KEY = 'YOUR_ACTUAL_OMDB_KEY';
const TMDB_API_KEY = 'YOUR_ACTUAL_TMDB_KEY';
```

### 3. How to Use

1. **Search for a Movie**
   - Type in the search box
   - See real-time suggestions
   - Click on a movie or press Enter

2. **Watch the Movie**
   - The movie player will open
   - Stream directly from VidAPI
   - Click "Back to Search" to search again

## API Documentation

### VidAPI (Streaming)

**Endpoint:**
```
https://vidapi.xyz/embed/movie/{id}
```

**Parameters:**
- `{id}` (required) - IMDB ID (with `tt` prefix) or TMDB ID

**Examples:**
- IMDB: `https://vidapi.xyz/embed/movie/tt0111161` (The Shawshank Redemption)
- TMDB: `https://vidapi.xyz/embed/movie/278` (The Shawshank Redemption)

### OMDB (Search)

**Endpoint:**
```
https://www.omdbapi.com/?s={query}&apikey={key}
```

**Response:**
```json
{
  "Search": [
    {
      "Title": "The Shawshank Redemption",
      "Year": "1994",
      "imdbID": "tt0111161",
      "Type": "movie",
      "Poster": "https://..."
    }
  ],
  "totalResults": "123",
  "Response": "True"
}
```

## Project Structure

```
omalive/
├── index.html       # Main HTML file
├── styles.css       # Styling (responsive design)
├── app.js          # JavaScript logic
└── README.md       # This file
```

## Features Explained

### Search Functionality
- Real-time search with 300ms debounce
- Displays up to 8 suggestions
- Shows poster images
- Falls back to offline mode if API is down

### Player
- Fullscreen support
- Responsive 16:9 aspect ratio
- Integrated VidAPI streaming
- Back button to return to search

### Responsive Design
- Mobile-first approach
- Grid layout that adapts to screen size
- Touch-friendly interface
- Smooth animations and transitions

## Customization

### Change Colors

Edit the color variables in `styles.css`:

```css
/* Primary colors */
border-color: #ff6b6b;  /* Red */
background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); /* Background */
color: #feca57;  /* Accent */
```

### Modify Search Results

Edit the `displaySuggestions()` function in `app.js` to change how many results are shown:

```javascript
movies.slice(0, 8)  // Change 8 to any number
```

## Troubleshooting

### "No movies found"
- Check your OMDB API key is correct
- Verify your free tier quota hasn't been exceeded
- Check your internet connection

### Player won't load
- Ensure the movie ID is correct
- Check if VidAPI is available (not blocked)
- Try a different movie

### API Key Issues
- Make sure to replace `YOUR_OMDB_API_KEY` with actual key
- Don't commit your real API keys to GitHub
- Create a `.env` file for production

## Production Deployment

### Using GitHub Pages

1. Go to your repository Settings
2. Navigate to "Pages"
3. Select "Deploy from a branch"
4. Choose the `main` branch
5. Wait for the build to complete

Your site will be available at: `https://username.github.io/omalive`

### Using Environment Variables

Create a `.env.local` file:

```
VITE_OMDB_API_KEY=your_actual_key
VITE_TMDB_API_KEY=your_actual_key
```

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with gradients and animations
- **Vanilla JavaScript** - No frameworks needed
- **VidAPI** - Movie streaming service
- **OMDB** - Movie database

## License

MIT License - Feel free to use this project for personal or commercial purposes.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Open an issue on GitHub
3. Contact the developer

## Future Enhancements

- [ ] Add movie ratings and reviews
- [ ] Implement user favorites/watchlist
- [ ] Add multiple streaming sources
- [ ] Dark/Light theme toggle
- [ ] Movie recommendations
- [ ] TV show support
- [ ] Advanced filters (genre, year, rating)
- [ ] User authentication

---

**Enjoy streaming! 🎬🍿**