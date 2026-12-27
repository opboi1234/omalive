# Omalive

A responsive movie and TV-show catalog with VidAPI's embedded player.

## Features

- Search movies and TV shows using the OMDb catalog.
- Fall back to a small built-in catalog when OMDb is unavailable.
- Play movies and select TV seasons and episodes with VidAPI.
- Switch between VidAPI's two official embed domains.
- Responsive layout and keyboard-accessible search results.

## Run locally

Serve this directory from a local web server, then open the address it prints.
For example:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Catalog search and streaming require an internet
connection.

## Streaming

Movies use `https://vidapi.xyz/embed/movie/{id}`. TV episodes use
`https://vidapi.xyz/embed/tv/{id}/{season}/{episode}`. Omalive uses the IMDb IDs
returned by OMDb. If the `.xyz` host cannot be reached, use **Try backup player**
to switch to VidAPI's official `vidapi.site` domain.

The player is embedded in a sandbox that allows the scripts, autoplay, and
playback features needed by the provider but blocks pop-ups and navigation of
the top-level Omalive page. It sends VidAPI only the site's origin as the
referrer. The browser cannot override a refusal from VidAPI to embed a
particular page or domain. If the embed is blocked, the provider must allow the
deployed site in its framing policy.
