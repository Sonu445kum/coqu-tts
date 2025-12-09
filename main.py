# import torch
# from TTS.api import TTS

# device = "cuda" if torch.cuda.is_available() else "cpu"

# my_text="Hello, how are you?"

# def create_audio(text=my_text):
#     tts = TTS("tts_models/en/vctk/vits").to(device)
#     print(tts.speakers)
#     return tts.tts_to_file(
#         text=text,
#         speaker='p306',
#         file_path='./audio/output_audio.wav'
#     )

# create_audio()


import torch
from TTS.api import TTS

device = "cuda" if torch.cuda.is_available() else "cpu"

def create_audio(text="Hello, how are you?"):
    tts = TTS("tts_models/en/ljspeech/tacotron2-DDC").to(device)
    tts.tts_to_file(text=text, file_path="./audio/output.wav")

create_audio()
