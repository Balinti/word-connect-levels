# Wordsmith's Workshop

A word crafting casual game where players fulfill contracts by creating words from letter tiles, using strategic tools and meeting specific objectives.

## Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator (or Expo Go app on physical device)

### Installation

```bash
# Clone the repository
git clone https://github.com/Balinti/word-connect-levels.git
cd word-connect-levels

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Environment Variables

Create a `.env` file in the project root (a template is provided):

```bash
# Supabase (optional - leave empty for offline-only mode)
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=

# AdMob (optional - leave empty to disable ads)
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=
EXPO_PUBLIC_ADMOB_IOS_APP_ID=
EXPO_PUBLIC_ADMOB_REWARDED_AD_ID=
EXPO_PUBLIC_ADMOB_INTERSTITIAL_AD_ID=
EXPO_PUBLIC_ADMOB_BANNER_AD_ID=
```

### Supabase Setup (Optional)

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL schema from `supabase/schema.sql` in your Supabase SQL editor
3. Copy your project URL and anon key to `.env`

## Game Overview

### Core Loop

1. **Receive a Contract**: 2-3 objectives + optional bonus
2. **Draft Letters**: Pull letters from a shared bin into your rack (limited pulls)
3. **Craft a Word**: Arrange rack letters; optionally apply one limited-use Tool
4. **Submit/Bank Word**: Check against contract rules; award score + progress
5. **Continue**: Until contract complete or out of pulls/tools
6. **Results**: Rewards + 1-2 "learn cards" (definition + example), then next contract

### Objectives

- Minimum word length
- Must include specific prefix (RE-, UN-, etc.)
- Must include specific suffix (-LY, -ED, etc.)
- Must include rare letter (J, Q, X, Z)
- Avoid specific letter
- Exact vowel count
- Exact consonant count

### Tools

- **Vowel Forge**: Add any vowel (A/E/I/O/U) to your rack
- **Letter Swap**: Swap positions of any two rack letters
- **Echo Stone**: Duplicate any consonant from your rack

### Medals

- **Efficiency**: Complete with minimal drafts
- **Variety**: Use many unique letters
- **Precision**: Meet bonus objectives

## Project Structure

```
word-connect-levels/
├── app/                    # Screen components
│   ├── HomeScreen.tsx
│   ├── GameScreen.tsx
│   ├── GameOverScreen.tsx
│   ├── ShopScreen.tsx
│   ├── LeaderboardScreen.tsx
│   ├── SettingsScreen.tsx
│   └── AchievementsScreen.tsx
├── components/             # Reusable UI components
│   ├── Tile.tsx
│   ├── Rack.tsx
│   ├── LetterBin.tsx
│   ├── ContractCard.tsx
│   ├── ObjectiveList.tsx
│   ├── Toolbelt.tsx
│   ├── SmartAssistPanel.tsx
│   └── ...
├── game/                   # Game logic
│   ├── engine.ts           # Main game engine
│   ├── contracts.ts        # Contract generation & evaluation
│   ├── letters.ts          # Letter bin & rack management
│   ├── tools.ts            # Tool system
│   └── scoring.ts          # Scoring & medals
├── lib/                    # Services & utilities
│   ├── storage.ts          # AsyncStorage persistence
│   ├── supabase.ts         # Supabase client & sync
│   ├── audio.ts            # Sound effects
│   ├── haptics.ts          # Haptic feedback
│   ├── ads.ts              # AdMob integration
│   ├── iap.ts              # In-app purchases
│   └── dictionary.ts       # Offline word validation
├── navigation/             # React Navigation setup
├── types/                  # TypeScript definitions
├── supabase/               # Database schema
│   └── schema.sql
├── assets/                 # Images & sounds
├── App.tsx                 # App entry point
└── app.config.js           # Expo configuration
```

## Commands

```bash
# Development
npx expo start           # Start Expo dev server
npx expo start --ios     # Start with iOS simulator
npx expo start --android # Start with Android emulator

# Building (requires EAS setup)
eas build --platform ios
eas build --platform android
eas build --platform all
```

## Tech Stack

- **Framework**: React Native + Expo (managed workflow)
- **Language**: TypeScript
- **Navigation**: @react-navigation/native + native-stack
- **Animations**: react-native-reanimated
- **Storage**: @react-native-async-storage/async-storage
- **Backend** (optional): Supabase
- **Audio**: expo-av
- **Haptics**: expo-haptics

---

## Feature Status Report

### ACTIVE (working without additional setup)

- Core game loop (drafting, word crafting, submission)
- Contract system with multiple objective types
- Tool system (Vowel Forge, Swap, Echo Stone)
- Scoring and medal system
- Offline word dictionary validation
- Learn cards with definitions
- Local persistence (AsyncStorage)
- Sound effects framework
- Haptic feedback framework
- Settings (sound/haptic toggles)
- Daily challenge (deterministic seed)
- Streak tracking
- Progress/XP/Level system
- All screens and navigation

### INACTIVE (needs setup)

| Feature | Required Setup | What It Enables |
|---------|---------------|-----------------|
| Cloud Save | Supabase URL + Key | Sync progress across devices |
| Leaderboards | Supabase URL + Key | Global rankings, weekly boards |
| Achievements (cloud) | Supabase URL + Key | Track & sync achievements |
| Anonymous→Email upgrade | Supabase URL + Key | Convert anonymous users |
| Rewarded Ads | AdMob IDs | Extra drafts, streak saver, hints |
| Interstitial Ads | AdMob IDs | Revenue between contracts |
| Banner Ads | AdMob IDs | Revenue on Home/Results |
| In-App Purchases | App Store/Play setup | Remove ads, coin packs, premium |

---

## License

MIT
