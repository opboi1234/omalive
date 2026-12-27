# Omalive

A small, ad-free title finder and personal watchlist for movies and TV shows.
Search and episode information come from OMDb. The watchlist is stored in this
browser, and video playback uses files you select on your own device.

The home page includes a starter catalog of movies and shows, so there are
titles to browse immediately without searching. The catalog contains title
information, not movie or episode video files.

## Run it

Open `index.html` in a browser, or serve this folder with any static web server.
Internet access is needed for full title search and show episode details.
When the title service is unavailable, a small built-in list remains searchable.

## Use it

1. Search for a movie or TV show and choose **Movies**, **TV shows**, or **Everything**.
2. Add titles to **My watchlist**. The list is saved locally in the current browser.
3. Open a title. For shows, choose a season and episode.
4. Choose a video file from your device to play it in the page. The file is never
   uploaded. Playback works with formats supported by your browser.

Omalive does not provide movie or TV streams. Use only video files you own or
are authorized to watch. The app itself has no ads, does not open pop-up
windows, and does not navigate away from the page. It cannot remove ads that
may already be part of a video file.

## Privacy and security

- Search requests go to OMDb and include the search text.
- The watchlist stays in this browser's local storage.
- Selected video files are read locally by the browser and are not sent to a server.
- A Content Security Policy limits scripts, connections, images, and playback sources.
- No dependencies or build step are required.

## Deploy

This is a static site and can be deployed from the repository root with GitHub
Pages. In the repository settings, enable Pages and select the `main` branch
with the root folder as the source.
