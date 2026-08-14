# Machine Intelligence

A scroll-driven, Three.js-powered single-page site on AI/ML engineering,
built with React + Vite. This is the original HTML/CSS/vanilla-JS design
ported into a proper component architecture — same visuals, same motion,
now as a real app you can build on.

## Structure

```
├── index.html          # Vite entry HTML
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx         # React root
    ├── App.jsx          # Page markup + Three.js scene (mounted via useEffect)
    └── App.css           # Original design's stylesheet, unchanged
```

## Run it

```bash
npm install
npm run dev       # starts a local dev server, usually http://localhost:5173
```

## Build for production

```bash
npm run build      # outputs static files to dist/
npm run preview    # serve the production build locally
```

## Notes

- The Three.js scene (icosahedron core, orbit rings, particle field, scroll
  camera movement) lives entirely inside `App.jsx`'s `useEffect`, with
  proper cleanup on unmount so it plays nicely with React's StrictMode and
  hot reload.
- All fonts (Inter, DM Mono) load via the Google Fonts `@import` at the top
  of `App.css`, same as the original file.
