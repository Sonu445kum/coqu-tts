import { useState } from "react";
import axiosClient from "./axiosClient";

export default function ProTTS() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("female");
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaker, setSpeaker] = useState("p306");
  const [cloneFile, setCloneFile] = useState(null);
  const [cloneModel, setCloneModel] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");

  const handleCloneUpload = async () => {
    if (!cloneFile) return alert("Please upload a WAV file!");
    const formData = new FormData();
    formData.append("file", cloneFile);

    try {
      const res = await axiosClient.post("/clone-voice", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCloneModel(res.data.model_id);
      alert("Voice cloned successfully!");
    } catch (err) {
      console.error(err);
      alert("Voice cloning failed!");
    }
  };

  const handleSubmit = async () => {
    if (!text.trim()) return alert("Enter some text!");
    setLoading(true);
    setAudioUrl("");

    try {
      // Use FormData for POST like backend expects
      const formData = new FormData();
      formData.append("text", text);
      formData.append("speaker", speaker);
      formData.append("speed", speed);
      formData.append("pitch", pitch);
      formData.append("model", cloneModel || "default");

      const res = await axiosClient.post("/synthesize", formData, {
        responseType: "blob",
      });

      const audioBlob = new Blob([res.data], { type: "audio/wav" });
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
    } catch (err) {
      console.error(err);
      alert("Audio generation failed");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto mt-10 p-8 bg-gradient-to-r from-gray-100 to-gray-50 shadow-2xl rounded-3xl">
      <h1 className="text-4xl font-extrabold mb-6 text-gray-800 text-center">
        🎙 AI TTS Test Area (Pro)
      </h1>

      {/* Text Input */}
      <textarea
        rows={5}
        className="w-full p-4 border border-gray-300 rounded-xl shadow-inner focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
        placeholder="Write your interview-style text here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {/* Controls */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="font-semibold mb-1 block text-gray-700">
            Speaker
          </label>
          <select
            className="w-full p-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-400 transition"
            value={speaker}
            onChange={(e) => setSpeaker(e.target.value)}
          >
            <option value="p306">Female 1 (p306)</option>
            <option value="p225">Female 2 (p225)</option>
            <option value="p326">Male 1 (p326)</option>
            <option value="p243">Male 2 (p243)</option>
          </select>
        </div>

        <div>
          <label className="font-semibold mb-1 block text-gray-700">
            Speed: <span className="font-medium">{speed}</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(e.target.value)}
            className="w-full accent-blue-500"
          />
        </div>

        <div>
          <label className="font-semibold mb-1 block text-gray-700">
            Pitch: <span className="font-medium">{pitch}</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="1.5"
            step="0.1"
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            className="w-full accent-pink-500"
          />
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleSubmit}
        className="mt-6 w-full bg-blue-600 text-white py-3 rounded-2xl shadow-lg hover:bg-blue-700 transform hover:scale-105 transition"
      >
        {loading ? "Generating..." : "Generate Audio"}
      </button>

      {/* Audio Player */}
      {audioUrl && (
        <div className="mt-6 bg-white p-4 rounded-xl shadow-md">
          <h2 className="font-semibold mb-2 text-gray-700">Generated Audio:</h2>
          <audio controls src={audioUrl} className="w-full rounded-lg" />
        </div>
      )}

      {/* Voice Cloning */}
      <div className="mt-10 p-6 border-2 border-dashed border-green-400 rounded-2xl bg-green-50 shadow-inner">
        <h2 className="text-2xl font-bold mb-4 text-green-800">🎤 Voice Cloning</h2>
        <input
          type="file"
          accept="audio/wav"
          onChange={(e) => setCloneFile(e.target.files[0])}
          className="mt-2 w-full p-2 border rounded-lg focus:ring-2 focus:ring-green-400"
        />
        <button
          onClick={handleCloneUpload}
          className="mt-4 w-full bg-green-600 text-white py-2 rounded-xl shadow-md hover:bg-green-700 transform hover:scale-105 transition"
        >
          Upload & Train Voice
        </button>
        {cloneModel && (
          <div className="mt-3 text-green-900 font-semibold">
            Voice Model Ready: {cloneModel}
          </div>
        )}
      </div>
    </div>
  );
}
