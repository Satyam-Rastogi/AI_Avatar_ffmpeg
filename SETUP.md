# Setup & Run Guide

## Prerequisites

### 1. Python 3.10+
Download from [python.org](https://www.python.org/downloads/)

### 2. Node.js 18+
Download from [nodejs.org](https://nodejs.org/)

### 3. espeak-ng (required by Kokoro TTS)

**Windows:**
```bash
choco install espeak-ng
```
Or download from [espeak-ng releases](https://github.com/espeak-ng/espeak-ng/releases)

**macOS:**
```bash
brew install espeak-ng
```

**Linux:**
```bash
sudo apt install espeak-ng
```

Verify: `espeak-ng --version`

### 4. FFmpeg

**Windows:**
- Download from [ffmpeg.org](https://ffmpeg.org/download.html)
- Extract and add the `bin/` folder to your system PATH

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt install ffmpeg
```

Verify: `ffmpeg -version` and `ffprobe -version`

### 5. Groq API Key
Sign up at [console.groq.com](https://console.groq.com) and create an API key.

---

## Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
```

Edit `backend/.env`:
```env
GROQ_API_KEY="your_groq_api_key_here"
SOURCE_VIDEO_PATH="/absolute/path/to/your/talking-head-video.mp4"
RENDER_PROVIDER="ffmpeg"
```

> **Note:** `SOURCE_VIDEO_PATH` should point to a short (2–3s) looping talking-head video. The included `Generic_Video_Generation_Request.mp4` in the project root can be used as a starting point.

Start the backend:
```bash
uvicorn main:app --reload --port 8080
```

API will be available at `http://localhost:8080`

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Usage

1. Enter a topic or prompt in the sidebar
2. Click **Generate**
3. The backend will:
   - Generate a script via Groq API
   - Convert it to speech with Kokoro TTS
   - Sync audio to your source video with FFmpeg
4. The generated video appears in the history gallery

---

## Troubleshooting

**Kokoro TTS error**
```bash
espeak-ng --version   # must be installed and on PATH
```

**FFmpeg error**
```bash
ffmpeg -version       # must be installed and on PATH
ffprobe -version
```

**Backend won't start**
- Make sure your virtual environment is activated
- Confirm `GROQ_API_KEY` is set in `backend/.env`
- On Windows, FFmpeg must be at `C:\ffmpeg\bin` or on system PATH

**Video generation fails**
- Verify `SOURCE_VIDEO_PATH` points to a valid, accessible `.mp4` file
- Ensure the file is not locked by another process
- Check the backend terminal for detailed error logs
