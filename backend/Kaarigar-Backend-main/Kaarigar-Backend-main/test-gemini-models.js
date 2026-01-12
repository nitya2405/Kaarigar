import dotenv from "dotenv";
import fs from "fs";
dotenv.config();

async function testGemini() {
  console.log("Testing Gemini REST API...\n");
  console.log("API Key:", process.env.GEMINI_API_KEY?.substring(0, 20) + "...");
  
  try {
    // Test text-only first
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: "Say hello in exactly 3 words" }]
        }]
      })
    });

    console.log("Status:", response.status);
    
    const result = await response.json();
    console.log("\nResponse:", JSON.stringify(result, null, 2));
    
    if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.log("\n✅ SUCCESS!");
      console.log("AI Response:", result.candidates[0].content.parts[0].text);
    } else {
      console.log("\n❌ Unexpected response format");
    }
    
  } catch (error) {
    console.error("\n❌ FAILED!");
    console.error("Error:", error.message);
  }
}

testGemini();