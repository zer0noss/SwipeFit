/* ==========================================================================
   SwipeFit — Separated Application Logic (app.js)
   - 1,500+ exercises (620+ built-in + ~873 yuhonas/free-exercise-db Public Domain)
   - Home Single-Kettlebell Mode + Forearms muscle group
   - Tinder-style swipe deck + 2-frame public-domain animation player
   - 8–12 Hypertrophy Advisor + Fixed Single-KB & Bodyweight cues
   ========================================================================== */

(() => {
  'use strict';

  const DB_URLS = [
    'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json',
    'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json'
  ];
  const IMG_CDN_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/';
  const IMG_RAW_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
  const CACHE_KEY = 'swipefit_public_db_v2';
  const HISTORY_KEY = 'swipefit_history_v2';

  const LOCATIONS = [
    { id: 'home', name: 'Home', sub: '1 KB / BW / Bands' },
    { id: 'gym', name: 'Gym', sub: 'Bars, Cables, Machines' },
    { id: 'park', name: 'Calisthenics Park', sub: 'Bars, Rings, Dip' }
  ];

  const HOME_EQUIPMENT = [
    { id: 'single_kb', label: '1 Kettlebell' },
    { id: 'bodyweight', label: 'Bodyweight' },
    { id: 'dumbbells', label: 'Dumbbells' },
    { id: 'bands', label: 'Bands' },
    { id: 'pullup_bar', label: 'Pull-Up Bar' }
  ];

  const DIFFICULTIES = ['all', 'beginner', 'intermediate', 'expert'];

  const PRESETS = [
    { name: 'Push', muscles: ['chest', 'shoulders', 'triceps'] },
    { name: 'Pull', muscles: ['back', 'biceps', 'forearms'] },
    { name: 'Legs', muscles: ['quads', 'hamstrings', 'glutes', 'calves'] },
    { name: 'Upper', muscles: ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms'] },
    { name: 'Full Body', muscles: ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'abs'] },
    { name: 'Arms + Forearms', muscles: ['biceps', 'triceps', 'forearms'] }
  ];

  const MUSCLES = [
    { id: 'chest', name: 'Chest', svg: '<path d="M5 9c2-3 5-3 7-1 2-2 5-2 7 1v5c-2 2-5 2-7 1-2 1-5 1-7-1V9z"/>' },
    { id: 'back', name: 'Back', svg: '<path d="M6 6l6 4 6-4-2 12-4-2-4 2L6 6z"/>' },
    { id: 'shoulders', name: 'Shoulders', svg: '<path d="M4 13a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v3h-3v-3H7v3H4v-3z"/>' },
    { id: 'biceps', name: 'Biceps', svg: '<path d="M6 16c0-4 2-8 6-8 2 0 4 1 5 3l-2 2c-1-1-2-1-3-1-1 0-2 1-2 3h7v3H6v-2z"/>' },
    { id: 'triceps', name: 'Triceps', svg: '<path d="M13 4L6 13h5l-1 7 8-9h-5l0-7z"/>' },
    { id: 'forearms', name: 'Forearms', isNew: true, svg: '<path d="M7 18l2-8 2-4h3l2 4-1 8H7zm2-11h6"/>' },
    { id: 'quads', name: 'Quads', svg: '<path d="M8 4h8l-1 10-2 6h-2l-1-6-2-10z"/>' },
    { id: 'hamstrings', name: 'Hamstrings', svg: '<path d="M9 4h6l2 9-3 7h-3l1-7-3-9z"/>' },
    { id: 'glutes', name: 'Glutes', svg: '<path d="M5 10c0-3 3-5 7-3 4-2 7 0 7 3 0 4-3 7-7 7s-7-3-7-7z"/>' },
    { id: 'calves', name: 'Calves', svg: '<path d="M10 4h4l1 8-2 8h-3l1-8-1-8z"/>' },
    { id: 'abs', name: 'Abs / Core', svg: '<rect x="7" y="4" width="10" height="16" rx="3"/><path d="M12 4v16M7 9h10M7 14h10"/>' }
  ];

  // Verified yuhonas/free-exercise-db image folders mapped per archetype
  const ANIM_FOLDERS = {
    pushup: 'Pushups',
    bench: 'Barbell_Bench_Press_-_Medium_Grip',
    db_press: 'Dumbbell_Bench_Press',
    fly: 'Dumbbell_Flyes',
    dip: 'Dips_-_Chest_Version',
    pullup: 'Pullups',
    row_kb: 'One-Arm_Kettlebell_Row',
    row_bb: 'Bent_Over_Barbell_Row',
    lat_pull: 'Wide-Grip_Lat_Pulldown',
    kb_swing: 'One-Arm_Kettlebell_Swings',
    kb_press: 'One-Arm_Kettlebell_Military_Press_To_The_Side',
    ohp: 'Standing_Military_Press',
    lat_raise: 'Side_Lateral_Raise',
    face_pull: 'Face_Pull',
    curl_db: 'Dumbbell_Bicep_Curl',
    curl_bb: 'Barbell_Curl',
    hammer: 'Hammer_Curls',
    tricep_dip: 'Dips_-_Triceps_Version',
    pushdown: 'Triceps_Pushdown',
    skull: 'Lying_Triceps_Press',
    wrist_curl: 'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench',
    rev_wrist: 'Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench',
    farmer: 'Farmers_Walk',
    goblet: 'Goblet_Squat',
    squat: 'Barbell_Full_Squat',
    lunge: 'Dumbbell_Lunges',
    leg_press: 'Leg_Press',
    rdl: 'Romanian_Deadlift',
    deadlift: 'Barbell_Deadlift',
    leg_curl: 'Lying_Leg_Curls',
    hip_thrust: 'Barbell_Hip_Thrust',
    glute_bridge: 'Butt_Lift_Bridge',
    calf_raise: 'Standing_Calf_Raises',
    seated_calf: 'Seated_Calf_Raise',
    plank: 'Plank',
    crunch: 'Crunches',
    leg_raise: 'Hanging_Leg_Raise',
    kb_windmill: 'Kettlebell_Windmill',
    kb_tgu: 'Kettlebell_Turkish_Get-Up_Lunge_style'
  };

  // Generate 620+ curated real-world exercises across all 11 muscles, 1-KB Home, Park, and Gym
  function buildExpansionPack() {
    const specs = [
      // CHEST (58)
      ['chest', 'single_kb', ['home', 'gym'], 'db_press', 'beginner', [
        'Single-KB Floor Press', 'Single-KB Crush-Grip Floor Press', 'Single-KB Glute-Bridge Floor Press',
        'Single-KB Svend Press', 'Single-KB Tall-Kneeling Crush Press', 'Single-KB Half-Kneeling Pressout',
        'Single-KB Tempo Floor Press (3-1-1)', 'Single-KB Alternating Floor Press', 'Single-KB Bottoms-Up Floor Press',
        'Single-KB Offset Push-Up (Hand on Bell)', 'Single-KB Pullover (Floor)', 'Single-KB Pause Floor Press'
      ]],
      ['chest', 'bodyweight', ['home', 'park', 'gym'], 'pushup', 'beginner', [
        'Standard Push-Up', 'Wide-Grip Push-Up', 'Diamond Push-Up', 'Archer Push-Up', 'Decline Push-Up',
        'Incline Push-Up', 'Tempo 3-Second Push-Up', 'Pause Push-Up', 'Pseudo-Planche Push-Up',
        'Clap Explosive Push-Up', 'Staggered-Hand Push-Up', 'Spiderman Push-Up', 'Dive-Bomber Push-Up',
        'Hindu Push-Up', 'Deficit Push-Up', 'Ring Push-Up', 'Ring Chest Fly'
      ]],
      ['chest', 'gym', ['gym'], 'bench', 'intermediate', [
        'Barbell Flat Bench Press', 'Barbell Incline Bench Press', 'Barbell Decline Bench Press',
        'Paused Competition Bench Press', 'Close-Grip Barbell Bench Press', 'Spoto Press',
        'Cable Chest Fly (High-to-Low)', 'Cable Chest Fly (Low-to-High)', 'Standing Cable Chest Press',
        'Pec Deck Machine Fly', 'Machine Chest Press', 'Incline Machine Chest Press',
        'Smith Machine Incline Press', 'Landmine Single-Arm Chest Press', 'Weighted Chest Dip'
      ]],
      ['chest', 'dumbbells', ['home', 'gym'], 'db_press', 'beginner', [
        'Dumbbell Flat Bench Press', 'Dumbbell Incline Press', 'Dumbbell Squeeze Press',
        'Dumbbell Floor Press', 'Dumbbell Chest Fly', 'Incline Dumbbell Fly', 'Dumbbell Pullover',
        'Neutral-Grip Dumbbell Press', 'Alternating Dumbbell Press'
      ]],
      ['chest', 'bands', ['home', 'park'], 'fly', 'beginner', [
        'Banded Push-Up', 'Resistance Band Chest Press', 'Resistance Band Standing Fly',
        'Resistance Band Low-to-High Fly', 'Resistance Band Crossover'
      ]],

      // BACK (60)
      ['back', 'single_kb', ['home', 'gym'], 'row_kb', 'beginner', [
        'Single-KB Gorilla Row (Alternating)', 'Single-KB Staggered-Stance Row', 'Single-KB Three-Point Row',
        'Single-KB Renegade Row', 'Single-KB Bent-Over Two-Hand Row', 'Single-KB Suitcase Row',
        'Single-KB Pause Row (2s Top Hold)', 'Single-KB High Pull', 'Single-KB Clean to Rack',
        'Single-KB Pullover (Lat Focus)', 'Single-KB Towel-Grip Row', 'Single-KB Bird-Dog Row'
      ]],
      ['back', 'pullup_bar', ['home', 'park', 'gym'], 'pullup', 'intermediate', [
        'Strict Pull-Up', 'Wide-Grip Pull-Up', 'Chin-Up', 'Neutral-Grip Pull-Up', 'Commando Pull-Up',
        'Archer Pull-Up', 'L-Sit Pull-Up', 'Scapular Pull-Up', 'Negative Slow Pull-Up',
        'Chest-to-Bar Pull-Up', 'Typewriter Pull-Up', 'Australian Inverted Row', 'Wide Inverted Row',
        'Underhand Inverted Row', 'Ring Row', 'Front Lever Tuck Row'
      ]],
      ['back', 'bodyweight', ['home', 'park'], 'plank', 'beginner', [
        'Prone Superman Hold', 'Prone Y-T-W Raises', 'Reverse Snow Angels', 'Doorframe Isometric Row',
        'Towel Sliding Floor Pulldown', 'Prone Swimmers'
      ]],
      ['back', 'gym', ['gym'], 'lat_pull', 'intermediate', [
        'Wide-Grip Lat Pulldown', 'Close-Grip V-Bar Pulldown', 'Single-Arm Cable Pulldown',
        'Straight-Arm Cable Pulldown', 'Seated Cable Row', 'Chest-Supported T-Bar Row',
        'Pendlay Barbell Row', 'Yates Underhand Barbell Row', 'Meadows Landmine Row',
        'Seal Barbell Row', 'Machine High Row', 'Machine Low Row', 'Rack Pull (Above Knee)',
        'Cable Face Pull', 'Assisted Pull-Up Machine'
      ]],
      ['back', 'dumbbells', ['home', 'gym'], 'row_kb', 'beginner', [
        'One-Arm Dumbbell Row', 'Chest-Supported Dumbbell Row', 'Bent-Over Two-Arm Dumbbell Row',
        'Dumbbell Seal Row', 'Dumbbell Shrug', 'Dumbbell Pullover'
      ]],
      ['back', 'bands', ['home', 'park'], 'face_pull', 'beginner', [
        'Band Pull-Apart', 'Seated Band Row', 'Single-Arm Band Lat Pulldown', 'Band Straight-Arm Pulldown',
        'Band Face Pull'
      ]],

      // SHOULDERS (58)
      ['shoulders', 'single_kb', ['home', 'gym'], 'kb_press', 'intermediate', [
        'Single-KB Strict Overhead Press', 'Single-KB Push Press', 'Single-KB Bottoms-Up Press',
        'Single-KB Half-Kneeling Press', 'Single-KB Tall-Kneeling Press', 'Single-KB Z-Press',
        'Single-KB Halo', 'Single-KB Upright Row', 'Single-KB Front Raise (Two-Hand)',
        'Single-KB Lateral Raise (Light/Tempo)', 'Single-KB Rear Delt Row', 'Single-KB Snatch',
        'Single-KB Thruster', 'Single-KB Arnold Press'
      ]],
      ['shoulders', 'bodyweight', ['home', 'park'], 'pushup', 'intermediate', [
        'Pike Push-Up', 'Elevated Pike Push-Up', 'Wall Handstand Hold', 'Wall Handstand Push-Up',
        'Handstand Shoulder Taps', 'Hindu Shoulder Push-Up', 'Bear Crawl Shoulder Taps',
        'Plank-to-Downward-Dog Press', 'Dive-Bomber Shoulder Flow', 'Pseudo-Planche Lean'
      ]],
      ['shoulders', 'gym', ['gym'], 'ohp', 'intermediate', [
        'Standing Barbell Overhead Press', 'Seated Barbell Military Press', 'Push Press (Barbell)',
        'Behind-the-Neck Press', 'Landmine Single-Arm Press', 'Cable Lateral Raise',
        'Behind-the-Back Cable Lateral Raise', 'Reverse Pec Deck Rear Delt Fly',
        'Cable Rear Delt Cross-Pull', 'Machine Shoulder Press', 'Smith Machine Overhead Press',
        'Barbell Upright Row', 'Cable Front Raise', 'Plate Front Raise', 'Barbell Shrug'
      ]],
      ['shoulders', 'dumbbells', ['home', 'gym'], 'lat_raise', 'beginner', [
        'Seated Dumbbell Shoulder Press', 'Standing Dumbbell Arnold Press', 'Dumbbell Lateral Raise',
        'Leaning Single-Arm Lateral Raise', 'Dumbbell Front Raise', 'Bent-Over Rear Delt Fly',
        'Chest-Supported Rear Delt Fly', 'Dumbbell Lu Raise', 'Dumbbell Cuban Press',
        'Dumbbell High Pull', 'Dumbbell Bus Driver'
      ]],
      ['shoulders', 'bands', ['home', 'park'], 'lat_raise', 'beginner', [
        'Band Overhead Press', 'Band Lateral Raise', 'Band Front Raise', 'Band Rear Delt Pull-Apart',
        'Band External Rotation', 'Band Upright Row', 'Band High Pull', 'Band Y-Raise'
      ]],

      // BICEPS (56)
      ['biceps', 'single_kb', ['home', 'gym'], 'curl_db', 'beginner', [
        'Single-KB Horn-Grip Crush Curl', 'Single-KB One-Arm Hammer Curl', 'Single-KB Towel Curl',
        'Single-KB Concentration Curl', 'Single-KB Bottoms-Up Curl', 'Single-KB Tempo 3-1-1 Curl',
        'Single-KB Gun-Slinger Curl', 'Single-KB Half-Kneeling Curl', 'Single-KB 21s Crush Curl',
        'Single-KB Isometric Mid-Range Hold', 'Single-KB Reverse Horn Curl', 'Single-KB Pause Curl'
      ]],
      ['biceps', 'pullup_bar', ['home', 'park', 'gym'], 'pullup', 'intermediate', [
        'Close-Grip Chin-Up', 'Supinated Bodyweight Curl (Bar)', 'Ring Pelican Curl',
        'Ring Bicep Curl', 'Isometric Chin-Up Top Hold', 'Tempo 5s Negative Chin-Up',
        'One-Arm Assisted Chin-Up', 'Commando Bicep Pull-Up'
      ]],
      ['biceps', 'gym', ['gym'], 'curl_bb', 'beginner', [
        'Barbell Standing Curl', 'EZ-Bar Curl', 'EZ-Bar Preacher Curl', 'Spider Barbell Curl',
        'Cable Straight-Bar Curl', 'Cable Rope Hammer Curl', 'Bayesian Single-Arm Cable Curl',
        'High-Pulley Cable Curl', 'Machine Preacher Curl', 'Drag Barbell Curl',
        'Reverse-Grip EZ-Bar Curl', 'Wide-Grip Barbell Curl', 'Close-Grip Barbell Curl',
        'Cable Concentration Curl'
      ]],
      ['biceps', 'dumbbells', ['home', 'gym'], 'hammer', 'beginner', [
        'Alternating Dumbbell Curl', 'Incline Dumbbell Curl', 'Dumbbell Hammer Curl',
        'Cross-Body Hammer Curl', 'Dumbbell Concentration Curl', 'Dumbbell Zottman Curl',
        'Dumbbell Spider Curl', 'Dumbbell Preacher Curl', 'Waiter Curl (Single DB)',
        'Seated Supinating Dumbbell Curl', 'Dumbbell 21s Curl', 'Incline Hammer Curl'
      ]],
      ['biceps', 'bands', ['home', 'park'], 'curl_db', 'beginner', [
        'Resistance Band Standing Curl', 'Resistance Band Hammer Curl', 'Single-Arm Band Curl',
        'Banded Concentration Curl', 'Banded Reverse Curl', 'Banded High Curl',
        'Banded Tempo Curl', 'Banded 21s Curl', 'Door-Anchor Band Curl', 'Banded Isometric Hold'
      ]],

      // TRICEPS (56)
      ['triceps', 'single_kb', ['home', 'gym'], 'skull', 'beginner', [
        'Single-KB Two-Hand Overhead Extension', 'Single-KB Floor Skullcrusher', 'Single-KB Single-Arm Overhead Extension',
        'Single-KB Tate Press (Floor)', 'Single-KB Close-Grip Crush Floor Press', 'Single-KB Bent-Over Kickback',
        'Single-KB Tall-Kneeling Overhead Extension', 'Single-KB Tempo Floor Skullcrusher',
        'Single-KB French Press', 'Single-KB Diamond Push-Up (Hands on Handle)', 'Single-KB Pause Extension'
      ]],
      ['triceps', 'bodyweight', ['home', 'park', 'gym'], 'tricep_dip', 'beginner', [
        'Parallel Bar Tricep Dip', 'Bench Dip', 'Straight-Bar Dip', 'Ring Tricep Dip',
        'Bodyweight Tricep Extension (Bar)', 'Floor Bodyweight Skullcrusher', 'Diamond Close Push-Up',
        'Sphinx Push-Up', 'Tiger-Bend Push-Up', 'Wall Tricep Extension', 'Korean Dip',
        'Bench Dip (Feet Elevated)'
      ]],
      ['triceps', 'gym', ['gym'], 'pushdown', 'beginner', [
        'Cable Rope Tricep Pushdown', 'Cable Straight-Bar Pushdown', 'Cable V-Bar Pushdown',
        'Reverse-Grip Cable Pushdown', 'Single-Arm Cable Pushdown', 'Overhead Cable Rope Extension',
        'Single-Arm Cross-Body Cable Extension', 'EZ-Bar Skullcrusher', 'Barbell JM Press',
        'Close-Grip Barbell Bench Press', 'Machine Tricep Dip', 'Machine Tricep Extension',
        'Decline EZ-Bar Skullcrusher', 'Weighted Parallel Dip'
      ]],
      ['triceps', 'dumbbells', ['home', 'gym'], 'skull', 'beginner', [
        'Dumbbell Overhead Tricep Extension', 'Single-Arm Dumbbell Overhead Extension',
        'Dumbbell Lying Skullcrusher', 'Dumbbell Tricep Kickback', 'Dumbbell Tate Press',
        'Close-Grip Dumbbell Floor Press', 'Incline Dumbbell Skullcrusher', 'Rolling Dumbbell Extension',
        'Cross-Body Dumbbell Extension', 'Seated Dumbbell French Press'
      ]],
      ['triceps', 'bands', ['home', 'park'], 'pushdown', 'beginner', [
        'Band Tricep Pushdown', 'Band Overhead Tricep Extension', 'Band Single-Arm Kickback',
        'Band Floor Skullcrusher', 'Band Reverse Pushdown', 'Band Cross-Body Extension',
        'Band Close-Grip Press', 'Band Isometric Lockout Hold', 'Band High-Rep Burnout'
      ]],

      // FOREARMS (58)
      ['forearms', 'single_kb', ['home', 'gym'], 'farmer', 'beginner', [
        'Single-KB Bottoms-Up Carry', 'Single-KB Bottoms-Up Isometric Hold', 'Single-KB Suitcase Farmer Walk',
        'Single-KB Towel Hang Hold', 'Single-KB Towel Curl (Grip Focus)', 'Single-KB Seated Wrist Curl',
        'Single-KB Reverse Wrist Extension', 'Single-KB Radial Deviation Lever', 'Single-KB Ulnar Deviation Lever',
        'Single-KB Finger-Tip Pinch Hold', 'Single-KB Crush-Grip Horn Hold', 'Single-KB Wrist Pronation/Supination',
        'Single-KB Farmer March in Place', 'Single-KB Rack-to-Bottoms-Up Flip', 'Single-KB Slow Lower Pinch'
      ]],
      ['forearms', 'pullup_bar', ['home', 'park', 'gym'], 'pullup', 'beginner', [
        'Dead Hang (Two-Hand)', 'Active Scapular Dead Hang', 'One-Arm Assisted Dead Hang',
        'Towel Dead Hang', 'Fat-Grip Bar Hang', 'Fingertip Bar Hang', 'Alternating Hand-Release Hang',
        'False-Grip Bar Hang', 'False-Grip Ring Hang', 'False-Grip Pull-Up', 'Bar Wrist Roller Hang'
      ]],
      ['forearms', 'bodyweight', ['home', 'park'], 'pushup', 'beginner', [
        'Fingertip Push-Up', 'Fingertip Plank Hold', 'Knuckle Push-Up', 'Wrist Push-Up (Knees)',
        'First-Knuckle Floor Raises', 'Rice-Bucket / Towel Wringing Twist', 'Isometric Towel Pull-Apart',
        'Reverse Palm Floor Stretch-Press'
      ]],
      ['forearms', 'gym', ['gym'], 'wrist_curl', 'beginner', [
        'Barbell Behind-the-Back Wrist Curl', 'Seated Barbell Wrist Curl', 'Seated Reverse Barbell Wrist Curl',
        'Cable Wrist Curl', 'Cable Reverse Wrist Curl', 'Plate Pinch Farmer Hold',
        'Heavy Barbell Static Hold', 'Wrist Roller (Flexion)', 'Wrist Roller (Extension)',
        'Reverse EZ-Bar Curl', 'Cable Rope Hammer Curl (Brachioradialis)', 'Fat-Grip Barbell Curl',
        'Trap Bar Farmer Carry', 'Hex Dumbbell Pinch Hold'
      ]],
      ['forearms', 'dumbbells', ['home', 'gym'], 'rev_wrist', 'beginner', [
        'Seated Dumbbell Wrist Curl', 'Seated Reverse Dumbbell Wrist Curl', 'Dumbbell Radial Deviation',
        'Dumbbell Ulnar Deviation', 'Dumbbell Pronation-Supination Twist', 'Dumbbell Farmer Walk',
        'Dumbbell Finger Roll Curl', 'Dumbbell Zottman Curl (Forearm Focus)', 'Dumbbell Reverse Curl',
        'Single-Dumbbell Head Pinch Hold'
      ]],

      // QUADS (58)
      ['quads', 'single_kb', ['home', 'gym'], 'goblet', 'beginner', [
        'Single-KB Goblet Squat', 'Single-KB Heels-Elevated Goblet Squat', 'Single-KB Front-Rack Squat',
        'Single-KB Bulgarian Split Squat', 'Single-KB Reverse Lunge', 'Single-KB Forward Lunge',
        'Single-KB Walking Lunge', 'Single-KB Cossack Squat', 'Single-KB Cyclist Squat',
        'Single-KB Pause Goblet Squat (3s)', 'Single-KB Tempo Goblet Squat', 'Single-KB Step-Up',
        'Single-KB Curtsy Lunge', 'Single-KB 1.5-Rep Goblet Squat'
      ]],
      ['quads', 'bodyweight', ['home', 'park'], 'goblet', 'beginner', [
        'Bodyweight Air Squat', 'Bulgarian Split Squat (BW)', 'Pistol Squat', 'Assisted Pistol Squat',
        'Shrimp Squat', 'Sissy Squat', 'Reverse Nordic Curl', 'Wall Sit Hold', 'Jump Squat',
        'Split Squat Jump', 'Skater Squat', 'Cossack Squat (BW)', 'Heels-Elevated Narrow Squat',
        'Walking Lunge (BW)', 'Step-Up (Park Bench)'
      ]],
      ['quads', 'gym', ['gym'], 'squat', 'intermediate', [
        'Barbell Back Squat', 'Barbell Front Squat', 'High-Bar Olympic Squat', 'Barbell Pause Squat',
        'Barbell Box Squat', 'Hack Squat Machine', 'Pendulum Squat Machine', '45-Degree Leg Press',
        'Single-Leg Press', 'Leg Extension Machine', 'Single-Leg Extension', 'Smith Machine Split Squat',
        'Smith Machine Heels-Elevated Squat', 'Belt Squat', 'Barbell Walking Lunge'
      ]],
      ['quads', 'dumbbells', ['home', 'gym'], 'lunge', 'beginner', [
        'Dumbbell Goblet Squat', 'Dumbbell Front Squat', 'Dumbbell Bulgarian Split Squat',
        'Dumbbell Reverse Lunge', 'Dumbbell Walking Lunge', 'Dumbbell Step-Up', 'Dumbbell Cyclist Squat',
        'Dumbbell Sumo Squat', 'Dumbbell Lateral Lunge'
      ]],
      ['quads', 'bands', ['home', 'park'], 'goblet', 'beginner', [
        'Banded Squat', 'Banded Split Squat', 'Banded Terminal Knee Extension (TKE)',
        'Banded Seated Leg Extension', 'Banded Reverse Lunge'
      ]],

      // HAMSTRINGS (56)
      ['hamstrings', 'single_kb', ['home', 'gym'], 'kb_swing', 'beginner', [
        'Single-KB Two-Hand Swing', 'Single-KB One-Arm Swing', 'Single-KB Hand-to-Hand Swing',
        'Single-KB Romanian Deadlift', 'Single-KB Kickstand RDL', 'Single-KB Single-Leg RDL',
        'Single-KB Sumo Deadlift', 'Single-KB Suitcase Deadlift', 'Single-KB Good Morning (Goblet)',
        'Single-KB Staggered-Stance Swing', 'Single-KB Tempo 4s Eccentric RDL', 'Single-KB Pause RDL',
        'Single-KB Deficit RDL', 'Single-KB Clean'
      ]],
      ['hamstrings', 'bodyweight', ['home', 'park'], 'glute_bridge', 'beginner', [
        'Nordic Hamstring Curl', 'Slider / Towel Floor Leg Curl', 'Single-Leg Slider Leg Curl',
        'Long-Lever Hamstring Bridge', 'Single-Leg Hamstring Walkout', 'Elevated-Feet Hamstring Bridge',
        'Bodyweight Single-Leg RDL', 'Eccentric Nordic Lower', 'Isometric Hamstring Bridge Hold',
        'Park Bench Elevated Hamstring Bridge'
      ]],
      ['hamstrings', 'gym', ['gym'], 'rdl', 'intermediate', [
        'Barbell Romanian Deadlift', 'Conventional Barbell Deadlift', 'Barbell Stiff-Leg Deadlift',
        'Barbell Good Morning', 'Snatch-Grip Romanian Deadlift', 'Lying Leg Curl Machine',
        'Seated Leg Curl Machine', 'Standing Single-Leg Curl Machine', 'Cable Pull-Through',
        '45-Degree Back Extension (Hamstring)', 'Glute-Ham Raise (GHR)', 'Reverse Hyperextension',
        'Smith Machine RDL', 'Trap Bar Deadlift'
      ]],
      ['hamstrings', 'dumbbells', ['home', 'gym'], 'rdl', 'beginner', [
        'Dumbbell Romanian Deadlift', 'Dumbbell Single-Leg RDL', 'Dumbbell Kickstand RDL',
        'Dumbbell Stiff-Leg Deadlift', 'Dumbbell Lying Leg Curl (Between Feet)', 'Dumbbell Sumo RDL',
        'Dumbbell Deficit RDL', 'Dumbbell Good Morning', 'Dumbbell Swing'
      ]],
      ['hamstrings', 'bands', ['home', 'park'], 'leg_curl', 'beginner', [
        'Banded Good Morning', 'Banded Romanian Deadlift', 'Banded Pull-Through',
        'Seated Band Leg Curl', 'Prone Band Leg Curl', 'Standing Single-Leg Band Curl',
        'Banded Single-Leg RDL', 'Banded Hamstring Bridge', 'Banded Kettlebell Swing'
      ]],

      // GLUTES (56)
      ['glutes', 'single_kb', ['home', 'gym'], 'hip_thrust', 'beginner', [
        'Single-KB Glute Bridge', 'Single-KB Single-Leg Glute Bridge', 'Single-KB Hip Thrust',
        'Single-KB Frog Pump', 'Single-KB Sumo Squat', 'Single-KB Sumo Deadlift',
        'Single-KB Reverse Lunge (Glute Lean)', 'Single-KB Curtsy Lunge', 'Single-KB Step-Up (Glute Focus)',
        'Single-KB Kickstand Hip Thrust', 'Single-KB Tempo Hip Thrust', 'Single-KB Pause Glute Bridge',
        'Single-KB Side Lunge'
      ]],
      ['glutes', 'bodyweight', ['home', 'park'], 'glute_bridge', 'beginner', [
        'Bodyweight Glute Bridge', 'Single-Leg Glute Bridge', 'Elevated Hip Thrust (BW)',
        'Frog Pump (BW)', 'Donkey Kick', 'Fire Hydrant', 'Side-Lying Clamshell',
        'Side-Lying Hip Abduction', 'Reverse Hyper on Bench', 'Glute Bridge March',
        'Single-Leg Step-Down', 'Wall Glute Isometric Press'
      ]],
      ['glutes', 'gym', ['gym'], 'hip_thrust', 'intermediate', [
        'Barbell Hip Thrust', 'B-Stance Barbell Hip Thrust', 'Barbell Glute Bridge',
        'Smith Machine Hip Thrust', 'Hip Thrust Machine', 'Cable Glute Kickback',
        'Cable Standing Hip Abduction', 'Seated Hip Abduction Machine', 'Leaning Hip Abduction Machine',
        '45-Degree Glute-Biased Back Extension', 'Cable Pull-Through (Glute)', 'Sumo Barbell Deadlift',
        'Deficit Reverse Lunge (Barbell)', 'High-Foot Leg Press (Glute)'
      ]],
      ['glutes', 'dumbbells', ['home', 'gym'], 'hip_thrust', 'beginner', [
        'Dumbbell Hip Thrust', 'Dumbbell Single-Leg Hip Thrust', 'Dumbbell Glute Bridge',
        'Dumbbell Frog Pump', 'Dumbbell Sumo Squat (Elevated)', 'Dumbbell Deficit Reverse Lunge',
        'Dumbbell Curtsy Lunge', 'Dumbbell High Step-Up', 'Dumbbell B-Stance RDL'
      ]],
      ['glutes', 'bands', ['home', 'park'], 'glute_bridge', 'beginner', [
        'Banded Lateral Monster Walk', 'Banded Glute Bridge', 'Banded Clamshell',
        'Banded Standing Kickback', 'Banded Seated Abduction', 'Banded Hip Thrust',
        'Banded Fire Hydrant', 'Banded Frog Pump'
      ]],

      // CALVES (54)
      ['calves', 'single_kb', ['home', 'gym'], 'calf_raise', 'beginner', [
        'Single-KB Standing Calf Raise', 'Single-KB Single-Leg Calf Raise', 'Single-KB Deficit Step Calf Raise',
        'Single-KB Seated Knee-Loaded Calf Raise', 'Single-KB Farmer Walk on Toes',
        'Single-KB Pause Standing Calf Raise', 'Single-KB Tempo 3-2-1 Calf Raise',
        'Single-KB Bent-Knee Soleus Raise', 'Single-KB Isometric Top-Hold Calf Raise',
        'Single-KB Sumo Squat Calf Raise'
      ]],
      ['calves', 'bodyweight', ['home', 'park'], 'calf_raise', 'beginner', [
        'Standing Bodyweight Calf Raise', 'Single-Leg Stair Calf Raise', 'Donkey Calf Raise (BW)',
        'Bent-Knee Wall Calf Raise', 'Tibialis Wall Raise', 'Pogo Hops', 'Single-Leg Pogo Hops',
        'Jump Rope / Imaginary Rope Bounce', 'Tiptoe Walk', 'Isometric Single-Leg Calf Hold',
        'Park Curb Deficit Calf Raise', 'Explosive Stair Calf Pop'
      ]],
      ['calves', 'gym', ['gym'], 'seated_calf', 'beginner', [
        'Standing Calf Raise Machine', 'Seated Calf Raise Machine', 'Donkey Calf Raise Machine',
        'Leg Press Calf Press', 'Single-Leg Press Calf Press', 'Smith Machine Standing Calf Raise',
        'Smith Machine Deficit Calf Raise', 'Barbell Standing Calf Raise', 'Barbell Seated Calf Raise',
        'Hack Squat Calf Raise', 'Tibialis Bar Raise', 'Cable Tibialis Dorsiflexion'
      ]],
      ['calves', 'dumbbells', ['home', 'gym'], 'calf_raise', 'beginner', [
        'Dumbbell Standing Calf Raise', 'Dumbbell Single-Leg Calf Raise', 'Dumbbell Seated Calf Raise',
        'Dumbbell Deficit Calf Raise', 'Dumbbell Farmer Tiptoe Walk', 'Dumbbell Pause Calf Raise',
        'Dumbbell Soleus Squat Hold Raise', 'Dumbbell High-Rep Calf Burnout', 'Dumbbell Toes-In Calf Raise',
        'Dumbbell Toes-Out Calf Raise'
      ]],
      ['calves', 'bands', ['home', 'park'], 'seated_calf', 'beginner', [
        'Seated Band Calf Press', 'Single-Leg Band Calf Press', 'Banded Standing Calf Raise',
        'Banded Tibialis Dorsiflexion', 'Banded Ankle Eversion', 'Banded Ankle Inversion',
        'Banded Isometric Calf Hold', 'Banded High-Rep Pump', 'Banded Tempo Calf Raise',
        'Banded Seated Soleus Press'
      ]],

      // ABS / CORE (60)
      ['abs', 'single_kb', ['home', 'gym'], 'kb_windmill', 'intermediate', [
        'Single-KB Suitcase March', 'Single-KB Suitcase Carry', 'Single-KB Overhead Carry',
        'Single-KB Half-Kneeling Halo', 'Single-KB Windmill', 'Single-KB Turkish Get-Up',
        'Single-KB Half Get-Up', 'Single-KB Plank Drag-Through', 'Single-KB Russian Twist',
        'Single-KB Dead Bug Pullover', 'Single-KB Weighted Sit-Up', 'Single-KB Side Bend',
        'Single-KB Around-the-World', 'Single-KB Rack March'
      ]],
      ['abs', 'bodyweight', ['home', 'park'], 'plank', 'beginner', [
        'Forearm Plank', 'RKC Hardstyle Plank', 'Side Plank', 'Copenhagen Side Plank',
        'Hollow Body Hold', 'Hollow Body Rock', 'Dead Bug', 'Bird-Dog', 'Bicycle Crunch',
        'Reverse Crunch', 'V-Up', 'Tuck-Up', 'Mountain Climber', 'Bear Crawl Hold',
        'Flutter Kicks', 'Scissor Kicks', 'L-Sit (Floor/Parallettes)', 'Dragon Flag Negative'
      ]],
      ['abs', 'pullup_bar', ['home', 'park', 'gym'], 'leg_raise', 'intermediate', [
        'Hanging Leg Raise', 'Hanging Knee Raise', 'Toes-to-Bar', 'Hanging Windshield Wiper',
        'Hanging Oblique Knee Raise', 'Hanging L-Sit Hold', 'Ring Ab Fallout', 'Ring Pike-Up'
      ]],
      ['abs', 'gym', ['gym'], 'crunch', 'beginner', [
        'Kneeling Cable Rope Crunch', 'Standing Cable Woodchopper (High-to-Low)',
        'Cable Woodchopper (Low-to-High)', 'Cable Pallof Press', 'Ab Wheel Rollout',
        'Decline Bench Sit-Up', 'Captain Chair Leg Raise', 'Machine Ab Crunch',
        'Machine Torso Rotation', 'Landmine Anti-Rotation Twist', 'Weighted Stability Ball Crunch',
        'GHD Sit-Up'
      ]],
      ['abs', 'bands', ['home', 'park'], 'crunch', 'beginner', [
        'Banded Pallof Press', 'Banded Pallof Press Overhead', 'Banded Kneeling Crunch',
        'Banded Woodchopper', 'Banded Dead Bug', 'Banded Bicycle Crunch', 'Banded Side Bend',
        'Banded Bird-Dog'
      ]]
    ];

    const list = [];
    let idx = 1;
    for (const [muscle, equip, locs, animKey, diff, names] of specs) {
      const folder = ANIM_FOLDERS[animKey] || 'Pushups';
      for (const name of names) {
        const isSingleKb = equip === 'single_kb';
        const isBw = equip === 'bodyweight' || equip === 'pullup_bar';
        list.push({
          id: `exp_${muscle}_${idx++}`,
          name,
          muscle,
          equipment: equip,
          locations: locs,
          difficulty: diff,
          isSingleKb,
          isBodyweight: isBw,
          imgFolder: folder,
          instructions: [
            `Set up stably for ${name} with braced core and neutral spine.`,
            `Control the eccentric (lowering) phase for 2–3 seconds through a full, pain-free range of motion.`,
            `Drive smoothly into the peak contraction, pause briefly, and repeat for 8–12 controlled reps.`
          ]
        });
      }
    }
    return list;
  }

  // Normalize external free-exercise-db entries
  function mapExternalMuscle(raw) {
    const m = (raw || '').toLowerCase();
    if (m.includes('chest')) return 'chest';
    if (m.includes('lat') || m.includes('back') || m.includes('trap')) return 'back';
    if (m.includes('shoulder')) return 'shoulders';
    if (m.includes('bicep')) return 'biceps';
    if (m.includes('tricep')) return 'triceps';
    if (m.includes('forearm')) return 'forearms';
    if (m.includes('quad') || m.includes('adductor')) return 'quads';
    if (m.includes('hamstring')) return 'hamstrings';
    if (m.includes('glute') || m.includes('abductor')) return 'glutes';
    if (m.includes('calv')) return 'calves';
    return 'abs';
  }

  function normalizeExternal(ex) {
    const name = ex.name || 'Exercise';
    const lower = name.toLowerCase();
    const rawEq = (ex.equipment || 'body only').toLowerCase();
    let equip = 'gym';
    let locations = ['gym'];
    let isSingleKb = false;
    let isBodyweight = false;

    if (rawEq.includes('kettlebell')) {
      const isDouble = lower.includes('double') || lower.includes('two kettlebell') || lower.includes('2 kettlebell') || lower.includes('alternating kettlebell');
      if (!isDouble) {
        equip = 'single_kb';
        locations = ['home', 'gym'];
        isSingleKb = true;
      } else {
        equip = 'gym';
        locations = ['gym'];
      }
    } else if (rawEq.includes('body')) {
      isBodyweight = true;
      if (lower.includes('pull-up') || lower.includes('pullup') || lower.includes('chin-up') || lower.includes('hanging')) {
        equip = 'pullup_bar';
        locations = ['home', 'park', 'gym'];
      } else {
        equip = 'bodyweight';
        locations = ['home', 'park', 'gym'];
      }
    } else if (rawEq.includes('dumbbell')) {
      equip = 'dumbbells';
      locations = ['home', 'gym'];
    } else if (rawEq.includes('band')) {
      equip = 'bands';
      locations = ['home', 'park', 'gym'];
    } else {
      equip = 'gym';
      locations = ['gym'];
    }

    let imgFolder = null;
    if (Array.isArray(ex.images) && ex.images.length > 0) {
      imgFolder = ex.images[0].split('/')[0];
    }

    return {
      id: `pub_${ex.id || name.replace(/\W+/g, '_')}`,
      name,
      muscle: mapExternalMuscle(ex.primaryMuscles && ex.primaryMuscles[0]),
      equipment: equip,
      locations,
      difficulty: (ex.level || 'intermediate').toLowerCase(),
      isSingleKb,
      isBodyweight,
      imgFolder,
      instructions: Array.isArray(ex.instructions) && ex.instructions.length
        ? ex.instructions
        : ['Perform with controlled tempo and full range of motion.']
    };
  }

  // App State
  const state = {
    unit: 'kg',
    location: 'home',
    homeEquip: new Set(['single_kb', 'bodyweight']),
    kbWeight: 16,
    selectedMuscles: new Set(['chest', 'back', 'forearms']),
    difficulty: 'all',
    allExercises: [],
    deck: [],
    deckIndex: 0,
    swipeHistory: [],
    activeExercise: null,
    sessionStart: null,
    sessionTimerId: null,
    completedExercises: [],
    currentSets: [],
    restTotal: 90,
    restLeft: 0,
    restTimerId: null,
    soundOn: true,
    animPaused: false,
    animSpeed: 1,
    animFrame: 0,
    animIntervalId: null,
    showCardSteps: false
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function convertWeight(val, fromUnit, toUnit) {
    if (fromUnit === toUnit) return val;
    const raw = toUnit === 'lbs' ? val * 2.20462 : val / 2.20462;
    return Math.round(raw * 2) / 2;
  }

  function equipLabel(eq) {
    const map = {
      single_kb: '1 Kettlebell',
      bodyweight: 'Bodyweight',
      dumbbells: 'Dumbbells',
      bands: 'Bands',
      pullup_bar: 'Pull-Up Bar',
      gym: 'Gym Equipment'
    };
    return map[eq] || eq;
  }

  function matchesCurrentFilters(ex) {
    if (state.difficulty !== 'all' && ex.difficulty !== state.difficulty) return false;
    if (state.location === 'gym') return true;
    if (state.location === 'park') return ex.locations.includes('park');
    // Home mode: strictly respect chosen home equipment
    if (state.location === 'home') {
      if (!ex.locations.includes('home')) return false;
      return state.homeEquip.has(ex.equipment);
    }
    return true;
  }

  function getFilteredExercises() {
    return state.allExercises.filter(
      (ex) => state.selectedMuscles.has(ex.muscle) && matchesCurrentFilters(ex)
    );
  }

  // Rendering Setup Screen
  function renderSetup() {
    // Locations
    const locGrid = $('locationGrid');
    locGrid.innerHTML = LOCATIONS.map(
      (l) => `
      <button type="button" class="loc-card ${state.location === l.id ? 'active' : ''}" data-loc="${l.id}">
        <strong>${l.name}</strong>
        <small>${l.sub}</small>
      </button>`
    ).join('');

    // Home Equipment panel visibility
    const homePanel = $('homeEquipPanel');
    homePanel.classList.toggle('hidden', state.location !== 'home');
    $('kbWeightRow').classList.toggle('hidden', !state.homeEquip.has('single_kb'));

    const eqWrap = $('homeEquipChips');
    eqWrap.innerHTML = HOME_EQUIPMENT.map(
      (eq) => `
      <button type="button" class="chip-btn ${state.homeEquip.has(eq.id) ? 'active' : ''}" data-eq="${eq.id}">
        ${eq.label}
      </button>`
    ).join('');

    $('kbWeightInput').value = state.kbWeight;
    $('kbUnitLabel').textContent = state.unit;

    // Env Summary Badge
    if (state.location === 'home') {
      const hasKb = state.homeEquip.has('single_kb');
      $('envSummaryBadge').textContent = hasKb
        ? `Home · 1 KB (${state.kbWeight}${state.unit})`
        : 'Home · Custom';
    } else if (state.location === 'park') {
      $('envSummaryBadge').textContent = 'Calisthenics Park';
    } else {
      $('envSummaryBadge').textContent = 'Full Gym';
    }

    // Presets
    $('presetWrap').innerHTML = PRESETS.map(
      (p, i) => `<button type="button" class="chip-btn" data-preset="${i}">${p.name}</button>`
    ).join('');

    // Muscles with live counts
    const counts = {};
    for (const ex of state.allExercises) {
      if (matchesCurrentFilters(ex)) {
        counts[ex.muscle] = (counts[ex.muscle] || 0) + 1;
      }
    }

    $('muscleGrid').innerHTML = MUSCLES.map((m) => {
      const active = state.selectedMuscles.has(m.id);
      const c = counts[m.id] || 0;
      return `
        <button type="button" class="muscle-card ${active ? 'active' : ''}" data-muscle="${m.id}">
          ${m.isNew ? '<span class="corner-new">NEW</span>' : ''}
          <span class="muscle-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${m.svg}</svg>
          </span>
          <span class="muscle-info">
            <span class="muscle-name">${m.name}</span>
            <span class="muscle-count">${c} ex</span>
          </span>
          <span class="muscle-check">${active ? '✓' : '+'}</span>
        </button>`;
    }).join('');

    // Difficulty
    $('difficultyWrap').innerHTML = DIFFICULTIES.map(
      (d) => `<button type="button" class="chip-btn ${state.difficulty === d ? 'active' : ''}" data-diff="${d}">
        ${d[0].toUpperCase() + d.slice(1)}
      </button>`
    ).join('');

    // Match count
    const matched = getFilteredExercises().length;
    $('matchCountBadge').textContent = `${matched} matches`;
    $('startCountLabel').textContent = `${matched} exercises`;
    $('startWorkoutBtn').disabled = matched === 0;
  }

  // 2-Frame Public Domain Animation Player
  function buildAnimHTML(ex) {
    const folder = ex.imgFolder || 'Pushups';
    const img0 = `${IMG_CDN_BASE}${folder}/0.jpg`;
    const img1 = `${IMG_CDN_BASE}${folder}/1.jpg`;
    const fb0 = `${IMG_RAW_BASE}${folder}/0.jpg`;
    const fb1 = `${IMG_RAW_BASE}${folder}/1.jpg`;

    return `
      <div class="anim-overlay-top">
        <span class="phase-pill" data-phase-label>START</span>
        <div class="anim-btns">
          <button type="button" class="anim-mini-btn" data-anim-action="toggle">${state.animPaused ? '▶' : '⏸'}</button>
          <button type="button" class="anim-mini-btn" data-anim-action="speed">${state.animSpeed}x</button>
        </div>
      </div>
      <img class="anim-img visible" data-frame="0" src="${img0}" data-fb="${fb0}" alt="${ex.name} start position" loading="eager" />
      <img class="anim-img" data-frame="1" src="${img1}" data-fb="${fb1}" alt="${ex.name} peak position" loading="eager" />
      <div class="anim-fallback hidden" data-anim-fallback>
        <svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">
          <circle cx="32" cy="14" r="6"/><path d="M32 20v18m-14-8l14-4 14 4m-14 8l-10 16m10-16l10 16"/>
        </svg>
        <span>${ex.name}</span>
      </div>
      <div class="anim-progress"><div class="anim-progress-bar" data-anim-bar></div></div>
    `;
  }

  function wireAnimBox(container) {
    if (!container) return;
    const imgs = container.querySelectorAll('.anim-img');
    const fallback = container.querySelector('[data-anim-fallback]');
    let failedCount = 0;

    imgs.forEach((img) => {
      img.addEventListener('error', () => {
        if (!img.dataset.retried && img.dataset.fb) {
          img.dataset.retried = '1';
          img.src = img.dataset.fb;
        } else {
          failedCount++;
          img.style.display = 'none';
          if (failedCount >= 2 && fallback) fallback.classList.remove('hidden');
        }
      });
    });

    container.querySelectorAll('[data-anim-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = btn.dataset.animAction;
        if (act === 'toggle') {
          state.animPaused = !state.animPaused;
          restartAnimLoop();
        } else if (act === 'speed') {
          const speeds = [0.7, 1, 1.5];
          const next = speeds[(speeds.indexOf(state.animSpeed) + 1) % speeds.length];
          state.animSpeed = next;
          restartAnimLoop();
        }
        syncAnimControls();
      });
    });
  }

  function syncAnimControls() {
    document.querySelectorAll('[data-anim-action="toggle"]').forEach((b) => {
      b.textContent = state.animPaused ? '▶' : '⏸';
    });
    document.querySelectorAll('[data-anim-action="speed"]').forEach((b) => {
      b.textContent = `${state.animSpeed}x`;
    });
  }

  function updateAnimFrames() {
    document.querySelectorAll('.anim-box').forEach((box) => {
      const f0 = box.querySelector('[data-frame="0"]');
      const f1 = box.querySelector('[data-frame="1"]');
      const lbl = box.querySelector('[data-phase-label]');
      const bar = box.querySelector('[data-anim-bar]');
      if (!f0 || !f1) return;
      const isPeak = state.animFrame === 1;
      f0.classList.toggle('visible', !isPeak);
      f1.classList.toggle('visible', isPeak);
      if (lbl) lbl.textContent = isPeak ? 'PEAK' : 'START';
      if (bar) bar.style.width = isPeak ? '100%' : '50%';
    });
  }

  function restartAnimLoop() {
    clearInterval(state.animIntervalId);
    if (state.animPaused) return;
    const ms = Math.round(1150 / state.animSpeed);
    state.animIntervalId = setInterval(() => {
      state.animFrame = state.animFrame === 0 ? 1 : 0;
      updateAnimFrames();
    }, ms);
  }

  // Shuffle helper
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Start Workout
  function startWorkout() {
    const pool = getFilteredExercises();
    if (!pool.length) return;
    state.deck = shuffle(pool);
    state.deckIndex = 0;
    state.swipeHistory = [];
    state.completedExercises = [];
    state.activeExercise = null;
    state.sessionStart = Date.now();
    state.showCardSteps = false;

    showScreen('workoutScreen');
    $('swipeView').classList.remove('hidden');
    $('loggerView').classList.add('hidden');
    updateSessionStats();
    renderDeck();
    restartAnimLoop();

    clearInterval(state.sessionTimerId);
    state.sessionTimerId = setInterval(() => {
      const elapsed = Math.floor((Date.now() - state.sessionStart) / 1000);
      $('sessionTimer').textContent = fmtTime(elapsed);
    }, 1000);
  }

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $(id).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Render Swipe Deck
  function renderDeck() {
    const stage = $('deckStage');
    const remaining = state.deck.length - state.deckIndex;
    $('deckCounter').textContent = remaining > 0
      ? `${state.deckIndex + 1} / ${state.deck.length}`
      : 'Deck Complete';

    if (remaining <= 0) {
      stage.innerHTML = `
        <div class="panel empty-state">
          <h3>You swiped through all matching exercises!</h3>
          <p>Reshuffle the deck or finish your workout to see your summary.</p>
          <button type="button" class="primary-btn full" id="reshuffleDeckBtn">Reshuffle Deck</button>
        </div>`;
      const btn = $('reshuffleDeckBtn');
      if (btn) btn.addEventListener('click', () => {
        state.deck = shuffle(state.deck);
        state.deckIndex = 0;
        renderDeck();
      });
      return;
    }

    const current = state.deck[state.deckIndex];
    const next = state.deck[state.deckIndex + 1];

    stage.innerHTML = '';

    if (next) {
      const backCard = document.createElement('div');
      backCard.className = 'swipe-card behind';
      backCard.innerHTML = `
        <div class="anim-box">${buildAnimHTML(next)}</div>
        <h3 class="card-title">${next.name}</h3>
        <div class="card-tags">
          <span class="tag-pill accent">${next.muscle}</span>
          <span class="tag-pill">${equipLabel(next.equipment)}</span>
        </div>`;
      stage.appendChild(backCard);
    }

    const card = document.createElement('div');
    card.className = 'swipe-card';
    card.id = 'activeSwipeCard';
    card.innerHTML = `
      <span class="swipe-stamp yes">DO IT</span>
      <span class="swipe-stamp no">SKIP</span>
      <div class="anim-box" id="cardAnimBox">${buildAnimHTML(current)}</div>
      <h3 class="card-title">${current.name}</h3>
      <div class="card-tags">
        <span class="tag-pill accent">${current.muscle}</span>
        <span class="tag-pill">${equipLabel(current.equipment)}</span>
        <span class="tag-pill">${current.difficulty}</span>
      </div>
      <p class="card-cue">${current.instructions[0] || ''}</p>
      <div class="card-steps-panel ${state.showCardSteps ? '' : 'hidden'}" id="cardStepsPanel">
        <ol>${current.instructions.map((s) => `<li>${s}</li>`).join('')}</ol>
      </div>
    `;
    stage.appendChild(card);

    wireAnimBox(card.querySelector('#cardAnimBox'));
    attachSwipeDrag(card);
    updateAnimFrames();
  }

  function attachSwipeDrag(card) {
    let startX = 0;
    let dx = 0;
    let dragging = false;
    const yesStamp = card.querySelector('.swipe-stamp.yes');
    const noStamp = card.querySelector('.swipe-stamp.no');

    const onDown = (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      startX = e.touches ? e.touches[0].clientX : e.clientX;
      dx = 0;
      card.classList.add('dragging');
    };

    const onMove = (e) => {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      dx = x - startX;
      const rot = dx * 0.05;
      card.style.transform = `translateX(${dx}px) rotate(${rot}deg)`;
      const ratio = Math.min(Math.abs(dx) / 90, 1);
      yesStamp.style.opacity = dx > 15 ? ratio : 0;
      noStamp.style.opacity = dx < -15 ? ratio : 0;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('dragging');
      if (dx > 85) {
        triggerSwipe('right');
      } else if (dx < -85) {
        triggerSwipe('left');
      } else {
        card.style.transform = '';
        yesStamp.style.opacity = 0;
        noStamp.style.opacity = 0;
      }
    };

    card.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    card.addEventListener('touchstart', onDown, { passive: true });
    card.addEventListener('touchmove', onMove, { passive: true });
    card.addEventListener('touchend', onUp);
  }

  function triggerSwipe(dir) {
    if (state.deckIndex >= state.deck.length) return;
    const card = $('activeSwipeCard');
    const ex = state.deck[state.deckIndex];
    state.swipeHistory.push({ index: state.deckIndex, dir });

    if (card) {
      const tx = dir === 'right' ? 380 : -380;
      const rot = dir === 'right' ? 18 : -18;
      card.style.transform = `translateX(${tx}px) rotate(${rot}deg)`;
      card.style.opacity = '0';
    }

    setTimeout(() => {
      state.deckIndex++;
      state.showCardSteps = false;
      if (dir === 'right') {
        openLogger(ex);
      } else {
        renderDeck();
      }
    }, 180);
  }

  function undoSwipe() {
    if (!state.swipeHistory.length) return;
    const last = state.swipeHistory.pop();
    state.deckIndex = last.index;
    renderDeck();
  }

  // Active Exercise Logger + 8–12 Hypertrophy Advisor
  function openLogger(ex) {
    state.activeExercise = ex;
    state.currentSets = [];

    $('swipeView').classList.add('hidden');
    $('loggerView').classList.remove('hidden');

    $('loggerExName').textContent = ex.name;
    $('loggerExMeta').textContent = `${ex.muscle.toUpperCase()} · ${ex.difficulty}`;
    $('loggerEquipBadge').textContent = equipLabel(ex.equipment);

    const animBox = $('loggerAnimBox');
    animBox.innerHTML = buildAnimHTML(ex);
    wireAnimBox(animBox);
    updateAnimFrames();

    $('loggerStepsList').innerHTML = ex.instructions.map((s) => `<li>${s}</li>`).join('');
    $('loggerStepsDrawer').open = false;

    // Smart default weight
    let defaultWeight = 0;
    const isFixedSingleKb = state.location === 'home' && ex.isSingleKb && state.homeEquip.has('single_kb');
    if (isFixedSingleKb) {
      defaultWeight = state.kbWeight;
    } else if (!ex.isBodyweight) {
      defaultWeight = state.unit === 'kg' ? 20 : 45;
    }

    $('setWeightInput').value = defaultWeight;
    $('setRepsInput').value = 10;

    if (isFixedSingleKb) {
      $('advisorModeBadge').textContent = 'Fixed Single-KB Mode';
      $('advisorNextWeight').textContent = `${state.kbWeight} ${state.unit} Bell`;
      $('advisorMessage').textContent = 'Log Set 1 for Single-KB progression cues (tempo, pause, or bottoms-up grip).';
    } else if (ex.isBodyweight) {
      $('advisorModeBadge').textContent = 'Bodyweight 8–12 Mode';
      $('advisorNextWeight').textContent = 'Target: 8–12 reps';
      $('advisorMessage').textContent = 'Log Set 1 to get bodyweight leverage and tempo progression advice.';
    } else {
      $('advisorModeBadge').textContent = '8–12 Hypertrophy Advisor';
      $('advisorNextWeight').textContent = 'Target: 8–12 reps';
      $('advisorMessage').textContent = 'Log Set 1 to calculate your ideal next-set load automatically.';
    }

    renderLoggedSets();
  }

  function evaluateSet(weight, reps, ex) {
    const step = state.unit === 'kg' ? 2.5 : 5;
    const isFixedSingleKb = state.location === 'home' && ex.isSingleKb && state.homeEquip.has('single_kb');

    if (weight === 0) {
      if (reps > 12) {
        return {
          zone: 'up',
          badge: 'Too Easy (>12)',
          nextWeight: 0,
          headline: 'Increase Difficulty',
          msg: `You hit ${reps} reps. Slow the lowering to 3–4s, add a 2s pause, or switch to a harder unilateral variation.`
        };
      }
      if (reps < 8) {
        return {
          zone: 'down',
          badge: 'Tough (<8)',
          nextWeight: 0,
          headline: 'Use Easier Leverage',
          msg: `You hit ${reps} reps. Rest 90–120s or use a slightly easier angle/incline to reach the 8–12 zone.`
        };
      }
      return {
        zone: 'hold',
        badge: 'Hypertrophy Zone',
        nextWeight: 0,
        headline: 'Sweet Spot (8–12)',
        msg: `Great set (${reps} reps). Keep this exact variation and push for +1 rep next set.`
      };
    }

    if (isFixedSingleKb) {
      if (reps > 12) {
        return {
          zone: 'up',
          badge: 'Mastered (>12)',
          nextWeight: weight,
          headline: `Keep ${weight} ${state.unit} · Add Intensity`,
          msg: `You crushed ${reps} reps with your ${weight}${state.unit} bell! Make the next set harder with a 3s eccentric, 2s pause, bottoms-up grip, or shorter 60s rest.`
        };
      }
      if (reps < 8) {
        return {
          zone: 'down',
          badge: 'Heavy (<8)',
          nextWeight: weight,
          headline: `Keep ${weight} ${state.unit} · Rest 2m`,
          msg: `Tough set at ${reps} reps. Take a full 120s rest, use a slight leg drive if needed, and aim for 8 clean reps.`
        };
      }
      return {
        zone: 'hold',
        badge: 'Hypertrophy Zone',
        nextWeight: weight,
        headline: `Hold ${weight} ${state.unit}`,
        msg: `Right in the 8–12 hypertrophy sweet spot (${reps} reps). Keep crisp form and aim to match or beat ${reps} reps.`
      };
    }

    // Standard variable-load 8–12 system
    if (reps > 12) {
      const next = Math.round((weight + step) * 2) / 2;
      return {
        zone: 'up',
        badge: `+${step}${state.unit}`,
        nextWeight: next,
        headline: `Increase to ${next} ${state.unit}`,
        msg: `You exceeded 12 reps (${reps}). Bump load up by +${step} ${state.unit} to ${next} ${state.unit} for Set ${state.currentSets.length + 1}.`
      };
    }
    if (reps < 8) {
      const next = Math.max(0, Math.round((weight - step) * 2) / 2);
      return {
        zone: 'down',
        badge: `-${step}${state.unit}`,
        nextWeight: next,
        headline: `Drop to ${next} ${state.unit}`,
        msg: `Under 8 reps (${reps}). Reduce load by ${step} ${state.unit} to ${next} ${state.unit} so you stay in the 8–12 hypertrophy window.`
      };
    }
    return {
      zone: 'hold',
      badge: 'Hold Load',
      nextWeight: weight,
      headline: `Hold ${weight} ${state.unit}`,
      msg: `Perfect 8–12 hypertrophy zone (${reps} reps). Keep ${weight} ${state.unit} and aim for +1 rep next set.`
    };
  }

  function renderLoggedSets() {
    $('loggedSetsCount').textContent = `${state.currentSets.length} sets`;
    const list = $('loggedSetsList');
    if (!state.currentSets.length) {
      list.innerHTML = '<p class="muted-text">No sets logged yet.</p>';
      return;
    }
    list.innerHTML = state.currentSets
      .map(
        (s, i) => `
      <div class="set-row">
        <strong>Set ${i + 1}</strong>
        <span>${s.weight > 0 ? `${s.weight} ${state.unit}` : 'BW'} × ${s.reps} reps</span>
        <span class="zone-tag zone-${s.zone}">${s.badge}</span>
      </div>`
      )
      .join('');
  }

  function updateSessionStats() {
    let totalSets = state.currentSets.length;
    let totalVol = state.currentSets.reduce((sum, s) => sum + s.weight * s.reps, 0);
    for (const item of state.completedExercises) {
      totalSets += item.sets.length;
      totalVol += item.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
    }
    $('sessionSets').textContent = totalSets;
    $('sessionVolume').textContent = `${Math.round(totalVol)} ${state.unit}`;
  }

  // Rest Timer + Web Audio Chime
  function playChime() {
    if (!state.soundOn) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (_) {}
  }

  function startRestTimer(seconds) {
    clearInterval(state.restTimerId);
    state.restTotal = seconds;
    state.restLeft = seconds;
    $('restTimerBar').classList.remove('hidden');
    renderRestTimer();

    state.restTimerId = setInterval(() => {
      state.restLeft--;
      if (state.restLeft <= 0) {
        clearInterval(state.restTimerId);
        $('restTimerBar').classList.add('hidden');
        playChime();
      } else {
        renderRestTimer();
      }
    }, 1000);
  }

  function renderRestTimer() {
    $('restCountdown').textContent = fmtTime(state.restLeft);
    const pct = Math.max(0, Math.min(100, (state.restLeft / state.restTotal) * 100));
    $('restProgressFill').style.width = `${pct}%`;
  }

  function saveCurrentExerciseToSession() {
    if (state.activeExercise && state.currentSets.length > 0) {
      state.completedExercises.push({
        name: state.activeExercise.name,
        muscle: state.activeExercise.muscle,
        equipment: state.activeExercise.equipment,
        sets: [...state.currentSets]
      });
    }
    state.activeExercise = null;
    state.currentSets = [];
    updateSessionStats();
  }

  // Finish Workout & Summary
  function finishWorkout() {
    saveCurrentExerciseToSession();
    clearInterval(state.sessionTimerId);
    clearInterval(state.restTimerId);
    $('restTimerBar').classList.add('hidden');

    const durationSec = state.sessionStart ? Math.floor((Date.now() - state.sessionStart) / 1000) : 0;
    const totalSets = state.completedExercises.reduce((a, e) => a + e.sets.length, 0);
    const totalVol = state.completedExercises.reduce(
      (a, e) => a + e.sets.reduce((s, x) => s + x.weight * x.reps, 0),
      0
    );

    if (totalSets > 0) {
      const hist = loadHistory();
      hist.unshift({
        date: new Date().toISOString(),
        location: state.location,
        unit: state.unit,
        durationSec,
        totalSets,
        totalVol: Math.round(totalVol),
        exercises: state.completedExercises
      });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(hist.slice(0, 30)));
    }

    $('summaryStatsGrid').innerHTML = `
      <div class="summary-stat"><strong>${fmtTime(durationSec)}</strong><span>Duration</span></div>
      <div class="summary-stat"><strong>${totalSets}</strong><span>Total Sets</span></div>
      <div class="summary-stat"><strong>${Math.round(totalVol)} ${state.unit}</strong><span>Volume</span></div>
    `;

    $('summaryExercisesList').innerHTML = state.completedExercises.length
      ? state.completedExercises
          .map(
            (e) => `
          <div class="list-card">
            <div>
              <strong>${e.name}</strong>
              <small>${e.sets.map((s) => `${s.weight > 0 ? s.weight + state.unit : 'BW'}×${s.reps}`).join(' · ')}</small>
            </div>
            <span class="tag-pill accent">${e.muscle}</span>
          </div>`
          )
          .join('')
      : '<p class="empty-state">No sets were logged in this session.</p>';

    showScreen('summaryScreen');
  }

  // Browse Modal
  function openBrowseModal() {
    const sel = $('browseMuscleSelect');
    if (sel.options.length <= 1) {
      MUSCLES.forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.name;
        sel.appendChild(opt);
      });
    }
    $('browseModal').classList.remove('hidden');
    renderBrowseResults();
  }

  function renderBrowseResults() {
    const q = $('browseSearchInput').value.trim().toLowerCase();
    const m = $('browseMuscleSelect').value;
    const matches = state.allExercises.filter((ex) => {
      if (m !== 'all' && ex.muscle !== m) return false;
      if (q && !ex.name.toLowerCase().includes(q) && !ex.muscle.includes(q) && !equipLabel(ex.equipment).toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    $('browseCountText').textContent = `Showing ${Math.min(matches.length, 60)} of ${matches.length} exercises`;
    $('browseResultsList').innerHTML = matches
      .slice(0, 60)
      .map(
        (ex) => `
      <div class="list-card">
        <div>
          <strong>${ex.name}</strong>
          <small>${ex.muscle} · ${equipLabel(ex.equipment)} · ${ex.difficulty}</small>
        </div>
        <button type="button" class="ghost-btn" data-jump-ex="${ex.id}">Do Now</button>
      </div>`
      )
      .join('');
  }

  // History Modal
  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function openHistoryModal() {
    const hist = loadHistory();
    $('historyList').innerHTML = hist.length
      ? hist
          .map((h) => {
            const d = new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            return `
              <div class="list-card">
                <div>
                  <strong>${d} · ${h.location.toUpperCase()}</strong>
                  <small>${h.exercises.length} exercises · ${h.totalSets} sets · ${h.totalVol} ${h.unit}</small>
                </div>
                <span class="tag-pill">${fmtTime(h.durationSec)}</span>
              </div>`;
          })
          .join('')
      : '<p class="empty-state">No completed workouts saved yet.</p>';
    $('historyModal').classList.remove('hidden');
  }

  // Load Public Domain DB + Merge Built-in Expansion Pack
  async function loadExerciseDatabase() {
    const builtIn = buildExpansionPack();
    state.allExercises = [...builtIn];
    $('dbStatusBadge').textContent = `${builtIn.length} offline · syncing…`;
    renderSetup();

    let externalRaw = null;
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) externalRaw = JSON.parse(cached);
    } catch (_) {}

    if (!externalRaw) {
      for (const url of DB_URLS) {
        try {
          const res = await fetch(url);
          if (res.ok) {
            externalRaw = await res.json();
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify(externalRaw));
            } catch (_) {}
            break;
          }
        } catch (_) {}
      }
    }

    if (Array.isArray(externalRaw) && externalRaw.length) {
      const seen = new Set(builtIn.map((e) => e.name.toLowerCase()));
      const merged = [...builtIn];
      for (const item of externalRaw) {
        const norm = normalizeExternal(item);
        const key = norm.name.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(norm);
        }
      }
      state.allExercises = merged;
      $('dbStatusBadge').textContent = `${merged.length.toLocaleString()} exercises`;
    } else {
      $('dbStatusBadge').textContent = `${builtIn.length} exercises (offline)`;
    }
    renderSetup();
  }

  // Event Binding
  function bindEvents() {
    $('brandHomeBtn').addEventListener('click', () => showScreen('setupScreen'));

    $('unitToggleBtn').addEventListener('click', () => {
      const prev = state.unit;
      state.unit = prev === 'kg' ? 'lbs' : 'kg';
      state.kbWeight = convertWeight(state.kbWeight, prev, state.unit);
      $('unitToggleBtn').textContent = state.unit;
      document.querySelectorAll('.unit-txt').forEach((el) => (el.textContent = state.unit));
      renderSetup();
      updateSessionStats();
    });

    $('locationGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-loc]');
      if (!btn) return;
      state.location = btn.dataset.loc;
      renderSetup();
    });

    $('homeEquipChips').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-eq]');
      if (!btn) return;
      const id = btn.dataset.eq;
      if (state.homeEquip.has(id) && state.homeEquip.size > 1) {
        state.homeEquip.delete(id);
      } else {
        state.homeEquip.add(id);
      }
      renderSetup();
    });

    $('kbMinusBtn').addEventListener('click', () => {
      const step = state.unit === 'kg' ? 2 : 5;
      state.kbWeight = Math.max(2, state.kbWeight - step);
      renderSetup();
    });

    $('kbPlusBtn').addEventListener('click', () => {
      const step = state.unit === 'kg' ? 2 : 5;
      state.kbWeight = Math.min(150, state.kbWeight + step);
      renderSetup();
    });

    $('kbWeightInput').addEventListener('change', (e) => {
      const v = parseFloat(e.target.value);
      if (!isNaN(v) && v >= 2) state.kbWeight = v;
      renderSetup();
    });

    $('presetWrap').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      state.selectedMuscles = new Set(PRESETS[Number(btn.dataset.preset)].muscles);
      renderSetup();
    });

    $('selectAllMusclesBtn').addEventListener('click', () => {
      state.selectedMuscles = new Set(MUSCLES.map((m) => m.id));
      renderSetup();
    });

    $('clearMusclesBtn').addEventListener('click', () => {
      state.selectedMuscles.clear();
      renderSetup();
    });

    $('muscleGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-muscle]');
      if (!btn) return;
      const id = btn.dataset.muscle;
      if (state.selectedMuscles.has(id)) state.selectedMuscles.delete(id);
      else state.selectedMuscles.add(id);
      renderSetup();
    });

    $('difficultyWrap').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-diff]');
      if (!btn) return;
      state.difficulty = btn.dataset.diff;
      renderSetup();
    });

    $('startWorkoutBtn').addEventListener('click', startWorkout);
    $('skipBtn').addEventListener('click', () => triggerSwipe('left'));
    $('acceptBtn').addEventListener('click', () => triggerSwipe('right'));
    $('undoSwipeBtn').addEventListener('click', undoSwipe);
    $('toggleStepsBtn').addEventListener('click', () => {
      state.showCardSteps = !state.showCardSteps;
      const panel = $('cardStepsPanel');
      if (panel) panel.classList.toggle('hidden', !state.showCardSteps);
    });

    // Keyboard shortcuts on desktop
    window.addEventListener('keydown', (e) => {
      if (!$('workoutScreen').classList.contains('active')) return;
      if ($('swipeView').classList.contains('hidden')) return;
      if (e.key === 'ArrowLeft') triggerSwipe('left');
      if (e.key === 'ArrowRight') triggerSwipe('right');
      if (e.key.toLowerCase() === 'z') undoSwipe();
    });

    // Logger steppers
    document.querySelectorAll('[data-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $(btn.dataset.target);
        const delta = parseFloat(btn.dataset.delta);
        const next = Math.max(parseFloat(input.min) || 0, (parseFloat(input.value) || 0) + delta);
        input.value = Math.round(next * 2) / 2;
      });
    });

    $('logSetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const weight = Math.max(0, parseFloat($('setWeightInput').value) || 0);
      const reps = Math.max(1, parseInt($('setRepsInput').value, 10) || 1);
      const advice = evaluateSet(weight, reps, state.activeExercise);

      state.currentSets.push({ weight, reps, zone: advice.zone, badge: advice.badge });
      $('advisorNextWeight').textContent = advice.headline;
      $('advisorMessage').textContent = advice.msg;
      $('setWeightInput').value = advice.nextWeight;

      renderLoggedSets();
      updateSessionStats();
      startRestTimer(90);
    });

    document.querySelectorAll('[data-rest]').forEach((btn) => {
      btn.addEventListener('click', () => startRestTimer(Number(btn.dataset.rest)));
    });

    $('restAddBtn').addEventListener('click', () => {
      state.restLeft += 15;
      state.restTotal += 15;
      renderRestTimer();
    });

    $('restSkipBtn').addEventListener('click', () => {
      clearInterval(state.restTimerId);
      $('restTimerBar').classList.add('hidden');
    });

    $('restSoundBtn').addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      $('restSoundBtn').textContent = state.soundOn ? '🔔' : '🔕';
    });

    $('backToDeckBtn').addEventListener('click', () => {
      saveCurrentExerciseToSession();
      $('loggerView').classList.add('hidden');
      $('swipeView').classList.remove('hidden');
      renderDeck();
    });

    $('doneExerciseBtn').addEventListener('click', () => {
      saveCurrentExerciseToSession();
      $('loggerView').classList.add('hidden');
      $('swipeView').classList.remove('hidden');
      renderDeck();
    });

    $('finishWorkoutBtn').addEventListener('click', finishWorkout);
    $('newWorkoutBtn').addEventListener('click', () => showScreen('setupScreen'));

    // Modals
    $('openBrowseBtn').addEventListener('click', openBrowseModal);
    $('workoutBrowseBtn').addEventListener('click', openBrowseModal);
    $('closeBrowseBtn').addEventListener('click', () => $('browseModal').classList.add('hidden'));
    $('browseSearchInput').addEventListener('input', renderBrowseResults);
    $('browseMuscleSelect').addEventListener('change', renderBrowseResults);

    $('browseResultsList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump-ex]');
      if (!btn) return;
      const ex = state.allExercises.find((x) => x.id === btn.dataset.jumpEx);
      if (!ex) return;
      $('browseModal').classList.add('hidden');
      if (!$('workoutScreen').classList.contains('active')) {
        state.deck = [ex, ...shuffle(getFilteredExercises())];
        state.deckIndex = 1;
        state.completedExercises = [];
        state.sessionStart = Date.now();
        showScreen('workoutScreen');
        restartAnimLoop();
      }
      openLogger(ex);
    });

    $('openHistoryBtn').addEventListener('click', openHistoryModal);
    $('closeHistoryBtn').addEventListener('click', () => $('historyModal').classList.add('hidden'));
  }

  // Init
  bindEvents();
  loadExerciseDatabase();
})();
