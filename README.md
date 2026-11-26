**SwipeFit — Swipeable Workout Builder & 8–12 Hypertrophy Tracker**  
A fast, zero-dependency, mobile-first web app that builds custom workouts from your target muscle groups and training environment, lets you swipe left or right through exercises in a Tinder-style deck, shows public-domain 2-frame exercise animations, and tracks sets, reps, and weights with an automated **8–12 rep hypertrophy progression advisor**.  
[![](data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABmJLR0QA/wD/AP+gvaeTAAAACXBIWXMAAA7EAAAOxAGVKw4bAAADrElEQVR4nL2Wz0sjZxjHPzNOorIxxYqNraLxRygtaFs3GQwkpWjEICsKIv4ADXgXFBRDL6WXRbqH9mLAU7broRTv/QuKYMGj2MJSQQ+LJ8HDlq7JPHuYzDgTNRO16TMMvN/35/N+n+/7vo8iImQyGQEQERRFwbLH4p0GH16mWQOdkzjtMbis6XYHCoWC4t3toebtQd3JyclL4MtaLP9MUz37aCKyVIvFqzUNqFkIyvVxqwPVdHq4B95dtNqtDoKUvFBctU5cUwbumlqp9yP/vgPAU6bLy8sPdwDDLKgKSlvIxk9yO5j8GKgiQqV/ZGSkYnulHzGFKEUD480bGz/95GO73dOBYDD4cAfsUBi8KxavQ1Ao2GXPEEQiEbs8Pj5ONBoFYGNjg0AgQDAYBMDnM+/91dVVx8KCGOZOfapq499/+tF20pOBSCRilxcXFwmFQogILS0tLCwssLa2hoiwu7uLiNDU1OQKgbllQCCYf2U6G9WxDoha+TFxUzk1NcXc3BwA/f39JBIJ4vE4AF1dXQAMDQ25xyME868QzJdSED6NxRDMuW+8hk5sPa8W3t/f5+joCBFhbGwMv99POp3GMAwuLi4QEdLptHu+UvFJ9lv+efsWBP6YfGbXV9SA820HmJycJJlMmgNVc+jo6CgA6XT6xhgpfdsvXuD77HNzXE8PaokJoQoNJBIJO+bDw8Pouu5qn5mZ8TwNuefPAWhobCT43feuNk8HOjs7KWVNzM7O0tzc7NKGU3R3HcO9kW9sdiIfBF2seh7DfD4PwODgIHV1da62g4ODG2FymuVIW2Ojjb9ua6uegYmJCc7Ozshms/j9fo6Pj+nu7kZE2N7eJpvN2hNbYrWOqX0MS//rv/5E7+3hh1jUVV+RgaWlJcLhMKenpwDous7W1hZgUn9+fk4ulzNp3tsDYH5+/poBxzcWi8HlpavOU4TWLZfJZACIx+O2BkKhEH19fWxubiIitLe3IyKsr6/fysBOfIjfRlOuOsQjH+jt7QUglUpRLBYJBAIMDAwAkEwm0TSNVCrlinnRcec784EvWj4s1RlUnQ9Y8QY4PDxERGhtbUVEqK+vdy2s6zoAHR0drovMcuXaFBf2PIbWv7Kycv8XsWxDAnz0y68urJa5d6ddXl5W061sxbJ7QYStp1+5sCoiP1ezm3A4fG8GygWHwMvXf7uwcnV1pUxPTxv335637TT4vHJSNE3TxClE61L5T/BtGizD/0NaXtkq5gOPxlXI+z1n+cwRlZelpgAAAABJRU5ErkJggg==)](https://ko-fi.com/zeronoss "https://ko-fi.com/zeronoss")  
  
---  
**Features**  
- **Pre-Workout Environment Setup**: Choose between **Home**, **Gym**, or **Calisthenics Park**.  
  - **Home Single-Kettlebell Mode**: Defaults to **1 Kettlebell + Bodyweight** (with optional toggles for Dumbbells, Resistance Bands, and Pull-Up Bar), lets you set your exact kettlebell weight (`kg`/`lbs`), filters out double-kettlebell/barbell/machine moves, and switches the advisor into **Fixed Single-KB Mode**.  
- **11 Target Muscle Groups (Including Forearms)**: Chest, Back, Shoulders, Biceps, Triceps, **Forearms**, Quads, Hamstrings, Glutes, Calves, and Abs/Core — plus one-tap split presets (`Push`, `Pull`, `Legs`, `Upper`, `Full Body`, `Arms + Forearms`).  
- **1,500+ Public-Domain Exercises**: Merges a **620+ built-in offline exercise pack** with \~873 exercises fetched and cached from [`yuhonas/free-exercise-db` (Unlicense / Public Domain).](https://github.com/yuhonas/free-exercise-db "https://github.com/yuhonas/free-exercise-db")  
- **2-Frame Public-Domain Animation Player**: Smoothly loops `START` ↔ `PEAK` demonstration frames with a live phase badge, progress bar, Play/Pause, speed control (`0.7x` / `1x` / `1.5x`), expandable form steps, and an SVG fallback.  
- **Tinder-Style Swipe Deck**: Drag left (**SKIP**) or right (**DO IT**), tap the circular action buttons, or use keyboard shortcuts (`←`, `→`, `Z` to undo).  
- **Set Logger & 8–12 Hypertrophy Advisor**:  
  - `> 12 reps` → Recommends increasing load (`+2.5 kg` / `+5 lbs`) or adding tempo/pause intensity in Fixed Single-KB / Bodyweight mode.  
  - `8–12 reps` → Keeps you in the hypertrophy sweet spot and encourages pushing reps.  
  - `< 8 reps` → Recommends dropping load (`-2.5 kg` / `-5 lbs`) or taking a longer rest.  
- **Built-In Rest Timer & Local History**: Quick `60s` / `90s` / `120s` presets, `+15s` extend button, toggleable Web Audio chime, post-workout summary, and automatic `localStorage` workout history.  
  
---  
**Project Structure**  
```  
swipefit/  
 ├── index.html   # App markup, SEO/Open Graph meta tags, inline SVG favicon  
 ├── styles.css   # Mobile-first responsive dark UI (320px–430px safe)  
 ├── app.js       # Exercise library, swipe physics, animation player, 8–12 advisor  
 └── README.md    # Project documentation & deployment guide  
   
```  
  
---  
**Running Locally**  
No build tools, Node.js, or package installs are required:  
1. Download or clone the folder containing `index.html`, `styles.css`, and `app.js`.  
2. Open `index.html` directly in your browser — or run a local static server:  
3.   
```  
python3 -m http.server 8000  
   
```  
4.   
 Then visit `http://localhost:8000`.  
  
---  
**Credits & Support**  
- Exercise dataset & demonstration images powered by [`yuhonas/free-exercise-db` (Unlicense / Public Domain).](https://github.com/yuhonas/free-exercise-db "https://github.com/yuhonas/free-exercise-db")  
- If you find SwipeFit useful, you can support the project here: [**ko-fi.com/zeronoss**](https://ko-fi.com/zeronoss "https://ko-fi.com/zeronoss")  
