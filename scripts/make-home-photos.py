"""
make-home-photos.py — prépare les photos de l'accueil à partir des originaux du Drive.

Écrit des WebP légers dans src/assets/home/ :
  - people-1..4.webp   portraits recadrés en hauteur : ils deviennent les « barres » du héros
  - promotion.webp / promotion-sm.webp   photo de la promotion et ses certificats (deux tailles pour srcset)
Les originaux ne sont jamais modifiés. Relancer le script pour régénérer.

  python scripts/make-home-photos.py "<dossier contenant les cinq originaux>"
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

if len(sys.argv) < 2:
    sys.exit("usage : python scripts/make-home-photos.py <dossier des originaux>")
SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "home"
OUT.mkdir(parents=True, exist_ok=True)

# (fichier d'origine, centre du visage x, y et hauteur du cadre, en fractions de l'image) — ratio 0,6
PORTRAITS = [
    ("Projet Bootcamp-129.jpg", 0.50, 0.42, 0.80),
    ("IMG_0691.jpg", 0.52, 0.48, 0.96),
    ("Projet Bootcamp-56.jpg", 0.50, 0.46, 0.92),
    ("IMG_0156_edited.jpg", 0.485, 0.45, 0.90),
]
PROMOTION = "Projet Bootcamp-114.jpg"


def ouvrir(nom):
    return ImageOps.exif_transpose(Image.open(SRC / nom)).convert("RGB")


for n, (nom, cx, cy, h) in enumerate(PORTRAITS, 1):
    im = ouvrir(nom)
    haut = im.height * h
    larg = haut * 0.6
    x = min(max(im.width * cx - larg / 2, 0), im.width - larg)
    y = min(max(im.height * cy - haut / 2, 0), im.height - haut)
    im.crop((round(x), round(y), round(x + larg), round(y + haut))).resize((480, 800), Image.LANCZOS).save(
        OUT / f"people-{n}.webp", "WEBP", quality=80, method=6
    )
    print(f"people-{n}", (OUT / f"people-{n}.webp").stat().st_size // 1024, "Ko")

groupe = ouvrir(PROMOTION)
groupe.thumbnail((1400, 1400), Image.LANCZOS)
groupe.save(OUT / "promotion.webp", "WEBP", quality=80, method=6)
petit = groupe.resize((800, round(groupe.height * 800 / groupe.width)), Image.LANCZOS)
petit.save(OUT / "promotion-sm.webp", "WEBP", quality=78, method=6)
print("promotion", groupe.size, (OUT / "promotion.webp").stat().st_size // 1024, "Ko")
