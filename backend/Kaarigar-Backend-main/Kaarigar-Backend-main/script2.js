import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

// Validate API key on startup
if (!process.env.GEMINI_API_KEY) {
  console.error("\n❌ CRITICAL: GEMINI_API_KEY not found in .env file!");
  console.error("Please add it: GEMINI_API_KEY=your_key_here\n");
} else {
  console.log('✅ GEMINI_API_KEY loaded');
  console.log(`   Length: ${process.env.GEMINI_API_KEY.length} chars`);
}

/**
 * AI Vision Caption using Gemini REST API directly
 */
export async function imageCaption(imagePath, state) {
  try {
    console.log(`\n👁️  AI VISION ANALYSIS`);
    console.log(`   Image: ${imagePath}`);
    console.log(`   State: ${state}`);
    
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("No API key available");
    }

    // Read image and convert to base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    console.log(`   Image size: ${(imageBuffer.length / 1024).toFixed(2)} KB`);
    
    const prompt = `You are an expert in Indian textile design and traditional crafts. Analyze this textile design image in detail.

Describe what you see in 3-4 sentences, focusing on:
1. Specific colors present (use descriptive names like "deep crimson", "golden yellow")
2. Pattern types (paisley, geometric, floral, abstract)  
3. Arrangement and composition
4. Visual texture and style

Be highly descriptive and technical. Write as if describing an authentic textile design.

Example: "This design features intricate paisley motifs in deep maroon and golden yellow against an ivory background. The pattern showcases delicate floral elements arranged in a diagonal lattice formation with fine border detailing. The color palette combines rich jewel tones with metallic accents typical of traditional craftsmanship."`;

    // Try different model versions
    const models = [
      "gemini-2.5-flash",
      "gemini-1.5-flash-latest",
      "gemini-1.5-flash",
      "gemini-1.5-pro-latest"
    ];
    
    let lastError;
    
    for (const modelName of models) {
      try {
        console.log(`   Trying model: ${modelName}...`);
        
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
        
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'x-goog-api-key': process.env.GEMINI_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [
                {
                  inline_data: {
                    mime_type: "image/png",
                    data: base64Image
                  }
                },
                { text: prompt }
              ]
            }]
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
        }

        const result = await response.json();
        
        if (!result.candidates || !result.candidates[0]?.content?.parts?.[0]?.text) {
          throw new Error("Invalid response format");
        }
        
        const caption = result.candidates[0].content.parts[0].text.trim();
        
        console.log(`   ✅ SUCCESS with ${modelName}`);
        console.log(`   Caption: ${caption.substring(0, 100)}...`);
        
        return caption;

      } catch (error) {
        console.log(`   ❌ ${modelName} failed: ${error.message.substring(0, 100)}`);
        lastError = error;
        continue;
      }
    }
    
    throw lastError || new Error("All models failed");

  } catch (error) {
    console.error(`\n   💥 AI Vision Error: ${error.message}`);
    console.error(`   ⚠️  Using fallback caption\n`);
    
    return getFallbackCaption(state, imagePath);
  }
}

/**
 * AI-Powered Detailed Description using REST API
 */
export async function generateImprovedDescription(caption, state) {
  try {
    console.log(`\n📖 AI DESCRIPTION GENERATION`);
    console.log(`   State: ${state}`);
    console.log(`   Using caption: ${caption.substring(0, 80)}...`);
    
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("No API key available");
    }

    const prompt = `You are an expert in Indian textiles with deep knowledge of regional traditions, weaving techniques, and cultural heritage.

VISUAL DESCRIPTION FROM IMAGE:
${caption}

STATE/REGION: ${state}, India

Create a comprehensive analysis of this textile design. Return ONLY valid JSON (no markdown, no code blocks):

{
  "designName": "Specific design style name (e.g., 'Kashmiri Kani Weave Pashmina', 'Gujarati Bandhani Leheriya')",
  "state": "${state}",
  "region": "Specific region/district in ${state}",
  "colors": ["List 6-8 specific colors from the visual description"],
  "pattern_description": "DETAILED 5-6 sentences: What patterns are visible? How are they arranged? Describe the visual composition, texture, motifs (paisley, floral, geometric). Connect to ${state}'s traditional design elements.",
  "materials": ["4-5 traditional materials used in ${state} textiles"],
  "likely_use": ["5-6 traditional uses in ${state}"],
  "cultural_significance": "4-5 sentences: Historical importance, cultural meaning, symbolism, traditional occasions, communities involved, religious/cultural context specific to ${state}",
  "techniques": ["4-5 specific weaving/embroidery techniques from ${state}"],
  "historical_context": "3-4 sentences: Origin period, dynasties involved, evolution, UNESCO/GI recognition",
  "artisan_details": "3-4 sentences: Communities/families who create this, time required, skill level, training process",
  "additional_notes": "3-4 sentences: Unique characteristics, famous examples, market value, preservation efforts, interesting facts"
}

Be HIGHLY SPECIFIC to ${state}. Use the visual description to inform pattern details. Be authoritative and educational.`;

    const models = [
      "gemini-2.5-flash",
      "gemini-1.5-flash-latest",
      "gemini-1.5-flash",
      "gemini-1.5-pro-latest"
    ];
    
    let lastError;
    
    for (const modelName of models) {
      try {
        console.log(`   Trying model: ${modelName}...`);
        
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
        
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'x-goog-api-key': process.env.GEMINI_API_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: prompt }]
            }]
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
        }

        const result = await response.json();
        
        if (!result.candidates || !result.candidates[0]?.content?.parts?.[0]?.text) {
          throw new Error("Invalid response format");
        }
        
        let responseText = result.candidates[0].content.parts[0].text.trim();
        
        // Clean markdown
        responseText = responseText
          .replace(/```json\s*/g, '')
          .replace(/```\s*/g, '')
          .trim();

        const description = JSON.parse(responseText);
        
        console.log(`   ✅ SUCCESS with ${modelName}`);
        console.log(`   Generated: ${description.designName}`);
        
        return description;

      } catch (error) {
        console.log(`   ❌ ${modelName} failed: ${error.message.substring(0, 100)}`);
        lastError = error;
        continue;
      }
    }
    
    throw lastError || new Error("All models failed");

  } catch (error) {
    console.error(`\n   💥 AI Description Error: ${error.message}`);
    console.error(`   ⚠️  Using fallback description\n`);
    
    return getEnhancedFallbackDescription(state, caption);
  }
}

/**
 * Fallback caption when AI fails
 */
function getFallbackCaption(state, imagePath) {
  const stats = fs.statSync(imagePath);
  const sizeKB = (stats.size / 1024).toFixed(2);
  
  const templates = {
    'kashmir': `This design showcases intricate paisley motifs in deep jewel tones - maroon, emerald green, and golden yellow against an ivory base. The pattern features delicate chinar leaves interwoven with floral elements in a traditional Kashmiri style. The composition displays the characteristic dense threadwork and elaborate border detailing typical of Kashmiri Pashmina designs.`,
    
    'gujarat': `This textile features vibrant tie-dye dot patterns in brilliant red, yellow, and green, creating wave-like formations characteristic of Bandhani technique. The design shows thousands of tiny resist-dyed dots arranged in geometric and floral motifs. The bold color contrasts and repetitive patterns are hallmarks of traditional Gujarati textile artistry.`,
    
    'rajasthan': `This design displays hand-block printed patterns in indigo blue, madder red, and natural beige tones. The composition features traditional jaal (net) patterns with floral buta motifs and peacock elements. The earthy color palette and geometric precision reflect classic Rajasthani block printing techniques from Sanganer and Bagru traditions.`,
    
    'bengal': `This textile showcases fine Jamdani weaving with delicate supplementary weft patterns creating raised motifs that appear to float on sheer fabric. The design features traditional floral and geometric elements in soft, elegant color combinations. The ethereal quality and intricate detailing are characteristic of Bengali textile craftsmanship.`,
    
    'tamilnadu': `This design features bold temple borders in contrasting golden zari against rich silk body colors. The composition displays traditional Kanchipuram motifs including gopuram (temple towers), peacocks, and floral patterns. The vibrant color combinations and distinctive three-shuttle weaving technique create the iconic Kanchipuram aesthetic.`,
    
    'default': `This ${state} textile design showcases traditional regional patterns with vibrant color combinations typical of the area's heritage. The composition features intricate motifs arranged in a harmonious layout with detailed border work reflecting ${state}'s distinctive design aesthetics.`
  };
  
  const key = state.toLowerCase().replace(/\s+/g, '');
  return templates[key] || templates['default'];
}

/**
 * Enhanced fallback description database
 */
function getEnhancedFallbackDescription(state, caption) {
  const stateKey = state.toLowerCase().replace(/\s+/g, '');
  
  const database = {
    'kashmir': {
      designName: "Kashmiri Pashmina Kani Weave",
      state: "Kashmir",
      region: "Kashmir Valley, Srinagar",
      colors: ["Deep Maroon", "Royal Blue", "Emerald Green", "Golden Yellow", "Ivory White", "Ruby Red"],
      pattern_description: `${caption} This design embodies the signature Kashmiri style with exquisite paisley (boteh) motifs interwoven with delicate chinar leaf patterns. The composition features dense threadwork creating a tapestry-like effect, with paisleys arranged in flowing patterns. The borders showcase elaborate geometric precision with traditional Kashmiri architectural motifs.`,
      materials: ["Pashmina wool from Changthangi goats", "Fine Kashmiri silk", "Pure cashmere", "Zari threads"],
      likely_use: ["Kashmiri pashmina shawls", "Bridal trousseaus", "Traditional Pheran", "Luxury stoles", "Wedding gifts"],
      cultural_significance: "Kashmiri textiles represent 500+ years of Persian-Mughal artistic fusion. The paisley motif symbolizes life and eternity. Historically worn by emperors and royalty, these pieces take 6 months to 3 years to complete. Each design is passed down through generations of artisan families.",
      techniques: ["Kani weaving with wooden spools", "Sozni embroidery", "Tilla metallic work", "Aari embroidery"],
      historical_context: "Flourished under Sultan Zain-ul-Abidin (15th century) and reached pinnacle during Mughal era. UNESCO recognized as Intangible Cultural Heritage. The Kani technique produces only 1-2 inches per day.",
      artisan_details: "Skilled weavers from Kanihama village dedicate their lives to this craft. Training begins in childhood with knowledge passed through 15+ generations. Master weavers achieve perfect pattern alignment purely by experience and skill.",
      additional_notes: "Authentic Pashmina comes from goats at 14,000+ feet altitude where temperatures drop to -40°C. A shawl requires wool from 3-4 goats. Pieces can cost $1,000-$10,000 depending on intricacy. GI-tagged for authenticity certification."
    },
    
    'gujarat': {
      designName: "Gujarati Bandhani & Patola",
      state: "Gujarat", 
      region: "Kutch, Patan, Saurashtra",
      colors: ["Vibrant Red", "Sunshine Yellow", "Peacock Green", "Orange", "Royal Blue", "Magenta"],
      pattern_description: `${caption} Traditional Bandhani features thousands of resist-dyed dots arranged in waves (leheriya), flowers, or geometric patterns. Patola showcases complex double ikat with dancing figures, elephants, and parrots. The composition displays bold color transitions with contrasting borders.`,
      materials: ["Fine cotton", "Pure silk", "Georgette", "Tussar silk", "Mashru blend"],
      likely_use: ["Wedding sarees", "Chaniya choli for Navratri", "Dupattas", "Turbans", "Festival attire"],
      cultural_significance: "900+ years old craft essential to Gujarati weddings. Red and yellow Bandhani symbolizes matrimonial bliss. Patola was historically worn only by royalty. The Salvi community are hereditary weavers. UNESCO recognized tradition.",
      techniques: ["Bandhani tie-dye (individual dot tying)", "Double ikat weaving", "Laharia wave pattern", "Natural dyeing"],
      historical_context: "Patola arrived from Indonesia in 12th century. Bandhani dates to Indus Valley Civilization. Patronized by royal families and wealthy merchants. Both crafts received GI tags for authenticity.",
      artisan_details: "Patola requires 3 artisans working 6-12 months per saree. Bandhani involves 100,000+ hand-tied knots. Skills passed from mother to daughter in Khatri community. Mathematical precision required for pattern alignment.",
      additional_notes: "Patola sarees cost $5,000-$50,000. Only 3-4 Patan families practice authentic double ikat. Each Bandhani dot is tied individually by hand, taking weeks to complete a single piece."
    },
    
    'rajasthan': {
      designName: "Rajasthani Block Print & Leheriya",
      state: "Rajasthan",
      region: "Jaipur, Sanganer, Bagru",
      colors: ["Indigo Blue", "Madder Red", "Turmeric Yellow", "Pomegranate Pink", "Natural Beige", "Black"],
      pattern_description: `${caption} Features hand-carved wooden block prints with jaal (net) designs, floral buta motifs, and geometric patterns. Bagru prints use distinctive red/black natural dyes. Designs incorporate peacocks, elephants, and architectural elements inspired by Rajasthani palaces.`,
      materials: ["Cotton khadi", "Mul cotton", "Silk", "Muslin", "Chanderi silk"],
      likely_use: ["Sarees", "Jaipuri quilts", "Bed linens", "Table covers", "Ethnic wear", "Home furnishings"],
      cultural_significance: "400+ years old craft brought by Chippa community. Patronized by Rajput royals. Natural dyes represent sustainable ancient practices. Each motif has symbolic meaning - peacocks for beauty, elephants for royalty.",
      techniques: ["Hand block printing", "Dabu mud resist", "Natural dyeing", "Bagh printing", "Multi-color layering"],
      historical_context: "Flourished under Maharaja Sawai Jai Singh II (18th century). Jaipur became major textile center. Influenced by Mughal aesthetics. Bagru and Sanganer prints are GI-tagged.",
      artisan_details: "Block carvers spend weeks on single teak block lasting 30+ years. Printers align purely by eye after 10-15 years training. Complex designs need 10-15 blocks. Family units work together.",
      additional_notes: "Antique blocks sell for thousands. Copper nail technique ensures fine detail. Some families practice for 15+ generations. Anokhi Museum showcases heritage."
    }
  };
  
  if (database[stateKey]) {
    return database[stateKey];
  }
  
  // Generic fallback
  return {
    designName: `${state} Traditional Textile`,
    state: state,
    region: `${state}, India`,
    colors: ["Rich Red", "Royal Blue", "Golden Yellow", "Emerald Green", "Ivory", "Deep Purple"],
    pattern_description: `${caption} This design represents the traditional textile heritage of ${state}, featuring intricate patterns and motifs characteristic of the region's artistic traditions.`,
    materials: ["Traditional cotton", "Regional silk", "Handloom fabric", "Natural fibers"],
    likely_use: ["Traditional sarees", "Festival attire", "Wedding garments", "Cultural ceremonies"],
    cultural_significance: `${state}'s textile tradition represents centuries of cultural evolution with techniques passed through generations of skilled artisans.`,
    techniques: ["Traditional handloom weaving", "Regional embroidery", "Natural dyeing"],
    historical_context: `The textile traditions of ${state} have evolved over centuries, influenced by historical trade connections and dynastic patronage.`,
    artisan_details: `Local artisan communities in ${state} have specialized in these crafts for generations, with knowledge passed from parents to children.`,
    additional_notes: `${state}'s textile heritage contributes significantly to India's handloom traditions. Government initiatives work to preserve these crafts.`
  };
}