# SwipeFit — Swipeable Workout Builder & 8–12 Hypertrophy Tracker

A fast, zero-dependency, mobile-first web app that builds custom workouts from your target muscle groups and training environment, lets you swipe left or right through exercises in a Tinder-style deck, shows public-domain 2-frame exercise animations, and tracks sets, reps, and weights with an automated **8–12 rep hypertrophy progression advisor**.

[![Support on Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/zeronoss)

---

## Features

- **Pre-Workout Environment Setup**: Choose between **Home**, **Gym**, or **Calisthenics Park**.
  - **Home Single-Kettlebell Mode**: Defaults to **1 Kettlebell + Bodyweight** (with optional toggles for Dumbbells, Resistance Bands, and Pull-Up Bar), lets you set your exact kettlebell weight (`kg`/`lbs`), filters out double-kettlebell/barbell/machine moves, and switches the advisor into **Fixed Single-KB Mode**.
- **11 Target Muscle Groups (Including Forearms)**: Chest, Back, Shoulders, Biceps, Triceps, **Forearms**, Quads, Hamstrings, Glutes, Calves, and Abs/Core — plus one-tap split presets (`Push`, `Pull`, `Legs`, `Upper`, `Full Body`, `Arms + Forearms`).
- **1,500+ Public-Domain Exercises**: Merges a **620+ built-in offline exercise pack** with ~873 exercises fetched and cached from [`yuhonas/free-exercise-db`](https://github.com/yuhonas/free-exercise-db) (Unlicense / Public Domain).
- **2-Frame Public-Domain Animation Player**: Smoothly loops `START` ↔ `PEAK` demonstration frames with a live phase badge, progress bar, Play/Pause, speed control (`0.7x` / `1x` / `1.5x`), expandable form steps, and an SVG fallback.
- **Tinder-Style Swipe Deck**: Drag left (**SKIP**) or right (**DO IT**), tap the circular action buttons, or use keyboard shortcuts (`←`, `→`, `Z` to undo).
- **Set Logger & 8–12 Hypertrophy Advisor**:
  - `> 12 reps` → Recommends increasing load (`+2.5 kg` / `+5 lbs`) or adding tempo/pause intensity in Fixed Single-KB / Bodyweight mode.
  - `8–12 reps` → Keeps you in the hypertrophy sweet spot and encourages pushing reps.
  - `< 8 reps` → Recommends dropping load (`-2.5 kg` / `-5 lbs`) or taking a longer rest.
- **Built-In Rest Timer & Local History**: Quick `60s` / `90s` / `120s` presets, `+15s` extend button, toggleable Web Audio chime, post-workout summary, and automatic `localStorage` workout history.

---

## Project Structure

```text
swipefit/
├── index.html   # App markup, SEO/Open Graph meta tags, inline SVG favicon
├── styles.css   # Mobile-first responsive dark UI (320px–430px safe)
├── app.js       # Exercise library, swipe physics, animation player, 8–12 advisor
└── README.md    # Project documentation & deployment guide
```

---

## Running Locally

No build tools, Node.js, or package installs are required:

1. Download or clone the folder containing `index.html`, `styles.css`, and `app.js`.
2. Open `index.html` directly in your browser — or run a local static server:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

---


## Credits & Support

- Exercise dataset & demonstration images powered by [`yuhonas/free-exercise-db`](https://github.com/yuhonas/free-exercise-db) (Unlicense / Public Domain).
- If you find SwipeFit useful, you can support the project here: **[ko-fi.com/zeronoss](https://ko-fi.com/zeronoss)**
