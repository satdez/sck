"""Cut a Gemini 2x2 icon sheet (objects on light tiles with white gutters) into transparent PNGs.

    python -I scripts/icons/cut-tiles.py <sheet.png> <out-dir> name1 name2 name3 name4 [--size 512] [--tol 7]

Names are in reading order (top-left, top-right, bottom-left, bottom-right). Unlike slice.mjs (one flat background,
objects found as connected pieces), each tile here has its own light grey plate, so the tile is found per quadrant
and its background is modelled as a plane fitted to the tile's border (Gemini's plates carry a faint gradient).
The background is flood-filled from the tile edge with a tight tolerance, so off-white parts of an object (paper,
an envelope) survive as long as their edge is shaded; the edge is then feathered and de-fringed against the plate.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

args = sys.argv[1:]


def flag(k, d):
    if f"--{k}" in args:
        i = args.index(f"--{k}")
        v = args[i + 1]
        del args[i : i + 2]
        return type(d)(v)
    return d


SIZE = flag("size", 512)
TOL = flag("tol", 7.0)
src, out, *names = args
assert len(names) == 4, "four names, in reading order"

img = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
H, W, _ = img.shape
plate = img.min(axis=2) < 252  # anything not the white gutter

for q, name in enumerate(names):
    qy, qx = divmod(q, 2)
    ys, xs = slice(qy * H // 2, (qy + 1) * H // 2), slice(qx * W // 2, (qx + 1) * W // 2)
    m = plate[ys, xs]
    # the tile: rows/columns that are mostly plate
    rows = np.where(m.mean(axis=1) > 0.6)[0]
    cols = np.where(m.mean(axis=0) > 0.6)[0]
    y0, y1 = rows[0] + ys.start + 8, rows[-1] + ys.start - 8
    x0, x1 = cols[0] + xs.start + 8, cols[-1] + xs.start - 8
    t = img[y0:y1, x0:x1]
    h, w, _ = t.shape

    # background plane fitted to the tile border, per channel
    yy, xx = np.mgrid[0:h, 0:w]
    ring = np.zeros((h, w), bool)
    ring[:6], ring[-6:], ring[:, :6], ring[:, -6:] = True, True, True, True
    A = np.stack([xx[ring], yy[ring], np.ones(ring.sum())], 1)
    bg = np.empty_like(t)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A, t[..., c][ring], rcond=None)
        bg[..., c] = coef[0] * xx + coef[1] * yy + coef[2]

    smooth = ndi.gaussian_filter(t, (1.2, 1.2, 0))
    dist = np.sqrt(((smooth - bg) ** 2).sum(2))
    near = dist < TOL
    lab, _ = ndi.label(near)
    edge_labels = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bgmask = np.isin(lab, edge_labels[edge_labels > 0])
    # enclosed plate (inside a chain link, a bag handle, a gear) is background too, once it is more than a speck
    hole_ids = np.setdiff1d(np.unique(lab[near & ~bgmask]), [0])
    if len(hole_ids):
        hs = ndi.sum(near, lab, hole_ids)
        bgmask |= np.isin(lab, hole_ids[hs > 600])
    obj = ~bgmask
    obj = ndi.binary_opening(obj, iterations=2)
    # keep the large pieces (the object and its parts), drop specks
    lab2, n2 = ndi.label(obj)
    if n2:
        sizes = ndi.sum(obj, lab2, range(1, n2 + 1))
        keep = np.isin(lab2, 1 + np.where(sizes > max(400, sizes.max() * 0.004))[0])
    else:
        keep = obj
    # fill only pinholes the tolerance left inside the object
    filled = ndi.binary_fill_holes(keep)
    lab3, n3 = ndi.label(filled & ~keep)
    if n3:
        hs = ndi.sum(filled & ~keep, lab3, range(1, n3 + 1))
        keep |= np.isin(lab3, 1 + np.where(hs <= 600)[0])
    obj = keep

    # feathered edge: inside a 3px band, alpha follows the colour distance from the plate
    inner = ndi.binary_erosion(obj, iterations=3)
    band = obj & ~inner
    raw = np.sqrt(((t - bg) ** 2).sum(2))
    alpha = obj.astype(np.float32)
    alpha[band] = np.clip(raw[band] / 28.0, 0, 1)
    alpha = ndi.gaussian_filter(alpha, 0.7) * ndi.binary_dilation(obj, iterations=1)
    alpha = np.clip(alpha, 0, 1)

    # de-fringe: remove the plate colour mixed into semi-transparent edge pixels
    a3 = np.maximum(alpha[..., None], 1e-3)
    rgb = np.clip((t - (1 - a3) * bg) / a3, 0, 255)
    rgb[alpha < 0.999] = np.where(alpha[alpha < 0.999, None] > 0.05, rgb[alpha < 0.999], t[alpha < 0.999])

    # crop to the object, square it with even padding, scale
    ys_, xs_ = np.where(alpha > 0.02)
    by0, by1, bx0, bx1 = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1
    rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)[by0:by1, bx0:bx1]
    side = int(max(by1 - by0, bx1 - bx0) * 1.06)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(Image.fromarray(rgba, "RGBA"), ((side - (bx1 - bx0)) // 2, (side - (by1 - by0)) // 2))
    canvas.resize((SIZE, SIZE), Image.LANCZOS).save(f"{out}/{name}.png", optimize=True)
    print(name, "ok")
