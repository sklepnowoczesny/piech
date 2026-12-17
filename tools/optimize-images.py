"""Generuje zoptymalizowane kopie zdjęć (AVIF, WebP, JPEG) do public/media/.
Źródła: materialy/media-oryginaly/. Proporcje zachowane, bez kadrowania.
Uruchom: python3 tools/optimize-images.py
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "materialy" / "media-oryginaly"
OUT = ROOT / "public" / "media"
SIZES = {
    "szkolka-lot.jpg": [640, 1000],
    "hortensja.jpg": [480, 800, 1200],
    "sezon.jpg": [480, 800, 1200],
    "ogrody.jpg": [480, 800],
    "ogrody-swiata.jpg": [480, 800],
    "rosliny.jpg": [480, 800],
    "instagram.jpeg": [480, 760],
    "szkolka.jpg": [480, 800],
}

for name, widths in SIZES.items():
    im = ImageOps.exif_transpose(Image.open(SRC / name)).convert("RGB")
    stem = Path(name).stem
    for w in widths:
        w = min(w, im.width)
        h = round(im.height * w / im.width)
        r = im.resize((w, h), Image.LANCZOS)
        r.save(OUT / f"{stem}-{w}.avif", quality=58, speed=4)
        r.save(OUT / f"{stem}-{w}.webp", quality=80, method=6)
        if w == max(min(x, im.width) for x in widths):
            r.save(OUT / f"{stem}-{w}.jpg", quality=82, optimize=True, progressive=True)
        print(f"{stem}-{w} {w}x{h}")

# favicon z oryginalnego logo (bez zmian kształtu)
logo = Image.open(SRC / "logo-small.png").convert("RGBA")
side = max(logo.size)
canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
canvas.paste(logo, ((side - logo.width) // 2, (side - logo.height) // 2))
canvas.resize((64, 64), Image.LANCZOS).save(OUT / "favicon.png")
canvas.resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png")
