"""
Sculpts the LazyGoose figurine (scripts/.out/goose-raw.glb) and bakes its
contact shadow (public/models/goose-shadow.png).

The goose is modelled as a signed-distance field: anatomical volumes (body,
neck, head, wings, tail, feet, beak) are blended with smooth unions so the
result reads as one continuous, cast object rather than assembled parts.
The field is meshed with marching cubes, smoothed, decimated and exported
as separate material groups (ceramic body, beak + feet, closed eyes).

Pose: taken from the official logo — the goose is lying flat, asleep, neck
stretched forward along the ground, one wing sprawled out, feet up behind.

Run:  python scripts/sculpt-goose.py   (needs numpy, scikit-image, trimesh,
      fast-simplification), then compress with:
      npx gltfpack -i scripts/.out/goose-raw.glb -o public/models/goose.glb -cc -kn -vp 16 -vn 14
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import numpy as np
import trimesh
from skimage import measure

VOX = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0085  # voxel size (model is ~3.4 units long)
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "scripts" / ".out" / "goose-raw.glb"  # uncompressed intermediate (git-ignored)
PUBLIC = ROOT / "public" / "models"


# --------------------------------------------------------------------------- #
# SDF primitives (after Inigo Quilez)                                          #
# --------------------------------------------------------------------------- #
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def rot(p, yaw=0.0, pitch=0.0, roll=0.0):
    """Rotate points into a primitive's local frame (inverse rotation)."""
    x, y, z = p
    # yaw about Y
    c, s = math.cos(-yaw), math.sin(-yaw)
    x, z = c * x + s * z, -s * x + c * z
    # pitch about Z
    c, s = math.cos(-pitch), math.sin(-pitch)
    x, y = c * x - s * y, s * x + c * y
    # roll about X
    c, s = math.cos(-roll), math.sin(-roll)
    y, z = c * y - s * z, s * y + c * z
    return x, y, z


def fwd(v, yaw=0.0, pitch=0.0, roll=0.0):
    """Local → world rotation (inverse of rot)."""
    x, y, z = v
    c, s = math.cos(roll), math.sin(roll)
    y, z = c * y - s * z, s * y + c * z
    c, s = math.cos(pitch), math.sin(pitch)
    x, y = c * x - s * y, s * x + c * y
    c, s = math.cos(yaw), math.sin(yaw)
    x, z = c * x + s * z, -s * x + c * z
    return np.array([x, y, z])


def ellipsoid(p, c, r, yaw=0.0, pitch=0.0, roll=0.0):
    x, y, z = rot((p[0] - c[0], p[1] - c[1], p[2] - c[2]), yaw, pitch, roll)
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)


def round_cone(p, a, b, r1, r2):
    """Capsule between points a and b with radii r1 → r2."""
    pa = [p[i] - a[i] for i in range(3)]
    ba = [b[i] - a[i] for i in range(3)]
    l2 = sum(v * v for v in ba)
    h = np.clip(sum(pa[i] * ba[i] for i in range(3)) / l2, 0.0, 1.0)
    d = np.sqrt(sum((pa[i] - ba[i] * h) ** 2 for i in range(3)))
    return d - (r1 + (r2 - r1) * h)


def tube(p, pts, radii, k):
    """Smoothly blended chain of tapered capsules along a polyline."""
    d = None
    for i in range(len(pts) - 1):
        seg = round_cone(p, pts[i], pts[i + 1], radii[i], radii[i + 1])
        d = seg if d is None else smin(d, seg, k)
    return d


def bezier(p0, p1, p2, p3, n):
    t = np.linspace(0, 1, n)[:, None]
    pts = (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t**2 * p2 + t**3 * p3
    return [tuple(q) for q in pts]


# --------------------------------------------------------------------------- #
# Anatomy                                                                      #
# --------------------------------------------------------------------------- #
GROUND = 0.0


def floor_cut(d, p, k=0.05):
    # Flatten the underside so the figurine rests on the ground plane.
    return smax(d, GROUND - p[1], k)


NECK = bezier(np.array([0.60, 0.52, 0.02]), np.array([1.02, 0.56, 0.04]),
              np.array([1.34, 0.27, 0.10]), np.array([1.70, 0.215, 0.14]), 8)
NECK_R = list(np.linspace(0.31, 0.17, len(NECK)))
HEAD_C = (1.90, 0.235, 0.16)
HEAD_R = (0.31, 0.225, 0.235)
HEAD_ROT = dict(yaw=-0.12, roll=0.16)


def flat_capsule(p, a, b, r1, r2, flat, up=(0.0, 1.0, 0.0)):
    """Tapered capsule squashed along `up` — a ribbon-like wing section."""
    up = np.array(up) / np.linalg.norm(up)
    pa = [p[i] - a[i] for i in range(3)]
    h_up = sum(pa[i] * up[i] for i in range(3))
    q = [pa[i] + up[i] * h_up * (1.0 / flat - 1.0) for i in range(3)]  # stretch distance along up
    ba = [b[i] - a[i] for i in range(3)]
    l2 = sum(v * v for v in ba)
    h = np.clip(sum(q[i] * ba[i] for i in range(3)) / l2, 0.0, 1.0)
    d = np.sqrt(sum((q[i] - ba[i] * h) ** 2 for i in range(3)))
    return (d - (r1 + (r2 - r1) * h)) * flat


def wing_sprawl(p):
    # Near wing, rooted at the shoulder and fanned out lazily across the ground:
    # thick rounded leading edge, thinning to a fine trailing edge.
    up = (0.0, 1.0, 0.18)
    d = flat_capsule(p, (0.30, 0.36, 0.48), (-0.20, 0.16, 1.02), 0.26, 0.22, 0.42, up)
    d = smin(d, flat_capsule(p, (-0.12, 0.17, 0.95), (-0.86, 0.11, 1.24), 0.22, 0.05, 0.36, up), 0.14)
    return d


def body_sdf(p):
    # Plump body lying flat, rear lifted into an upturned tail.
    d = ellipsoid(p, (-0.05, 0.42, 0.0), (0.98, 0.46, 0.64), pitch=0.10)
    d = smin(d, ellipsoid(p, (0.46, 0.36, 0.0), (0.54, 0.36, 0.54)), 0.26)        # breast
    d = smin(d, ellipsoid(p, (-0.30, 0.62, 0.0), (0.55, 0.26, 0.46), pitch=0.12), 0.25)  # back hump
    d = smin(d, round_cone(p, (-0.70, 0.62, 0.0), (-1.12, 0.80, 0.0), 0.24, 0.07), 0.24)  # tapered tail tuft
    # Folded far wing on the back: a crisp, low-blend overlay so its edge reads.
    d = smin(d, ellipsoid(p, (-0.20, 0.70, -0.30), (0.74, 0.17, 0.33), yaw=0.18, pitch=0.16, roll=-0.38), 0.05)
    d = smin(d, wing_sprawl(p), 0.05)
    d = smin(d, tube(p, NECK, NECK_R, 0.12), 0.18)
    d = smin(d, ellipsoid(p, HEAD_C, HEAD_R, **HEAD_ROT), 0.12)
    return floor_cut(d, p)


def beak_sdf(p):
    # Broad, gently flattened goose bill resting on the ground.
    d = ellipsoid(p, (2.12, 0.165, 0.20), (0.22, 0.085, 0.115), yaw=-0.12)
    d = smin(d, ellipsoid(p, (2.30, 0.13, 0.225), (0.16, 0.06, 0.085), yaw=-0.12, pitch=-0.12), 0.06)
    d = smax(d, -(ellipsoid(p, HEAD_C, (0.27, 0.19, 0.20), **HEAD_ROT)), 0.03)  # tuck into head
    return floor_cut(d, p, 0.03)


def feet_sdf(p):
    # Feet stretched out behind, soles up — low enough to stay hidden from the front.
    d = None
    for z, yaw in ((0.24, 0.30), (-0.20, -0.22)):
        leg = round_cone(p, (-0.78, 0.26, z * 0.8), (-1.10, 0.25, z), 0.07, 0.05)
        f = leg
        for t, a in ((-1, -0.42), (0, 0.0), (1, 0.42)):     # three toes fanning out
            tip = (-1.10 - 0.30 * math.cos(a + yaw), 0.30, z + 0.30 * math.sin(a + yaw))
            f = smin(f, round_cone(p, (-1.10, 0.25, z), tip, 0.035, 0.03), 0.03)
        web = ellipsoid(p, (-1.28, 0.28, z + 0.06 * math.sin(yaw)), (0.19, 0.022, 0.15), yaw=yaw, pitch=-0.18)
        f = smin(f, web, 0.035)
        d = f if d is None else np.minimum(d, f)
    return d


# --------------------------------------------------------------------------- #
# Meshing                                                                      #
# --------------------------------------------------------------------------- #
def field_and_grad(fn, v, h=1e-3):
    p = (v[:, 0], v[:, 1], v[:, 2])
    d = fn(p)
    g = np.stack(
        [
            fn((v[:, 0] + h, v[:, 1], v[:, 2])) - fn((v[:, 0] - h, v[:, 1], v[:, 2])),
            fn((v[:, 0], v[:, 1] + h, v[:, 2])) - fn((v[:, 0], v[:, 1] - h, v[:, 2])),
            fn((v[:, 0], v[:, 1], v[:, 2] + h)) - fn((v[:, 0], v[:, 1], v[:, 2] - h)),
        ],
        axis=1,
    )
    g /= np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
    return d, g


def mesh_field(fn, lo, hi, target_faces, smooth_iter=22):
    xs = np.arange(lo[0], hi[0], VOX)
    ys = np.arange(lo[1] - VOX, hi[1], VOX)
    zs = np.arange(lo[2], hi[2], VOX)
    X, Y, Z = np.meshgrid(xs, ys, zs, indexing="ij")
    field = fn((X, Y, Z)).astype(np.float32)
    verts, faces, _, _ = measure.marching_cubes(field, 0.0, spacing=(VOX, VOX, VOX))
    verts += np.array([xs[0], ys[0], zs[0]])
    m = trimesh.Trimesh(verts, faces[:, ::-1], process=True)
    trimesh.smoothing.filter_taubin(m, lamb=0.5, nu=-0.53, iterations=smooth_iter)
    if len(m.faces) > target_faces:
        m = m.simplify_quadric_decimation(face_count=target_faces)
    trimesh.smoothing.filter_taubin(m, lamb=0.5, nu=-0.53, iterations=10)
    m.fix_normals()
    # Snap vertices back onto the exact surface, then shade with the field's
    # analytic gradient: perfectly smooth normals independent of triangulation.
    v = m.vertices.copy()
    for _ in range(3):
        d, g = field_and_grad(fn, v)
        v -= d[:, None] * g
    _, g = field_and_grad(fn, v)
    m = trimesh.Trimesh(v, m.faces, vertex_normals=g, process=False)
    print(f"  {fn.__name__}: {len(m.vertices)} verts, {len(m.faces)} faces", file=sys.stderr)
    return m


def eye_arc(n=28, r=0.0095):
    """A closed, sleeping eye: a slim arc lying on the head's camera-side surface."""
    pts = []
    for t in np.linspace(-1, 1, n):
        a = 0.30 + 0.17 * t                 # forward along the head
        b = 0.30 + 0.10 * (1 - t * t)       # arc bows upward → reads as a closed lid ( ︶ )
        c = math.sqrt(max(1 - a * a - b * b, 0.0))
        local = np.array([a * HEAD_R[0], b * HEAD_R[1], c * HEAD_R[2]]) * 1.012
        pts.append(np.array(HEAD_C) + fwd(local, **HEAD_ROT))
    pts = np.array(pts)
    rings, faces = [], []
    seg = 8
    for i, c in enumerate(pts):
        t = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        t /= np.linalg.norm(t)
        a = np.cross(t, [0, 1.0, 0]); a /= np.linalg.norm(a)
        b = np.cross(t, a)
        taper = 0.45 + 0.55 * math.sin(math.pi * i / (n - 1))
        for j in range(seg):
            ang = 2 * math.pi * j / seg
            rings.append(c + r * taper * (math.cos(ang) * a + math.sin(ang) * b))
    for i in range(n - 1):
        for j in range(seg):
            a0, a1 = i * seg + j, i * seg + (j + 1) % seg
            b0, b1 = a0 + seg, a1 + seg
            faces += [[a0, b0, a1], [a1, b0, b1]]
    m = trimesh.Trimesh(np.array(rings), np.array(faces), process=True)
    m.fix_normals()
    return m


SHADOW_EXTENT = (2.6, 1.7)  # half-size in x, z of the baked shadow plane (world units)


def bake_shadow(shift, px=0.0125):
    """Soft contact shadow baked from the field itself: occlusion weighted by height."""
    from PIL import Image
    from scipy import ndimage as ndi

    hx, hz = SHADOW_EXTENT
    xs = np.arange(-hx, hx, px) - shift[0]
    zs = np.arange(-hz, hz, px) - shift[2]
    X, Z = np.meshgrid(xs, zs, indexing="xy")
    occ = np.zeros_like(X)
    for y in np.linspace(0.01, 0.6, 16):
        Y = np.full_like(X, y)
        inside = np.minimum(np.minimum(body_sdf((X, Y, Z)), beak_sdf((X, Y, Z))), feet_sdf((X, Y, Z))) < 0
        occ += inside * math.exp(-y / 0.16)
    occ /= occ.max()
    tight = ndi.gaussian_filter(occ, 2.0)
    wide = ndi.gaussian_filter(occ, 14.0)
    a = np.clip(0.95 * tight + 0.55 * wide, 0, 1)
    img = Image.fromarray((a * 255).astype(np.uint8), "L")
    out = PUBLIC / "goose-shadow.png"
    img.save(out, optimize=True)
    print(f"wrote {out} {img.size}", file=sys.stderr)


def main():
    print("sculpting…", file=sys.stderr)
    body = mesh_field(body_sdf, (-1.45, 0.0, -0.80), (2.30, 1.00, 1.45), 44000)
    beak = mesh_field(beak_sdf, (1.85, 0.0, 0.05), (2.55, 0.32, 0.40), 2400, smooth_iter=8)
    feet = mesh_field(feet_sdf, (-1.60, 0.12, -0.70), (-0.65, 0.45, 0.70), 3600, smooth_iter=8)
    eye = eye_arc()

    # Centre on the ground footprint so (0,0,0) sits under the sculpture.
    lo, hi = body.bounds
    shift = np.array([-(lo[0] + hi[0]) / 2, 0.0, -(lo[2] + hi[2]) / 2])
    scene = trimesh.Scene()
    for name, m in (("body", body), ("beak", beak), ("feet", feet), ("eye", eye)):
        m.apply_translation(shift)
        m.visual = trimesh.visual.ColorVisuals(m)  # materials are assigned in three.js
        scene.add_geometry(m, node_name=name, geom_name=name)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    scene.export(OUT)
    bake_shadow(shift)
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB); footprint {hi - lo}", file=sys.stderr)


if __name__ == "__main__":
    main()
