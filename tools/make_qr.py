#!/usr/bin/env python3
"""QR kodu üretir: qr/qr.png ve qr/qr.svg

Kullanım:
    pip install "qrcode[pil]"
    python3 tools/make_qr.py https://KULLANICI.github.io/REPO/
"""
import sys
from pathlib import Path

import qrcode
from qrcode.constants import ERROR_CORRECT_Q
from qrcode.image.svg import SvgPathFillImage

if len(sys.argv) not in (2, 3) or not sys.argv[1].startswith("https://"):
    sys.exit(__doc__)

out = Path(sys.argv[2]) if len(sys.argv) == 3 else Path(__file__).resolve().parent.parent / "qr"
out.mkdir(parents=True, exist_ok=True)

qr = qrcode.QRCode(error_correction=ERROR_CORRECT_Q, box_size=40, border=4)
qr.add_data(sys.argv[1])
qr.make(fit=True)
qr.make_image(fill_color="black", back_color="white").save(out / "qr.png")
qr.make_image(image_factory=SvgPathFillImage).save(out / "qr.svg")
print(f"{sys.argv[1]} -> {out / 'qr.png'}, {out / 'qr.svg'}")
