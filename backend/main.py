import os
import sys
import uuid
from pathlib import Path
from datetime import datetime
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from dotenv import load_dotenv

# Add ffmpeg to PATH on Windows
if sys.platform == 'win32':
    ffmpeg_path = r"C:\ffmpeg\bin"
    if os.path.exists(ffmpeg_path):
        os.environ['PATH'] = ffmpeg_path + os.pathsep + os.environ.get('PATH', '')
        print(f"[Startup] Added ffmpeg to PATH: {ffmpeg_path}")

import ffmpeg

# Load env variables
load_dotenv()

SOURCE_VIDEO_PATH = os.getenv("SOURCE_VIDEO_PATH", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

# ─────────────────────────── Output Dirs ────────────────────────── #

BASE_DIR = Path(__file__).parent
OUTPUT_SCRIPTS_DIR = BASE_DIR / "outputs" / "scripts"
OUTPUT_VIDEOS_DIR = BASE_DIR / "outputs" / "videos"
OUTPUT_AUDIO_DIR = BASE_DIR / "outputs" / "audio"

for d in [OUTPUT_SCRIPTS_DIR, OUTPUT_VIDEOS_DIR, OUTPUT_AUDIO_DIR]:
    d.mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title="AvatarFlow FFmpeg Backend",
    description="Local orchestrator for Groq LLM, Kokoro TTS and FFmpeg video generation"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────── Models ────────────────────────────── #

class GenerateRequest(BaseModel):
    topic: str
    duration: int
    tone: str

# ─────────────────────────── State ────────────────────────────── #

JOBS = {}

# ─────────────────────────── Kokoro TTS ────────────────────────── #

def _generate_audio_kokoro(script: str, voice_gender: str, output_path: str) -> str:
    """Generate audio using Kokoro TTS model.
    
    Best voices based on Kokoro documentation:
    - Female: af_heart (Grade A - highest quality), af_bella (Grade A-)
    - Male: am_michael (Grade C+), am_fenrir (Grade C+), am_puck (Grade C+)
    """
    from kokoro import KPipeline
    import soundfile as sf
    import numpy as np

    # Best voices from Kokoro documentation (American English, lang_code='a')
    VOICE_MAP = {
        "female": "af_heart",    # Grade A - best overall quality
        "male": "am_michael",    # Grade C+ - reliable male voice
    }

    voice = VOICE_MAP.get(voice_gender, "af_heart")
    print(f"[Kokoro] Using voice: {voice} ({voice_gender})")
    
    # Initialize Kokoro pipeline with American English
    pipeline = KPipeline(lang_code='a')
    generator = pipeline(script, voice=voice)

    all_audio = []
    sample_rate = 24000

    for i, (gs, ps, audio) in enumerate(generator):
        print(f"[Kokoro] Generated segment {i}: {gs}")
        all_audio.append(audio)

    if len(all_audio) > 0:
        combined_audio = np.concatenate(all_audio)
        sf.write(output_path, combined_audio, sample_rate)
        print(f"[Kokoro] Audio saved to {output_path}")
    else:
        raise ValueError("Kokoro generated no audio segments")

    return output_path

# ─────────────────────────── Groq LLM Script Generation ────────────────────────── #

async def _generate_script_groq(topic: str, duration: int, tone: str) -> str:
    """Generate script using Groq API with Kimi model."""
    from groq import Groq

    client = Groq(api_key=GROQ_API_KEY)
    word_count = int(duration * 2.5)

    system_prompt = f"""\
You are an AI avatar scriptwriter. Write a spoken script for a talking-head avatar video.

Tone: {tone}
Topic: {topic}
Target length: exactly {word_count} words.

FORMAT: Output ONLY plain text — nothing else, no preamble, no markdown, no SSML tags.
Write naturally as speech, not as prose.
"""

    completion = client.chat.completions.create(
        model="moonshotai/kimi-k2-instruct-0905",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": "Write the script now."}
        ],
        temperature=0.7,
        max_completion_tokens=4096,
        top_p=1,
        stream=False,
        stop=None,
    )

    return completion.choices[0].message.content.strip()

# ─────────────────────────── FFmpeg Video Processing ────────────────────────── #

def _remove_audio_from_video(input_path: str, output_path: str) -> str:
    """Remove audio from video file."""
    print(f"[FFmpeg] Removing audio from: {input_path}")
    print(f"[FFmpeg] Output to: {output_path}")
    
    # Check if file exists
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Source video not found: {input_path}")
    
    try:
        ffmpeg.input(input_path).output(output_path, an=None).run(overwrite_output=True)
        return output_path
    except ffmpeg.Error as e:
        print(f"FFmpeg stderr: {e.stderr.decode() if e.stderr else 'unknown'}")
        raise

def _loop_video_and_mix_audio(video_path: str, audio_path: str, output_path: str) -> str:
    """Loop video to match audio duration and mix audio."""
    import subprocess
    import json

    # Get audio duration
    result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", audio_path],
        capture_output=True, text=True, check=True
    )
    audio_duration = float(json.loads(result.stdout)["format"]["duration"])

    # Get video duration
    video_result = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", video_path],
        capture_output=True, text=True, check=True
    )
    video_duration = float(json.loads(video_result.stdout)["format"]["duration"])

    num_loops = int(audio_duration / video_duration) + 1
    
    print(f"[FFmpeg] Audio duration: {audio_duration}s, Video duration: {video_duration}s, Loops: {num_loops}")
    
    looped_video_path = str(Path(output_path).with_suffix('.looped.mp4'))

    # Loop video without audio (stream_loop is an input option)
    ffmpeg.input(video_path, stream_loop=num_loops).output(
        looped_video_path, an=None, t=audio_duration, vcodec='libx264'
    ).run(overwrite_output=True)

    # Combine looped video with TTS audio
    video_input = ffmpeg.input(looped_video_path)
    audio_input = ffmpeg.input(audio_path)

    ffmpeg.output(
        video_input, audio_input, output_path,
        vcodec='libx264', acodec='aac', shortest=None,
        **{'video_bitrate': '5000k', 'audio_bitrate': '192k'}
    ).run(overwrite_output=True)

    # Cleanup
    Path(looped_video_path).unlink(missing_ok=True)
    return output_path

# ─────────────────────────── Background Task ────────────────────────── #

async def _process_video_ffmpeg(
    job_id: str, script: str, voice_gender: str, tone: str, duration: int
):
    """FFmpeg approach: Generate audio with Kokoro, loop pre-recorded video, mix audio."""
    try:
        print(f"[FFmpeg Job {job_id}] Starting processing...")
        
        JOBS[job_id] = {"status": "synthesizing", "progress": 20}
        print(f"[FFmpeg Job {job_id}] Step 1: Generating audio with Kokoro...")

        # Generate audio with Kokoro
        audio_path = OUTPUT_AUDIO_DIR / f"{job_id}.wav"
        _generate_audio_kokoro(script, voice_gender, str(audio_path))
        JOBS[job_id]["progress"] = 40
        print(f"[FFmpeg Job {job_id}] Step 2: Removing audio from source video...")

        # Remove audio from source video
        silent_video_path = OUTPUT_VIDEOS_DIR / f"{job_id}_silent.mp4"
        _remove_audio_from_video(SOURCE_VIDEO_PATH, str(silent_video_path))
        JOBS[job_id]["progress"] = 50
        print(f"[FFmpeg Job {job_id}] Step 3: Looping video and mixing audio...")

        # Loop video and mix audio
        JOBS[job_id] = {"status": "animating", "progress": 60}
        final_video_path = OUTPUT_VIDEOS_DIR / f"{job_id}.mp4"
        _loop_video_and_mix_audio(str(silent_video_path), str(audio_path), str(final_video_path))

        # Cleanup
        silent_video_path.unlink(missing_ok=True)
        JOBS[job_id] = {"status": "completed", "progress": 100, "videoUrl": f"/video/{job_id}"}
        print(f"[FFmpeg Job {job_id}] Completed! Video: {final_video_path}")

    except Exception as e:
        print(f"[FFmpeg Job {job_id}] ERROR: {str(e)}")
        JOBS[job_id] = {"status": "error", "progress": 0, "error": str(e)}

# ─────────────────────────── Routes ────────────────────────────── #

@app.post("/generate-request")
async def generate_script(req: GenerateRequest):
    """Generate script using Groq API."""
    try:
        script = await _generate_script_groq(req.topic, req.duration, req.tone)
        ts = datetime.now().strftime("%Y%m%d_%H%M%S")
        script_path = OUTPUT_SCRIPTS_DIR / f"{ts}_{req.topic[:30].replace(' ', '_')}.txt"
        script_path.write_text(f"Topic: {req.topic}\nTone: {req.tone}\nDuration: {req.duration}s\n\n{script}", encoding="utf-8")
        return {"script": script}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Groq generation failed: {str(e)}")


@app.post("/process-video")
async def process_video(
    bg: BackgroundTasks,
    script: str = Form(...),
    voice_gender: str = Form(default="female"),
    tone: str = Form(default="Professional"),
    duration: int = Form(default=30)
):
    """Process video using FFmpeg + Kokoro (local only). No image required."""
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {"status": "drafting", "progress": 5}

    print(f"[API] Received request: job_id={job_id}, duration={duration}, tone={tone}, voice={voice_gender}")
    print(f"[API] Script preview: {script[:100]}...")

    try:
        # Generate script with Groq first
        print(f"[API] Generating script with Groq...")
        script = await _generate_script_groq(script, duration, tone)
        print(f"[API] Script generated ({len(script)} chars), starting video processing...")

        # Then process video
        bg.add_task(_process_video_ffmpeg, job_id, script, voice_gender, tone, duration)
    except Exception as e:
        print(f"[API] ERROR: {str(e)}")
        JOBS[job_id] = {"status": "error", "progress": 0, "error": str(e)}

    return {"jobId": job_id}


@app.get("/status/{job_id}")
async def get_status(job_id: str):
    """Frontend polls this endpoint to update progress."""
    if job_id not in JOBS:
        raise HTTPException(status_code=404, detail="Job not found")
    return JOBS[job_id]


@app.get("/video/{job_id}")
async def serve_video(job_id: str):
    """Serve a locally saved video file."""
    video_path = OUTPUT_VIDEOS_DIR / f"{job_id}.mp4"
    if not video_path.exists():
        raise HTTPException(status_code=404, detail="Video not found locally")
    return FileResponse(str(video_path), media_type="video/mp4", filename=f"avatar_{job_id}.mp4")


if __name__ == "__main__":
    import socket
    
    # Find available port starting from 8000
    def find_available_port(start_port=8000):
        for port in range(start_port, start_port + 100):
            try:
                with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                    s.bind(('0.0.0.0', port))
                    return port
            except OSError:
                continue
        return start_port  # Fallback
    
    port = find_available_port(8000)
    print(f"\n{'='*50}")
    print(f"Starting server on port {port}")
    print(f"{'='*50}\n")
    
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=port, reload=False)
