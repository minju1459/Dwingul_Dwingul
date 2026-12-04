"""원본 이미지를 게임용으로 손질한다.

- 캐릭터: 흰 배경을 지우고(가장자리에서 이어진 흰 영역만), 여백을 잘라 512px 높이 PNG로
- 산타/루돌프: 반으로 나눠 각각 저장
- UI 키트: 이모트·액션 아이콘을 잘라 투명 배경으로
- 로고·타이틀: 웹용 WebP로 압축

실행: python3 art/process.py  (프로젝트 루트에서)
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

SRC = Path("art/src")
OUT = Path("public")


def remove_light_bg(im: Image.Image, light=243, spread=12) -> Image.Image:
    """테두리에서 이어진 밝고 무채색인 영역을 배경으로 보고 투명하게 만든다."""
    a = np.asarray(im.convert("RGB")).astype(np.int16)
    mx, mn = a.max(axis=2), a.min(axis=2)
    bgish = (mn > light) & ((mx - mn) < spread)
    labels, _ = ndimage.label(bgish)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    border = border[border > 0]
    bg = np.isin(labels, border)
    # 가장자리를 살짝 부드럽게
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    alpha_img = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA")
    out.putalpha(alpha_img)
    return out


def remove_dark_bg(im: Image.Image, dark=60) -> Image.Image:
    a = np.asarray(im.convert("RGB")).astype(np.int16)
    # 남색 배경(#18213a 근처, 가운데로 갈수록 살짝 밝음)
    bgish = (a.max(axis=2) < dark) & (a[..., 2] >= a[..., 0] + 8) & (a[..., 2] - a[..., 1] < 40)
    labels, _ = ndimage.label(bgish)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    border = border[border > 0]
    bg = np.isin(labels, border)
    alpha = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert("RGBA")
    out.putalpha(alpha)
    return out


def clean_character(im: Image.Image) -> Image.Image:
    """발밑의 연한 그림자를 지우고, 가장 큰 덩어리(캐릭터)만 남긴다."""
    a = np.asarray(im).copy()
    rgb = a[..., :3].astype(np.int16)
    h = a.shape[0]
    alpha_rows = np.where(a[..., 3].max(axis=1) > 20)[0]
    bottom = alpha_rows.max() if len(alpha_rows) else h - 1
    zone = np.zeros(a.shape[:2], bool)
    zone[int(bottom - (bottom * 0.13)) :, :] = True
    shadowish = (rgb.min(axis=2) > 170) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 22)
    a[zone & shadowish, 3] = 0
    solid = a[..., 3] > 40
    labels, n = ndimage.label(solid)
    if n > 1:
        sizes = ndimage.sum(solid, labels, range(1, n + 1))
        keep = labels == (int(np.argmax(sizes)) + 1)
        keep = ndimage.binary_dilation(keep, iterations=2)
        a[~keep, 3] = 0
    return Image.fromarray(a)


def trim(im: Image.Image, pad=6) -> Image.Image:
    bbox = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    if not bbox:
        return im
    l, t, r, b = bbox
    return im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))


def fit_h(im: Image.Image, h: int) -> Image.Image:
    w = round(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS)


def main() -> None:
    (OUT / "characters").mkdir(parents=True, exist_ok=True)
    (OUT / "icons").mkdir(parents=True, exist_ok=True)
    (OUT / "images").mkdir(parents=True, exist_ok=True)

    for cid in ["bori", "somi", "kongkong", "gyuli"]:
        im = trim(clean_character(remove_light_bg(Image.open(SRC / f"{cid}.png"))))
        fit_h(im, 512).save(OUT / "characters" / f"{cid}.png", optimize=True)

    sr = remove_light_bg(Image.open(SRC / "santa_rudolph.png"))
    w = sr.width
    fit_h(trim(clean_character(sr.crop((0, 0, w // 2, sr.height)))), 512).save(OUT / "characters" / "santa.png", optimize=True)
    fit_h(trim(clean_character(sr.crop((w // 2, 0, w, sr.height)))), 512).save(OUT / "characters" / "rudolph.png", optimize=True)

    # UI 키트 아이콘 (1344x768 기준 좌표, 동그란 회색 단추)
    kit = Image.open(SRC / "ui_kit.png").convert("RGBA")
    centers = {
        "act-ball": (959, 365), "act-hand": (1088, 365), "act-sit": (1217, 365),
        "i-clock": (123, 511), "i-snow": (245, 511), "i-crown": (367, 511), "i-people": (489, 510),
        "i-gear": (611, 510), "i-gift": (732, 511), "i-fire": (854, 510), "i-camera": (976, 511),
        "i-cocoa": (1098, 510), "i-ornament": (1220, 511),
        "e-wave": (123, 643), "e-heart": (245, 643), "e-clap": (367, 643), "e-bow": (489, 643),
        "e-yawn": (610, 643), "e-snow": (732, 643),
    }
    r = 52
    for name, (cx, cy) in centers.items():
        tile = kit.crop((cx - r, cy - r, cx + r, cy + r))
        mask = Image.new("L", tile.size, 0)
        m = np.zeros((2 * r, 2 * r), np.uint8)
        yy, xx = np.mgrid[0 : 2 * r, 0 : 2 * r]
        m[(xx - r + 0.5) ** 2 + (yy - r + 0.5) ** 2 <= (r - 2) ** 2] = 255
        mask = Image.fromarray(m).filter(ImageFilter.GaussianBlur(0.7))
        tile.putalpha(mask)
        tile.resize((96, 96), Image.LANCZOS).save(OUT / "icons" / f"{name}.png", optimize=True)

    # 소원 오너먼트 5색 (선택 화면용)
    orn = remove_dark_bg(Image.open(SRC / "ornaments.png"))
    xs = [158, 415, 672, 929, 1186]
    for i, cx in enumerate(xs):
        t = trim(orn.crop((cx - 125, 150, cx + 125, 520)))
        fit_h(t, 160).save(OUT / "icons" / f"ornament-{i}.png", optimize=True)


    logo = Image.open(SRC / "logo.png").convert("RGB").crop((40, 300, 990, 730))
    logo.save(OUT / "images" / "logo.webp", quality=88)
    logo_t = trim(remove_dark_bg(Image.open(SRC / "logo.png"), dark=105).crop((40, 300, 990, 730)))
    logo_t.save(OUT / "images" / "logo.png", optimize=True)
    for n in ["title_16x9", "title_9x16"]:
        Image.open(SRC / f"{n}.png").convert("RGB").save(OUT / "images" / f"{n}.webp", quality=84)
    print("done")


if __name__ == "__main__":
    main()
