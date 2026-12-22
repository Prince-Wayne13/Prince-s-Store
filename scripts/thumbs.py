# Run after adding pictures to public/stickers:  python3 scripts/thumbs.py
import glob, os
from PIL import Image
os.makedirs("public/thumbs", exist_ok=True)
for f in glob.glob("public/stickers/*.webp"):
    im = Image.open(f)
    im.thumbnail((360, 360))
    im.save("public/thumbs/" + os.path.basename(f), quality=72)
