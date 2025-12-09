import os
import uuid
import numpy as np
import soundfile as sf
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from TTS.api import TTS

app = FastAPI()

# CORS setup for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load default TTS models once
tts_default = TTS("tts_models/en/vctk/vits")
tts_clone = TTS("tts_models/multilingual/multi-dataset/your_tts")

# --------------------------
# Text-to-Speech endpoint
# --------------------------
@app.post("/synthesize")
async def synthesize(
    text: str = Form(...),
    speaker: str = Form(...),
    speed: float = Form(1.0),
    pitch: float = Form(1.0),
    model: str = Form("default")
):
    # Load cloned model if needed
    if model != "default":
        model_path = f"clones/{model}"
        tts = TTS(model_path)
    else:
        tts = tts_default

    # Generate audio
    audio = tts.tts(text=text, speaker=speaker)

    # Speed control
    audio = np.interp(np.arange(0, len(audio), speed), np.arange(0, len(audio)), audio)
    # Pitch control
    audio = audio * pitch

    output_path = "output.wav"
    sf.write(output_path, audio, 22050)
    return {"status": "OK", "file": output_path}

# --------------------------
# Voice cloning endpoint
# --------------------------
@app.post("/clone-voice")
async def clone_voice(file: UploadFile = File(...)):
    # Save uploaded file
    input_path = f"temp_{uuid.uuid4().hex}.wav"
    with open(input_path, "wb") as f:
        f.write(await file.read())

    # Generate unique model id
    model_id = "clone_" + str(uuid.uuid4())[:8]
    output_folder = f"clones/{model_id}"
    os.makedirs(output_folder, exist_ok=True)

    # Clone voice
    tts_clone.clone_voice(audio_path=input_path, output_path=output_folder)

    # Remove temp file
    os.remove(input_path)

    return {"status": "OK", "model_id": model_id}
