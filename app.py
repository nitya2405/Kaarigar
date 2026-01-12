from flask import Flask, request, jsonify
from diffusers import StableDiffusionPipeline
from PIL import Image

app = Flask(__name__)

# Load the Stable Diffusion model
model = StableDiffusionPipeline.from_pretrained("CompVis/stable-diffusion-v1-4")
model.to("cuda")  # Use GPU if available

@app.route("/generate", methods=["POST"])
def generate():
    data = request.json
    region = data.get("region")
    color_scheme = data.get("color_scheme")

    # Generate an image based on the prompt
    prompt = f"Traditional {region} textile motif with {color_scheme} colors"
    image = model(prompt).images[0]

    # Save the generated image
    image_path = f"{region}_motif.png"
    image.save(image_path)

    return jsonify({"image_path": image_path})

if __name__ == "__main__":
    app.run(debug=True)
