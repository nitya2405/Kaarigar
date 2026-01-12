import { HfInference } from "@huggingface/inference"
import fs from "fs"
import dotenv from "dotenv"
dotenv.config();
export const getImage = async (state) => {
    try {
        console.log("Generating Image");
        const client = new HfInference(process.env.HF_API_KEY);
        const image = await client.textToImage({
            model: "stabilityai/stable-diffusion-xl-base-1.0",
            inputs: `Generate an intricate textile pattern inspired by the traditional fabrics of ${state}, India.Make the image high resolution and detailed and realisting so an expert can think that it is a real textile image .The design should authentically reflect the region’s weaving techniques, motifs, and color schemes. Incorporate characteristic elements such as (e.g., paisleys, florals, mythological figures, or geometric forms) while ensuring historical and cultural accuracy. Emphasize texture realism to mimic the actual fabric type— (e.g., silk, cotton, wool, or blended fibers). The final pattern should be highly detailed, with a harmonious color palette true to the region’s artistic heritage, suitable for both handloom and digital fabric printing. Image should be sharp and detailed with no blurry content and this is the priority. Use contrasting colors and make image symmetric`,
            parameters: { num_inference_steps: 30 },
            provider: "hf-inference",
        })                                      ;

        // Generate an intricate textile pattern inspired by the traditional fabrics of ${state}, India. The design should authentically reflect the region’s weaving techniques, motifs, and color schemes. Incorporate characteristic elements such as ${specific_motifs} (e.g., paisleys, florals, mythological figures, or geometric forms) while ensuring historical and cultural accuracy. Emphasize texture realism to mimic the actual fabric type—${fabric_type} (e.g., silk, cotton, wool, or blended fibers). The final pattern should be highly detailed, with a harmonious color palette true to the region’s artistic heritage, suitable for both handloom and digital fabric printing.

        console.log(image);
        
        // Convert Blob to Buffer
        const arrayBuffer = await image.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Save as PNG
        // fs.writeFileSync("public/output.png", buffer);
        return buffer;
    } catch (error) {
        console.error("Error generating image:", error);
        throw error; // Re-throw the error for further handling
    }
};

// getImage("Kashmir");
