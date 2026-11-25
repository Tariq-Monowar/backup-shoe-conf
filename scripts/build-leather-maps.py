#!/usr/bin/env python3
"""
Leather texture pipeline (Leather Rendering Guide, §4 Step 1).

Turns raw swatch photos in public/textures/ into render-ready map pairs in
public/textures/leathers/:

  <key>-albedo.jpg   sRGB base colour: square, power-of-two, seamlessly
                     tileable, with the photo's lighting gradient removed.
  <key>-height.png   8-bit grayscale height map: #808080 = neutral surface,
                     lighter = raised grain, darker = pores / creases.

Run from the project root:  pnpm textures:build
Requires: Python 3, Pillow, NumPy.
"""

from __future__ import annotations

import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "public" / "textures"
OUT_DIR = SRC_DIR / "leathers"


@dataclass(frozen=True)
class MapSpec:
    source: str
    size: int  # output edge length in px (power of two)
    crop: float = 0.0  # fraction trimmed from every border before squaring
    delight_sigma: float = 1 / 6  # illumination blur radius, fraction of size
    grain_sigma: float = 0.02  # high-pass radius for height, fraction of size
    height_denoise: float = 0.6  # px blur that removes JPEG ringing from height
    albedo_contrast: float = 1.0  # <1 flattens colour variation (tintable hides)


# Keys are referenced by data/customizerConfig.ts (LEATHER_TEXTURES).
SPECS: dict[str, MapSpec] = {
    "calfskin": MapSpec("kalbleder-vitello.jpg", 512, crop=0.02, albedo_contrast=0.6),
    "nappa": MapSpec("nappa.jpg", 512, crop=0.02, albedo_contrast=0.5),
    "softvelour": MapSpec("softvelour.png", 1024, grain_sigma=0.01, height_denoise=1.2, albedo_contrast=0.7),
    "nubuck": MapSpec("nubuk.jpg", 1024, grain_sigma=0.015, height_denoise=1.2, albedo_contrast=0.7),
    "deerskin": MapSpec("hirschleder.jpg", 1024, grain_sigma=0.03, albedo_contrast=0.6),
    "crocodile": MapSpec("pelle-coccodrillo.png", 512, crop=0.01, grain_sigma=0.08),
    "python": MapSpec("python.jpg", 512, crop=0.05, grain_sigma=0.04),
    "mesh-braun": MapSpec("mesh_braun.png", 512, crop=0.01, grain_sigma=0.05),
    "mesh": MapSpec("mesh.jpg", 512, grain_sigma=0.05, albedo_contrast=0.8),
    "performance": MapSpec("performance.jpg", 512, grain_sigma=0.05, albedo_contrast=0.8),
    "softtouch": MapSpec("softtouch.jpg", 512, crop=0.04, grain_sigma=0.04, albedo_contrast=0.7),
}

LUMA = np.array([0.2126, 0.7152, 0.0722], dtype=np.float64)


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(c: np.ndarray) -> np.ndarray:
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def load_square(spec: MapSpec) -> np.ndarray:
    """Load, trim, centre-crop to square and resample. Returns linear RGB."""
    img = Image.open(SRC_DIR / spec.source).convert("RGB")
    w, h = img.size
    trim_x, trim_y = int(w * spec.crop), int(h * spec.crop)
    img = img.crop((trim_x, trim_y, w - trim_x, h - trim_y))
    w, h = img.size
    edge = min(w, h)
    left, top = (w - edge) // 2, (h - edge) // 2
    img = img.crop((left, top, left + edge, top + edge))
    img = img.resize((spec.size, spec.size), Image.Resampling.LANCZOS)
    return srgb_to_linear(np.asarray(img, dtype=np.float64) / 255.0)


def blur_periodic(x: np.ndarray, sigma_px: float) -> np.ndarray:
    """Gaussian blur with wrap-around borders (via FFT), per channel."""
    if sigma_px <= 0:
        return x
    n = x.shape[0]
    f = np.fft.fftfreq(n)
    g = np.exp(-2 * (np.pi * sigma_px) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))
    if x.ndim == 2:
        return np.real(np.fft.ifft2(np.fft.fft2(x) * g))
    return np.stack([blur_periodic(x[..., c], sigma_px) for c in range(x.shape[2])], -1)


def periodic_component(u: np.ndarray) -> np.ndarray:
    """
    Moisan's periodic + smooth decomposition: removes the border discontinuity
    that makes a photo tile with visible seams, without blurring any detail.
    """
    if u.ndim == 3:
        return np.stack([periodic_component(u[..., c]) for c in range(u.shape[2])], -1)
    m, n = u.shape
    v = np.zeros_like(u)
    v[0, :] += u[-1, :] - u[0, :]
    v[-1, :] += u[0, :] - u[-1, :]
    v[:, 0] += u[:, -1] - u[:, 0]
    v[:, -1] += u[:, 0] - u[:, -1]
    q = np.arange(m)[:, None]
    r = np.arange(n)[None, :]
    denom = 2 * np.cos(2 * np.pi * q / m) + 2 * np.cos(2 * np.pi * r / n) - 4
    denom[0, 0] = 1.0
    s_hat = np.fft.fft2(v) / denom
    s_hat[0, 0] = 0.0
    return u - np.real(np.fft.ifft2(s_hat))


def build(key: str, spec: MapSpec) -> None:
    size = spec.size
    albedo = periodic_component(load_square(spec))

    # Flat lighting: divide out the low-frequency illumination of the photo.
    lum = albedo @ LUMA
    illum = blur_periodic(lum, spec.delight_sigma * size)
    albedo = albedo * (lum.mean() / np.maximum(illum, 1e-4))[..., None]

    # Height: band-passed luminance, centred on mid-grey.
    lum = albedo @ LUMA
    detail = lum - blur_periodic(lum, spec.grain_sigma * size)
    detail = blur_periodic(detail, spec.height_denoise)
    spread = np.percentile(np.abs(detail), 99.5) or 1.0
    height = 0.5 + 0.5 * np.clip(detail / spread, -1.0, 1.0)

    mean = albedo.reshape(-1, 3).mean(0)
    albedo = mean + (albedo - mean) * spec.albedo_contrast

    save_maps(key, albedo, height)
    print(f"  {key:<12} {spec.source:<24} -> {size}px  (height mean {height.mean():.3f})")


def save_maps(key: str, albedo: np.ndarray, height: np.ndarray) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    albedo_8 = np.round(linear_to_srgb(albedo) * 255).astype(np.uint8)
    height_8 = np.round(np.clip(height, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(albedo_8, "RGB").save(OUT_DIR / f"{key}-albedo.jpg", quality=92, optimize=True)
    Image.fromarray(height_8, "L").save(OUT_DIR / f"{key}-height.png", optimize=True)


def build_cord(key: str, size: int = 1024) -> None:
    """
    Procedural lace / cord textile: thousands of short, randomly oriented yarn
    fibres layered on top of each other (later fibres sit higher). Drawn
    wrap-around at 2x and downsampled, so it is seamless and anti-aliased. It
    has no dominant direction, so it reads correctly under triplanar mapping
    on curved laces.
    """
    rng = np.random.default_rng(7)
    big = size * 2
    canvas = Image.new("L", (big, big), 30)
    draw = ImageDraw.Draw(canvas)
    for _ in range(80000):
        x, y = rng.uniform(0, big, 2)
        angle = rng.uniform(0, np.pi)
        half = rng.uniform(8, 20)
        dx, dy = np.cos(angle) * half, np.sin(angle) * half
        width = int(rng.integers(3, 6))
        shade = int(rng.uniform(80, 255))
        for ox in (-big, 0, big):
            for oy in (-big, 0, big):
                draw.line([(x - dx + ox, y - dy + oy), (x + dx + ox, y + dy + oy)], fill=shade, width=width)
    fibres = np.asarray(canvas.resize((size, size), Image.Resampling.LANCZOS), dtype=np.float64) / 255
    fibres = blur_periodic(fibres, 0.7)

    detail = fibres - blur_periodic(fibres, 0.03 * size)
    spread = np.percentile(np.abs(detail), 99.5) or 1.0
    height = 0.5 + 0.5 * np.clip(detail / spread, -1.0, 1.0)
    grey = 0.62 + 0.3 * (fibres - fibres.mean())  # linear, tinted in the shader
    save_maps(key, np.repeat(grey[..., None], 3, axis=-1), height)
    print(f"  {key:<12} {'(procedural)':<24} -> {size}px")


PROCEDURAL = {"cord": build_cord}


def main(keys: list[str]) -> None:
    known = [*SPECS, *PROCEDURAL]
    selected = keys or known
    unknown = [k for k in selected if k not in known]
    if unknown:
        sys.exit(f"Unknown texture key(s): {', '.join(unknown)}. Known: {', '.join(known)}")
    print(f"Building leather maps -> {OUT_DIR.relative_to(ROOT)}")
    for key in selected:
        if key in PROCEDURAL:
            PROCEDURAL[key](key)
        else:
            build(key, SPECS[key])


if __name__ == "__main__":
    main(sys.argv[1:])
