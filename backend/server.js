const express = require("express");
const cors = require("cors");
const { execFile } = require("child_process");
const fs = require("fs");
const multer = require("multer");

const app = express();

// CORS setup for frontend port
app.use(cors({
  origin: "http://localhost:5173", // <-- your frontend URL
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json());

// File upload setup
const upload = multer({ dest: "uploads/" });




// Synthesize route using execFile
app.post("/synthesize", (req, res) => {
  const { text, speaker, speed, pitch, model } = req.body;

  console.log("=== /synthesize called ===");
  console.log("Text:", text);
  console.log("Speaker:", speaker);
  console.log("Speed:", speed);
  console.log("Pitch:", pitch);
  console.log("Model:", model);

  // Arguments array for execFile
  const args = [ "audio_engine.py", text, speaker, speed.toString(), pitch.toString(), model || "default" ];

  execFile("python", args, (err, stdout, stderr) => {
    if (err) {
      console.error("ExecFile error:", err);
      console.error("stderr:", stderr);
      return res.status(500).json({ 
        error: "Audio generation failed",
        details: err.message,
        stderr
      });
    }

    console.log("Python stdout:", stdout);

    try {
      const audio = fs.readFileSync("output.wav");
      res.setHeader("Content-Type", "audio/wav");
      res.send(audio);
      console.log("Audio sent successfully!");
    } catch (fileErr) {
      console.error("Error reading output.wav:", fileErr);
      res.status(500).json({ error: "Failed to read audio file", details: fileErr.message });
    }
  });
});


// Voice cloning route using execFile
app.post("/clone", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const filePath = req.file.path;
  console.log("=== /clone called ===");
  console.log("Uploaded file path:", filePath);

  // Arguments array for execFile
  const args = ["voice_clone.py", filePath];

  execFile("python", args, (err, stdout, stderr) => {
    if (err) {
      console.error("ExecFile error:", err);
      console.error("stderr:", stderr);
      return res.status(500).json({ 
        error: "Voice cloning failed",
        details: err.message,
        stderr
      });
    }

    console.log("Python stdout:", stdout);

    const modelName = stdout.trim();
    res.json({ modelName });
    console.log("Voice model ready:", modelName);
  });
});


// Start server
const PORT = 8000;
app.listen(PORT, () => console.log(`TTS Server running on port ${PORT}`));
