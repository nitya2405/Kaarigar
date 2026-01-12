import express from "express";
import { getImage } from "./script.js";
import { generateImprovedDescription, imageCaption } from "./script2.js";
import { v4 as uuidv4 } from "uuid";
import cors from "cors";
import path from "path";
import { fileURLToPath } from 'url';
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static("public"));
const METADATA_PATH = path.join(__dirname, "designs.json");

// create metadata file if it doesn't exist
if (!fs.existsSync(METADATA_PATH)) {
  fs.writeFileSync(METADATA_PATH, JSON.stringify([]));
}


app.get("/", (req, res) => {
  res.json({
    message: "Kaarigar API - Indian Textile Design Generator",
    version: "2.0",
    endpoints: {
      generate: "POST /state",
      images: "GET /images"
    }
  });
});

app.post("/state", async (req, res) => {
  const { state } = req.body;
  
  try {
    if (!state) {
      return res.status(400).json({
        error: "Please provide a state name",
      });
    }

    console.log(`\n🎨 ========================================`);
    console.log(`🎨 Generating design for: ${state}`);
    console.log(`🎨 ========================================\n`);

    // Step 1: Generate the image
    console.log("📷 Step 1: Generating image...");
    const imageBuffer = await getImage(state);
    
    const random = uuidv4();
    const filename = `output_${random}.png`;
    const filepath = path.join(__dirname, 'public', filename);
    
    fs.writeFileSync(filepath, imageBuffer);
    console.log(`✅ Image saved: ${filename}`);

    // Step 2: Generate caption (passing state for context)
    console.log("\n📝 Step 2: Generating caption...");
    const caption = await imageCaption(filepath, state);

    // Step 3: Generate detailed description
    console.log("\n📖 Step 3: Generating detailed description...");
    const description = await generateImprovedDescription(caption, state);

    console.log(`\n✅ ========================================`);
    console.log(`✅ Generation complete for ${state}!`);
    console.log(`✅ Design: ${description.designName}`);
    console.log(`✅ ========================================\n`);

    res.json({
      success: true,
      state,
      imageUrl: `/${filename}`,
      imageCaption: caption,
      imageDescription: description,
    });

  } catch (error) {
    console.error("\n❌ ========================================");
    console.error("❌ Error:", error.message);
    console.error("❌ Stack:", error.stack);
    console.error("❌ ========================================\n");
    
    res.status(500).json({
      success: false,
      error: "An error occurred while processing your request.",
      details: error.message,
    });
  }
});

app.get('/images', (req, res) => {
  const directoryPath = path.join(__dirname, 'public');

  fs.readdir(directoryPath, (err, files) => {
    if (err) {
      return res.status(500).json({ 
        success: false,
        message: "Unable to scan directory", 
        error: err.message 
      });
    }

    const imageFiles = files.filter(file => 
      file.endsWith('.png') || 
      file.endsWith('.jpg') || 
      file.endsWith('.jpeg')
    );

    res.json({ 
      success: true,
      count: imageFiles.length,
      images: imageFiles 
    });
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("\n🚀 ========================================");
  console.log(`🚀 Kaarigar Server v2.0 Started!`);
  console.log(`🚀 URL: http://localhost:${PORT}`);
  console.log(`🚀 Comprehensive Indian Textile Database Loaded`);
  console.log(`🚀 ========================================\n`);
});