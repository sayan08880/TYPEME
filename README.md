# TYPEME / TypeLux

A beautiful, modern typing practice application.

**Fully converted to Node.js** — Python / Flask backend has been completely removed.

## Features

- Practice with built-in stories
- Upload your own `.txt` files
- Custom text input
- Real-time WPM, accuracy, and progress tracking
- Keyboard sound effects (Soft Piano, Gentle Synth, Classic Typewriter)
- Character highlighting
- Dark Glass / Light Glass themes
- Adjustable font family & size
- Fully responsive (desktop, tablet, mobile)

## Requirements

- **Node.js** 18 or newer
- npm (comes with Node.js)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
```

Then open your browser:

```
http://localhost:5000
```

That's it.

## Alternative start methods

```bash
# Using node directly
node server.js

# Or with a custom port
PORT=3000 node server.js
```

## Project Structure

```
TYPEME-Node/
├── server.js              # Express backend (all API routes)
├── package.json
├── public/
│   ├── index.html         # Main UI
│   ├── css/style.css
│   ├── js/
│   │   ├── app.js
│   │   ├── typing.js
│   │   └── sounds.js
│   └── stories/
│       └── stories.json   # Practice texts
└── ASSET/
    └── Ic.png
```

## API Endpoints

| Endpoint              | Method | Description                          |
|-----------------------|--------|--------------------------------------|
| `/`                   | GET    | Main typing practice page            |
| `/api/stories`        | GET    | List all practice stories            |
| `/api/story/:index`   | GET    | Get a specific story by index        |
| `/api/random-story`   | GET    | Get a random story                   |
| `/api/upload`         | POST   | Upload a `.txt` file (max 2 MB)      |

## How to use the app

1. Choose a story from the left panel or paste / upload your own text.
2. Set the number of target lines you want to practice.
3. Click into the typing area and start typing.
4. Watch live WPM, accuracy, and progress on the right panel.
5. Toggle keyboard sounds, volume, and sound style in Settings.
6. Switch between Dark Glass and Light Glass themes.
7. When you finish, a results modal shows detailed statistics.

## Browser Support

Works on modern browsers that support:

- CSS `backdrop-filter`
- Web Audio API
- ES6 JavaScript

## License

MIT — free to use, modify, and distribute.
