from transformers import pipeline
from PIL import Image
import sys

# Initialize the captioning pipeline (downloads model on first run)
pipe = pipeline("image-to-text", model="Salesforce/blip-image-captioning-base")

def caption_image(image_path):
    try:
        # Load and caption the image
        image = Image.open(image_path)
        result = pipe(image)
        return result[0]['generated_text']
    except Exception as e:
        return f"Error: {str(e)}"

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python caption.py <image_path>")
        sys.exit(1)
    
    image_path = sys.argv[1]
    caption = caption_image(image_path)
    print(caption)