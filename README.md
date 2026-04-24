# Fitts Hunt Lab

A React + Vite project implementing an interactive Fitts Law experiment using cursor hunting mechanics.

## Required Assets

You need to add the following image files to the `public/` folder:

1. **spiderman.png** (32×32px recommended)
   - Used as a custom cursor on the game canvas
   - The image will be displayed at the cursor position while hunting

2. **forest.png**
   - Used as the background for the game canvas
   - Recommended size: 1000×480px or larger for good coverage

Both images are referenced in the CSS and will be served from the public folder.

## Project Structure

```
├── index.html              # Main HTML with Google Fonts imports
├── package.json
├── vite.config.js
├── public/
│   ├── spiderman.png      ← User supplies
│   ├── forest.png         ← User supplies
│   └── ...
└── src/
    ├── main.jsx           # Entry point
    ├── App.jsx            # Main app component
    ├── FittsHunt.jsx      # Game logic component
    └── FittsHunt.css      # Game styling
```

## Running the Project

```bash
npm install
npm run dev
```

Then open `http://localhost:5173/` in your browser.

## Game Phases

### IDLE Phase
- Press SPACE or click "Start" to begin
- Shows: "Press SPACE or click Start to begin" overlay
- Timer: 60s, Score: 0

### PLAYING Phase
- Hunt monsters by hovering over them with your cursor
- Each monster disappears on hover and spawns a new one after 150ms
- Monsters are randomly sized (Small, Medium, Large) and positioned
- Timer counts down from 60 seconds
- Score increases with each kill

### SUMMARY Phase
- Shows total monsters killed
- Shows average kill time
- Shows best (fastest) kill time
- Click "Play Again" or press SPACE to restart

## Fonts

The project uses Google Fonts:
- **Poppins** (400, 500): Base font for body text and UI
- **Montserrat** (600, 700): Bold font for titles and statistics

## Styling Notes

- No gradients or shadows
- Clean minimal UI with functional color usage
- Custom cursor appears only on the game canvas
- All colors are flat (#1a1a2e for dark text, #6B1A2E for monsters, etc.)
