# Rise

A minimal Readwise review app. Loads your daily highlights and lets you work through them one by one — keep the ones worth revisiting, dismiss the rest.

## How it works

- **Keep** — tags the highlight with `keep` via the Readwise API and advances
- **Dismiss** — skips the highlight without tagging
- **Prev / Next** — navigate freely within the session
- Progress dots show which highlights you've reviewed

Your Readwise token is saved in `localStorage` so you don't have to re-enter it. It never leaves your browser — the server only serves static files.

## Setup

```
npm install
```

## Development

```
npm run dev
```

Starts the Express server with `tsx watch` and rebuilds the client bundle on change. Open `http://localhost:3000`.

## Production

```
npm run build
npm start
```

Or with a custom port:

```
node dist/server.js --port 8080
```

## Token

Get your Readwise access token at [readwise.io/access_token](https://readwise.io/access_token).
