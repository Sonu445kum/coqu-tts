from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from TTS.api import TTS
import soundfile as sf
import numpy as np
import os

app = FastAPI()

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load default TTS model once
tts = TTS("tts_models/en/vctk/vits")

@app.post("/synthesize")
async def synthesize(
    text: str = Form(...),
    speaker: str = Form(...),
    speed: float = Form(1.0),
    pitch: float = Form(1.0),
):
    # Generate audio
    audio = tts.tts(text=text, speaker=speaker)

    # Speed control
    audio = np.interp(np.arange(0, len(audio), speed), np.arange(0, len(audio)), audio)
    # Pitch control
    audio = audio * pitch

    output_path = "output.wav"
    sf.write(output_path, audio, 22050)
    return {"status": "OK", "file": output_path}
