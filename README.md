# AI Avatar FFmpeg

A full-stack AI avatar video generation tool. Give it a topic — it writes a script, speaks it with TTS, and syncs the audio to a pre-recorded talking-head video using FFmpeg.

## How It Works

```
Topic Input → Groq API (script) → Kokoro TTS (audio) → FFmpeg (video sync) → MP4 Output
```

1. **Groq API** generates a spoken-word script from your topic
2. **Kokoro TTS** converts the script to speech (runs locally, ~82MB model)
3. **FFmpeg** strips the original audio from your source video, loops the video to match the TTS duration, then mixes in the new audio
4. The result is a clean MP4 with your AI avatar speaking the generated content

## Stack

| Layer    | Tech                                              |
|----------|---------------------------------------------------|
| Backend  | Python · FastAPI · Groq SDK · Kokoro TTS · FFmpeg |
| Frontend | React 19 · TypeScript · Vite · Tailwind CSS · Zustand |

## Project Structure

```
AI_Avatar_ffmpeg/
├── backend/
│   ├── main.py               # FastAPI app — generation endpoints
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example          # Environment variable template
│   └── outputs/
│       ├── audio/            # Generated TTS audio files
│       ├── videos/           # Generated output videos
│       └── scripts/          # Generated text scripts
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/       # CenterStage, Sidebar, Navbar, HistoryGallery
│   │   ├── store/            # Zustand stores
│   │   └── lib/              # Utilities
│   ├── index.html
│   └── package.json
├── Generic_Video_Generation_Request.mp4  # Source avatar video (talking loop)
└── SETUP.md                  # Detailed setup & run guide
```

## Quick Start

See [SETUP.md](./SETUP.md) for full prerequisites and run instructions.

```bash
# Backend
cd backend && pip install -r requirements.txt
cp .env.example .env   # fill in GROQ_API_KEY and SOURCE_VIDEO_PATH
uvicorn main:app --reload --port 8080

# Frontend (separate terminal)
cd frontend && npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable            | Description                                      |
|---------------------|--------------------------------------------------|
| `GROQ_API_KEY`      | Your Groq API key                                |
| `SOURCE_VIDEO_PATH` | Absolute path to the source talking-head video   |
| `RENDER_PROVIDER`   | `ffmpeg` (default) \| `colab` \| `did`           |
