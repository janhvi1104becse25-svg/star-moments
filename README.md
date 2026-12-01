# WishSky – A Sky Full of Happy Moments 🌠

**Concept:** Shooting Star Moments (PS 09)

WishSky is a shared digital night sky built with React where people can post their small happy moments, achievements, memories, gratitude, or everyday joys. Every submitted moment launches across the night sky as a glowing shooting star that others can click, read, and react to.

---

## ✨ Features

- **Animated Interactive Night Sky**:
  - Layered dark navy, midnight purple, and obsidian space backdrop with twinkling starfields, constellation lines, crescent moon, and ambient shooting stars.
  - Each happy moment shines as an individual clickable star with category-matched glow colors, varied sizes, and hover preview tooltips.
  - Submitting a moment triggers a celebratory shooting-star launch animation across the sky.
- **Share a Moment**:
  - Enter your name or toggle **Post Anonymously**.
  - Write up to **200 characters** with a live character counter and inspiration prompts.
  - Pick from 6 categories: *Happiness*, *Achievement*, *Friendship*, *Family*, *Gratitude*, and *Random Joy*.
  - Validation messages for empty fields and length limits, plus instant launch feedback.
- **Interactive Star Popup & Reactions**:
  - Click any star to open a glassmorphism modal displaying the author, moment, category, date, and emoji reactions (`❤️`, `✨`, `😊`, `🌟`).
- **Explore Moments**:
  - Browse all shared moments as cards, search by keyword/author, filter by category, sort by **Newest** or **Most Loved**, react directly, or jump straight to that star in the sky.
- **Daily Sky Replay (Bonus Feature)**:
  - Relive **Today’s Sky Replay** or pick previous days to watch that day’s stars illuminate sequentially in chronological order.
- **Extra Touches**:
  - **Spread Happiness** button to spotlight a random happy moment.
  - Subtle **Sound Toggle** (off by default) using Web Audio API celestial chimes.
  - Responsive mobile navigation drawer and graceful empty states.
  - Dual persistence: **Local Demo Mode (`localStorage`)** out of the box + optional **Supabase** shared database with real-time sync.

---

## 🛠️ Technologies Used

- **React 18** + **Vite**
- **JavaScript (ES6+)**, **HTML5**, **CSS3** (Glassmorphism & Keyframe Animations)
- **Lucide React** (modern icons)
- **Supabase JS** (optional shared cloud database + realtime subscriptions)
- **Web Audio API** (optional subtle star-launch sound chimes)

---

## 📁 Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── supabase_schema.sql
├── .env.example
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── data/
    │   └── sampleMoments.js        # Categories, reaction types & realistic demo moments
    ├── services/
    │   └── momentsService.js       # Unified localStorage + optional Supabase data layer
    ├── utils/
    │   ├── dateHelpers.js          # Date formatting & Daily Replay grouping helpers
    │   └── sound.js                # Optional Web Audio API chimes (off by default)
    ├── styles/
    │   └── index.css               # Night-sky theme, glassmorphism & responsive CSS
    └── components/
        ├── AmbientBackdrop.jsx
        ├── Navbar.jsx
        ├── HeroSkySection.jsx
        ├── ShareMomentSection.jsx
        ├── ExploreSection.jsx
        ├── DailyReplaySection.jsx
        ├── AboutSection.jsx
        ├── StarModal.jsx
        └── Footer.jsx
```

---

## 🚀 How to Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start the development server**:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in your terminal (typically `http://localhost:5173`).

### Build for Production

```bash
npm run build
npm run preview
```

---

## ☁️ Optional: Connect Supabase for Multi-Device Shared Sky

By default, WishSky works immediately in **Local Demo Mode** using `localStorage` and pre-populated sample stars.

To enable a shared multi-user database:

1. Create a free project at [supabase.com](https://supabase.com).
2. Run the SQL inside [`supabase_schema.sql`](./supabase_schema.sql) in your Supabase **SQL Editor**.
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Restart `npm run dev`. WishSky will automatically detect Supabase and sync stars in real time across devices!
