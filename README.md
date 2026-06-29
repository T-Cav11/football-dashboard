# ⚽ Football Player Intelligence Dashboard

A sleek, dark-themed football stats dashboard built with vanilla HTML, CSS, and JavaScript. Powered by the [API-Football](https://www.api-sports.io/) API.

---

## Features

### Player Stats
Search any player by name and view their full season stats including goals, assists, appearances, minutes played, shots, pass accuracy, dribbles, cards, and average rating. Switch between seasons (2022/23, 2023/24, 2024/25).

### Player Comparison
Select two players and compare them side-by-side with four visualisations:
- **Scorecard** — overall category win tally
- **Radar chart** — spider chart across 6 key attributes
- **Percentile rings** — circular progress rings per stat
- **Season timeline** — goals & assists trend across 3 seasons
- **Bar charts** — detailed head-to-head breakdown

### Stat Leaders
Browse ranked leaderboards by league, stat, and season:
- Top Scorers, Top Assists, Most Yellow Cards, Most Red Cards
- Supports Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Champions League

---

## Screenshots

> Add screenshots here after deployment

---

## Getting Started

### Prerequisites
- A free API key from [api-sports.io](https://www.api-sports.io/)
- A modern web browser — no build tools or installs required

### Running locally

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/football-dashboard.git
   ```

2. Open `index.html` in your browser — that's it.

> No server required. The app runs entirely in the browser.

### API Key Setup

The API key is stored in `app.js`. To use your own:

1. Sign up at [api-sports.io](https://www.api-sports.io/)
2. Copy your key from the dashboard
3. Open `app.js` and replace the value at the top:
   ```js
   const API_KEY = 'your_key_here';
   ```

> **Note:** Keep your API key private. Do not commit it to a public repository.

---

## API Usage

This project uses the [API-Football v3](https://www.api-sports.io/documentation/football/v3) API.

| Endpoint | Used for |
|---|---|
| `/players/profiles` | Player search |
| `/players` | Season stats |
| `/players/topscorers` | Top scorers leaderboard |
| `/players/topassists` | Top assists leaderboard |
| `/players/topyellowcards` | Yellow card leaders |
| `/players/topredcards` | Red card leaders |

The free plan allows **100 requests per day** and supports seasons 2022–2024.

---

## Tech Stack

- **HTML5** — structure
- **CSS3** — custom design with glassmorphism, gradients, and CSS variables
- **Vanilla JavaScript** — all logic and API calls, no frameworks
- **SVG** — radar chart and percentile rings drawn programmatically
- **Google Fonts** — Inter typeface

---

## Project Structure

```
football-dashboard/
├── index.html    # App structure and layout
├── style.css     # All styling and design
├── app.js        # API calls, data logic, chart rendering
└── README.md     # This file
```

---

## Limitations

- Free API plan is capped at 100 requests/day
- Season data available from 2022/23 to 2024/25 on the free tier
- Player comparison fetches 8 API calls at once (one per season per player)

---

## License

MIT — free to use and modify.
