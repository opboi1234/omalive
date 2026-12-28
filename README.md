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

VidAPI requires its player to be embedded without an iframe sandbox. This lets
the provider's player operate, but content inside it may open pop-ups or
navigate away from Omalive. The parent page cannot reliably block those actions
for a cross-origin frame. The embed sends VidAPI only the site's origin as its
referrer. If the embed remains blocked, VidAPI must allow the deployed site in
its framing policy.
