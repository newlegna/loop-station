# Loop Station 🎵

An AI-powered loop station for creating music with generated loops, live recording, and virtual instruments.

![Loop Station](https://img.shields.io/badge/React-18-blue) ![Tone.js](https://img.shields.io/badge/Tone.js-15-green) ![Vite](https://img.shields.io/badge/Vite-6-purple)

## Features

- 🤖 **AI Loop Generation** - Create drums, melodies, or full mixes with text prompts (powered by Replicate)
- 🎙️ **Microphone Recording** - Record audio directly from your mic
- 🎹 **Virtual Keyboard** - 2-octave piano with 4 instrument sounds
- 🥁 **Drum Pads** - 16-pad grid with synthesized drums
- 🎚️ **Multi-Track Mixing** - Layer, mute, solo, and adjust volume
- 🎛️ **Audio Effects** - Reverb, delay, filter, distortion

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open http://localhost:5173 and click **"Start Creating"** to initialize audio.

## Keyboard Shortcuts

### Virtual Keyboard
- **A-J** - Lower octave (C3-B3)
- **K-'** - Upper octave (C4-F4)

### Drum Pads
- **1-4** - Kick, Snare, Hi-Hat, Open Hat
- **Q-R** - Clap, Rim, Tom Hi, Tom Mid
- **A-F** - Crash, Ride, Tom Lo, Cowbell
- **Z-V** - Shaker, Clave, Perc 1, Perc 2

## AI Generation

To use AI loop generation:
1. Get a free API key from [replicate.com](https://replicate.com)
2. Click "API Key" in the AI Generator panel
3. Paste your key and generate!

## Tech Stack

- React 18 + Vite
- Tone.js (audio synthesis)
- Web Audio API (recording & playback)
- Replicate API (AI music generation)

## License

MIT
