#!/usr/bin/env python3
"""
Precision glTF 2.0 Binary (.glb) Procedural CAD Asset Pipeline for v5 (THE INTERGALACTIC ENGINEER).
Generates 8 cohesive, multi-node, articulated PBR .glb models with smooth/faceted normals and named
child nodes for independent runtime animation via Three.js GLTFLoader.
"""

from __future__ import annotations
import json
import math
import struct
from pathlib import Path
from typing import List, Tuple, Dict, Any

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "models"
OUT_DIR.mkdir(parents=True, exist_ok=True)

Vec3 = Tuple[float, float, float]


def v_sub(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def v_cross(a: Vec3, b: Vec3) -> Vec3:
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def v_norm(a: Vec3) -> Vec3:
    l = math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
    if l < 1e-9:
        return (0.0, 1.0, 0.0)
    return (a[0] / l, a[1] / l, a[2] / l)


def xform_pt(p: Vec3, tx=0.0, ty=0.0, tz=0.0, rx=0.0, ry=0.0, rz=0.0, sx=1.0, sy=1.0, sz=1.0) -> Vec3:
    x, y, z = p[0] * sx, p[1] * sy, p[2] * sz
    if rx:
        c, s = math.cos(rx), math.sin(rx)
        y, z = y * c - z * s, y * s + z * c
    if ry:
        c, s = math.cos(ry), math.sin(ry)
        x, z = x * c + z * s, -x * s + z * c
    if rz:
        c, s = math.cos(rz), math.sin(rz)
        x, y = x * c - y * s, x * s + y * c
    return (x + tx, y + ty, z + tz)


def xform_dir(n: Vec3, rx=0.0, ry=0.0, rz=0.0, sx=1.0, sy=1.0, sz=1.0) -> Vec3:
    x, y, z = n[0] / (sx or 1.0), n[1] / (sy or 1.0), n[2] / (sz or 1.0)
    if rx:
        c, s = math.cos(rx), math.sin(rx)
        y, z = y * c - z * s, y * s + z * c
    if ry:
        c, s = math.cos(ry), math.sin(ry)
        x, z = x * c + z * s, -x * s + z * c
    if rz:
        c, s = math.cos(rz), math.sin(rz)
        x, y = x * c - y * s, x * s + y * c
    return v_norm((x, y, z))


class MeshData:
    def __init__(self) -> None:
        self.positions: List[Vec3] = []
        self.normals: List[Vec3] = []
        self.indices: List[int] = []

    def add_mesh(self, other: "MeshData", tx=0.0, ty=0.0, tz=0.0, rx=0.0, ry=0.0, rz=0.0, sx=1.0, sy=1.0, sz=1.0) -> "MeshData":
        base = len(self.positions)
        for p in other.positions:
            self.positions.append(xform_pt(p, tx, ty, tz, rx, ry, rz, sx, sy, sz))
        for n in other.normals:
            self.normals.append(xform_dir(n, rx, ry, rz, sx, sy, sz))
        for idx in other.indices:
            self.indices.append(base + idx)
        return self

    def add_quad(self, p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, n: Vec3 | None = None) -> None:
        if n is None:
            n = v_norm(v_cross(v_sub(p1, p0), v_sub(p2, p0)))
        b = len(self.positions)
        self.positions.extend([p0, p1, p2, p3])
        self.normals.extend([n, n, n, n])
        self.indices.extend([b, b + 1, b + 2, b, b + 2, b + 3])

    def add_tri(self, p0: Vec3, p1: Vec3, p2: Vec3, n: Vec3 | None = None) -> None:
        if n is None:
            n = v_norm(v_cross(v_sub(p1, p0), v_sub(p2, p0)))
        b = len(self.positions)
        self.positions.extend([p0, p1, p2])
        self.normals.extend([n, n, n])
        self.indices.extend([b, b + 1, b + 2])


def prim_box(w: float, h: float, d: float, bevel: float = 0.0) -> MeshData:
    m = MeshData()
    hx, hy, hz = w * 0.5, h * 0.5, d * 0.5
    if bevel <= 0.0:
        faces = [
            ((-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz), (0, 0, 1)),
            ((hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz), (0, 0, -1)),
            ((hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz), (1, 0, 0)),
            ((-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz), (-1, 0, 0)),
            ((-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz), (0, 1, 0)),
            ((-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz), (0, -1, 0)),
        ]
        for p0, p1, p2, p3, n in faces:
            m.add_quad(p0, p1, p2, p3, n)
        return m
    # Chamfered rounded box via superellipsoid grid
    segs_u, segs_v = 20, 14
    power = max(0.18, min(0.85, bevel * 2.5))
    def sgn_pow(val: float, e: float) -> float:
        return math.copysign(abs(val) ** e, val)
    grid = []
    for iv in range(segs_v + 1):
        phi = -math.pi * 0.5 + math.pi * (iv / segs_v)
        cp, sp = math.cos(phi), math.sin(phi)
        row = []
        for iu in range(segs_u + 1):
            theta = 2.0 * math.pi * (iu / segs_u)
            ct, st = math.cos(theta), math.sin(theta)
            px = hx * sgn_pow(cp, power) * sgn_pow(ct, power)
            py = hy * sgn_pow(sp, power)
            pz = hz * sgn_pow(cp, power) * sgn_pow(st, power)
            nx = sgn_pow(cp, 2.0 - power) * sgn_pow(ct, 2.0 - power) / (hx or 1.0)
            ny = sgn_pow(sp, 2.0 - power) / (hy or 1.0)
            nz = sgn_pow(cp, 2.0 - power) * sgn_pow(st, 2.0 - power) / (hz or 1.0)
            idx = len(m.positions)
            m.positions.append((px, py, pz))
            m.normals.append(v_norm((nx, ny, nz)))
            row.append(idx)
        grid.append(row)
    for iv in range(segs_v):
        for iu in range(segs_u):
            a, b = grid[iv][iu], grid[iv][iu + 1]
            c, d_ = grid[iv + 1][iu + 1], grid[iv + 1][iu]
            m.indices.extend([a, d_, c, a, c, b])
    return m


def prim_cylinder(r_top: float, r_bot: float, height: float, segs: int = 28, caps: bool = True) -> MeshData:
    m = MeshData()
    hy = height * 0.5
    slope = (r_bot - r_top) / (height or 1.0)
    ring_bot, ring_top = [], []
    for i in range(segs + 1):
        a = 2.0 * math.pi * (i / segs)
        ca, sa = math.cos(a), math.sin(a)
        n = v_norm((ca, slope, sa))
        ib = len(m.positions)
        m.positions.append((r_bot * ca, -hy, r_bot * sa))
        m.normals.append(n)
        ring_bot.append(ib)
        it = len(m.positions)
        m.positions.append((r_top * ca, hy, r_top * sa))
        m.normals.append(n)
        ring_top.append(it)
    for i in range(segs):
        b0, b1 = ring_bot[i], ring_bot[i + 1]
        t0, t1 = ring_top[i], ring_top[i + 1]
        m.indices.extend([b0, t1, t0, b0, b1, t1])
    if caps:
        if r_top > 1e-5:
            ct = len(m.positions)
            m.positions.append((0.0, hy, 0.0))
            m.normals.append((0.0, 1.0, 0.0))
            pts = []
            for i in range(segs + 1):
                a = 2.0 * math.pi * (i / segs)
                idx = len(m.positions)
                m.positions.append((r_top * math.cos(a), hy, r_top * math.sin(a)))
                m.normals.append((0.0, 1.0, 0.0))
                pts.append(idx)
            for i in range(segs):
                m.indices.extend([ct, pts[i + 1], pts[i]])
        if r_bot > 1e-5:
            cb = len(m.positions)
            m.positions.append((0.0, -hy, 0.0))
            m.normals.append((0.0, -1.0, 0.0))
            pts = []
            for i in range(segs + 1):
                a = 2.0 * math.pi * (i / segs)
                idx = len(m.positions)
                m.positions.append((r_bot * math.cos(a), -hy, r_bot * math.sin(a)))
                m.normals.append((0.0, -1.0, 0.0))
                pts.append(idx)
            for i in range(segs):
                m.indices.extend([cb, pts[i], pts[i + 1]])
    return m


def prim_torus(radius: float, tube: float, radial_segs: int = 18, tubular_segs: int = 48, arc: float = 2.0 * math.pi) -> MeshData:
    m = MeshData()
    grid = []
    for i in range(tubular_segs + 1):
        u = (i / tubular_segs) * arc
        cu, su = math.cos(u), math.sin(u)
        row = []
        for j in range(radial_segs + 1):
            v = (j / radial_segs) * 2.0 * math.pi
            cv, sv = math.cos(v), math.sin(v)
            px = (radius + tube * cv) * cu
            py = (radius + tube * cv) * su
            pz = tube * sv
            nx, ny, nz = cv * cu, cv * su, sv
            idx = len(m.positions)
            m.positions.append((px, py, pz))
            m.normals.append(v_norm((nx, ny, nz)))
            row.append(idx)
        grid.append(row)
    for i in range(tubular_segs):
        for j in range(radial_segs):
            a, b = grid[i][j], grid[i + 1][j]
            c, d_ = grid[i + 1][j + 1], grid[i][j + 1]
            m.indices.extend([a, b, d_, b, c, d_])
    return m


def prim_hollow_bore(r_outer: float, r_inner: float, depth: float, segs: int = 48, bevel: float = 0.08) -> MeshData:
    """Revolved medical scanner gantry drum with flared chamfered bore along Z axis."""
    # Profile in (R, Z) revolved around Z axis
    hz = depth * 0.5
    b = min(bevel, (r_outer - r_inner) * 0.35, hz * 0.35)
    profile = [
        (r_inner, -hz + b),
        (r_inner + b, -hz),
        (r_outer - b, -hz),
        (r_outer, -hz + b),
        (r_outer, hz - b),
        (r_outer - b, hz),
        (r_inner + b, hz),
        (r_inner, hz - b),
        (r_inner, -hz + b),
    ]
    m = MeshData()
    n_prof = len(profile) - 1
    for p_idx in range(n_prof):
        r0, z0 = profile[p_idx]
        r1, z1 = profile[p_idx + 1]
        dr, dz = r1 - r0, z1 - z0
        # Outward 2D normal in (R, Z): (dz, -dr)
        nr_2d, nz_2d = v_norm((dz, -dr, 0.0))[0], v_norm((dz, -dr, 0.0))[1]
        ring0, ring1 = [], []
        for s in range(segs + 1):
            a = 2.0 * math.pi * (s / segs)
            ca, sa = math.cos(a), math.sin(a)
            n = v_norm((nr_2d * ca, nr_2d * sa, nz_2d))
            i0 = len(m.positions)
            m.positions.append((r0 * ca, r0 * sa, z0))
            m.normals.append(n)
            ring0.append(i0)
            i1 = len(m.positions)
            m.positions.append((r1 * ca, r1 * sa, z1))
            m.normals.append(n)
            ring1.append(i1)
        for s in range(segs):
            a0, a1 = ring0[s], ring0[s + 1]
            b0, b1 = ring1[s], ring1[s + 1]
            m.indices.extend([a0, a1, b1, a0, b1, b0])
    return m


def prim_hollow_arc(
    r_outer: float,
    r_inner: float,
    depth: float,
    start_ang: float,
    sweep_ang: float,
    segs: int = 28,
    bevel: float = 0.10,
) -> MeshData:
    """Partial revolved clamshell gantry shell with capped cut faces for interactive cutaway/exploded views."""
    hz = depth * 0.5
    b = min(bevel, (r_outer - r_inner) * 0.35, hz * 0.35)
    profile = [
        (r_inner, -hz + b),
        (r_inner + b, -hz),
        (r_outer - b, -hz),
        (r_outer, -hz + b),
        (r_outer, hz - b),
        (r_outer - b, hz),
        (r_inner + b, hz),
        (r_inner, hz - b),
        (r_inner, -hz + b),
    ]
    m = MeshData()
    n_prof = len(profile) - 1
    for p_idx in range(n_prof):
        r0, z0 = profile[p_idx]
        r1, z1 = profile[p_idx + 1]
        dr, dz = r1 - r0, z1 - z0
        nr_2d, nz_2d = v_norm((dz, -dr, 0.0))[0], v_norm((dz, -dr, 0.0))[1]
        ring0, ring1 = [], []
        for s in range(segs + 1):
            a = start_ang + sweep_ang * (s / segs)
            ca, sa = math.cos(a), math.sin(a)
            n = v_norm((nr_2d * ca, nr_2d * sa, nz_2d))
            i0 = len(m.positions)
            m.positions.append((r0 * ca, r0 * sa, z0))
            m.normals.append(n)
            ring0.append(i0)
            i1 = len(m.positions)
            m.positions.append((r1 * ca, r1 * sa, z1))
            m.normals.append(n)
            ring1.append(i1)
        for s in range(segs):
            a0, a1 = ring0[s], ring0[s + 1]
            b0, b1 = ring1[s], ring1[s + 1]
            m.indices.extend([a0, a1, b1, a0, b1, b0])

    # Cap the two planar cut faces at start_ang and start_ang + sweep_ang
    rc_mid = 0.5 * (r_inner + r_outer)
    for cap_ang, flip in ((start_ang, False), (start_ang + sweep_ang, True)):
        ca, sa = math.cos(cap_ang), math.sin(cap_ang)
        c_idx = len(m.positions)
        n_cap = (sa, -ca, 0.0) if not flip else (-sa, ca, 0.0)
        m.positions.append((rc_mid * ca, rc_mid * sa, 0.0))
        m.normals.append(n_cap)
        rim_indices = []
        for r_p, z_p in profile:
            ix = len(m.positions)
            m.positions.append((r_p * ca, r_p * sa, z_p))
            m.normals.append(n_cap)
            rim_indices.append(ix)
        for k in range(len(rim_indices) - 1):
            if flip:
                m.indices.extend([c_idx, rim_indices[k], rim_indices[k + 1]])
            else:
                m.indices.extend([c_idx, rim_indices[k + 1], rim_indices[k]])
    return m


def prim_icosahedron(radius: float, flat: bool = True, subdivisions: int = 0) -> MeshData:
    t = (1.0 + math.sqrt(5.0)) / 2.0
    raw_verts = [
        (-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0),
        (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t),
        (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1),
    ]
    verts: List[Vec3] = [tuple(c * radius for c in v_norm(v)) for v in raw_verts]  # type: ignore[misc]
    faces: List[Tuple[int, int, int]] = [
        (0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11),
        (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
        (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9),
        (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1),
    ]
    for _ in range(subdivisions):
        mid_cache: Dict[Tuple[int, int], int] = {}
        new_faces: List[Tuple[int, int, int]] = []

        def midpoint(a: int, b: int) -> int:
            key = (a, b) if a < b else (b, a)
            if key in mid_cache:
                return mid_cache[key]
            pa, pb = verts[a], verts[b]
            mid = v_norm(((pa[0] + pb[0]) * 0.5, (pa[1] + pb[1]) * 0.5, (pa[2] + pb[2]) * 0.5))
            idx = len(verts)
            verts.append((mid[0] * radius, mid[1] * radius, mid[2] * radius))
            mid_cache[key] = idx
            return idx

        for f0, f1, f2 in faces:
            m01 = midpoint(f0, f1)
            m12 = midpoint(f1, f2)
            m20 = midpoint(f2, f0)
            new_faces.extend([
                (f0, m01, m20),
                (f1, m12, m01),
                (f2, m20, m12),
                (m01, m12, m20),
            ])
        faces = new_faces

    m = MeshData()
    for f0, f1, f2 in faces:
        p0, p1, p2 = verts[f0], verts[f1], verts[f2]
        if flat:
            m.add_tri(p0, p1, p2)
        else:
            b = len(m.positions)
            m.positions.extend([p0, p1, p2])
            m.normals.extend([v_norm(p0), v_norm(p1), v_norm(p2)])
            m.indices.extend([b, b + 1, b + 2])
    return m


def prim_tube(points: List[Vec3], radius: float, radial_segs: int = 10) -> MeshData:
    m = MeshData()
    rings = []
    for idx, pt in enumerate(points):
        if idx == 0:
            tang = v_norm(v_sub(points[1], points[0]))
        elif idx == len(points) - 1:
            tang = v_norm(v_sub(points[-1], points[-2]))
        else:
            tang = v_norm(v_sub(points[idx + 1], points[idx - 1]))
        up = (0.0, 1.0, 0.0) if abs(tang[1]) < 0.9 else (1.0, 0.0, 0.0)
        n1 = v_norm(v_cross(tang, up))
        n2 = v_norm(v_cross(tang, n1))
        ring = []
        for j in range(radial_segs + 1):
            a = 2.0 * math.pi * (j / radial_segs)
            ca, sa = math.cos(a), math.sin(a)
            nx = n1[0] * ca + n2[0] * sa
            ny = n1[1] * ca + n2[1] * sa
            nz = n1[2] * ca + n2[2] * sa
            i_v = len(m.positions)
            m.positions.append((pt[0] + radius * nx, pt[1] + radius * ny, pt[2] + radius * nz))
            m.normals.append(v_norm((nx, ny, nz)))
            ring.append(i_v)
        rings.append(ring)
    for i in range(len(rings) - 1):
        for j in range(radial_segs):
            a, b = rings[i][j], rings[i + 1][j]
            c, d_ = rings[i + 1][j + 1], rings[i][j + 1]
            m.indices.extend([a, b, d_, b, c, d_])
    return m


# Shared Cohesive Universe Material Palette (Part 9.7)
PALETTE: Dict[str, Dict[str, Any]] = {
    "CeramicWhite": {
        "name": "CeramicWhite",
        "pbrMetallicRoughness": {"baseColorFactor": [0.91, 0.94, 0.97, 1.0], "metallicFactor": 0.12, "roughnessFactor": 0.30},
    },
    "BrushedTitanium": {
        "name": "BrushedTitanium",
        "pbrMetallicRoughness": {"baseColorFactor": [0.58, 0.66, 0.74, 1.0], "metallicFactor": 0.78, "roughnessFactor": 0.26},
    },
    "DarkMetallic": {
        "name": "DarkMetallic",
        "pbrMetallicRoughness": {"baseColorFactor": [0.11, 0.15, 0.21, 1.0], "metallicFactor": 0.80, "roughnessFactor": 0.32},
    },
    "MatteObsidian": {
        "name": "MatteObsidian",
        "pbrMetallicRoughness": {"baseColorFactor": [0.06, 0.07, 0.10, 1.0], "metallicFactor": 0.35, "roughnessFactor": 0.62},
    },
    "TranslucentGlass": {
        "name": "TranslucentGlass",
        "alphaMode": "BLEND",
        "doubleSided": True,
        "pbrMetallicRoughness": {"baseColorFactor": [0.34, 0.85, 0.84, 0.42], "metallicFactor": 0.15, "roughnessFactor": 0.08},
        "emissiveFactor": [0.06, 0.24, 0.24],
    },
    "GlowingTeal": {
        "name": "GlowingTeal",
        "pbrMetallicRoughness": {"baseColorFactor": [0.33, 0.84, 0.82, 1.0], "metallicFactor": 0.2, "roughnessFactor": 0.2},
        "emissiveFactor": [0.33, 0.84, 0.82],
    },
    "Ultraviolet": {
        "name": "Ultraviolet",
        "pbrMetallicRoughness": {"baseColorFactor": [0.49, 0.48, 1.0, 1.0], "metallicFactor": 0.25, "roughnessFactor": 0.22},
        "emissiveFactor": [0.42, 0.40, 0.96],
    },
    "WarningAmber": {
        "name": "WarningAmber",
        "pbrMetallicRoughness": {"baseColorFactor": [0.98, 0.74, 0.16, 1.0], "metallicFactor": 0.18, "roughnessFactor": 0.34},
        "emissiveFactor": [0.36, 0.24, 0.02],
    },
}


class GlbSceneBuilder:
    def __init__(self, asset_name: str) -> None:
        self.asset_name = asset_name
        self.mat_Order: List[str] = []
        self.mat_map: Dict[str, int] = {}
        self.nodes: List[Dict[str, Any]] = []
        self.root_nodes: List[int] = []
        self.meshes: List[Dict[str, Any]] = []
        self.buffer_views: List[Dict[str, Any]] = []
        self.accessors: List[Dict[str, Any]] = []
        self.bin_blob = bytearray()

    def _mat_idx(self, key: str) -> int:
        if key not in self.mat_map:
            self.mat_map[key] = len(self.mat_Order)
            self.mat_Order.append(key)
        return self.mat_map[key]

    def _pad4(self) -> None:
        rem = len(self.bin_blob) % 4
        if rem:
            self.bin_blob.extend(b"\x00" * (4 - rem))

    def add_node(
        self,
        name: str,
        parts: List[Tuple[str, MeshData]],
        translation: Vec3 = (0.0, 0.0, 0.0),
        parent_idx: int | None = None,
    ) -> int:
        primitives = []
        for mat_key, md in parts:
            if not md.positions or not md.indices:
                continue
            mat_i = self._mat_idx(mat_key)

            # Pack positions
            self._pad4()
            pos_off = len(self.bin_blob)
            min_p = [min(p[k] for p in md.positions) for k in range(3)]
            max_p = [max(p[k] for p in md.positions) for k in range(3)]
            for p in md.positions:
                self.bin_blob.extend(struct.pack("<fff", *p))
            pos_len = len(self.bin_blob) - pos_off
            bv_pos = len(self.buffer_views)
            self.buffer_views.append({"buffer": 0, "byteOffset": pos_off, "byteLength": pos_len, "target": 34962})
            acc_pos = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_pos,
                "componentType": 5126,
                "count": len(md.positions),
                "type": "VEC3",
                "min": min_p,
                "max": max_p,
            })

            # Pack normals
            self._pad4()
            nrm_off = len(self.bin_blob)
            for n in md.normals:
                self.bin_blob.extend(struct.pack("<fff", *n))
            nrm_len = len(self.bin_blob) - nrm_off
            bv_nrm = len(self.buffer_views)
            self.buffer_views.append({"buffer": 0, "byteOffset": nrm_off, "byteLength": nrm_len, "target": 34962})
            acc_nrm = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_nrm,
                "componentType": 5126,
                "count": len(md.normals),
                "type": "VEC3",
            })

            # Pack indices (uint32 if > 65535 else uint16)
            self._pad4()
            idx_off = len(self.bin_blob)
            use_u32 = len(md.positions) > 65535
            if use_u32:
                for ix in md.indices:
                    self.bin_blob.extend(struct.pack("<I", ix))
                comp_type = 5125
            else:
                for ix in md.indices:
                    self.bin_blob.extend(struct.pack("<H", ix))
                comp_type = 5123
            idx_len = len(self.bin_blob) - idx_off
            bv_idx = len(self.buffer_views)
            self.buffer_views.append({"buffer": 0, "byteOffset": idx_off, "byteLength": idx_len, "target": 34963})
            acc_idx = len(self.accessors)
            self.accessors.append({
                "bufferView": bv_idx,
                "componentType": comp_type,
                "count": len(md.indices),
                "type": "SCALAR",
            })

            primitives.append({
                "attributes": {"POSITION": acc_pos, "NORMAL": acc_nrm},
                "indices": acc_idx,
                "material": mat_i,
            })

        node_obj: Dict[str, Any] = {"name": name}
        if any(abs(c) > 1e-7 for c in translation):
            node_obj["translation"] = list(translation)
        if primitives:
            mesh_idx = len(self.meshes)
            self.meshes.append({"name": f"{name}_Mesh", "primitives": primitives})
            node_obj["mesh"] = mesh_idx

        node_idx = len(self.nodes)
        self.nodes.append(node_obj)
        if parent_idx is None:
            self.root_nodes.append(node_idx)
        else:
            self.nodes[parent_idx].setdefault("children", []).append(node_idx)
        return node_idx

    def export(self, out_path: Path) -> Dict[str, Any]:
        self._pad4()
        gltf = {
            "asset": {
                "version": "2.0",
                "generator": "IntergalacticEngineer-CAD-GLB-v5",
                "copyright": "Original procedural CAD asset for Aman Saxena Portfolio (CC0 / MIT)",
            },
            "scene": 0,
            "scenes": [{"name": self.asset_name, "nodes": self.root_nodes}],
            "nodes": self.nodes,
            "meshes": self.meshes,
            "materials": [PALETTE[k] for k in self.mat_Order],
            "accessors": self.accessors,
            "bufferViews": self.buffer_views,
            "buffers": [{"byteLength": len(self.bin_blob)}],
        }
        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        json_pad = (4 - (len(json_bytes) % 4)) % 4
        json_bytes += b" " * json_pad

        total_len = 12 + 8 + len(json_bytes) + 8 + len(self.bin_blob)
        header = struct.pack("<4sII", b"glTF", 2, total_len)
        json_chunk = struct.pack("<I4s", len(json_bytes), b"JSON") + json_bytes
        bin_chunk = struct.pack("<I4s", len(self.bin_blob), b"BIN\x00") + bytes(self.bin_blob)
        out_path.write_bytes(header + json_chunk + bin_chunk)

        tris = sum(
            self.accessors[p["indices"]]["count"] // 3
            for m in self.meshes
            for p in m["primitives"]
        )
        return {
            "file": out_path.name,
            "kb": round(total_len / 1024, 1),
            "nodes": len(self.nodes),
            "meshes": len(self.meshes),
            "materials": len(self.mat_Order),
            "triangles": tris,
        }


# 1. HERO GALAXY DATA CORE SCULPTURE (PRECISION GEODESIC ASTROLABE)
def build_hero_galaxy_core() -> Dict[str, Any]:
    b = GlbSceneBuilder("HeroGalaxyCore")
    root = b.add_node("HeroSculptureRoot", [])

    # Precision 320-facet geodesic glass shell + nested 80-facet luminous core + titanium equatorial band
    glass = MeshData().add_mesh(prim_icosahedron(0.98, flat=True, subdivisions=2))
    inner = MeshData().add_mesh(prim_icosahedron(0.52, flat=True, subdivisions=1), ry=0.45)
    core_ti = MeshData().add_mesh(prim_torus(1.04, 0.024, 14, 72), rx=math.pi * 0.5)
    core_ti.add_mesh(prim_torus(1.04, 0.018, 12, 72))
    b.add_node(
        "Hero_CoreCrystal",
        [("TranslucentGlass", glass), ("GlowingTeal", inner), ("BrushedTitanium", core_ti)],
        parent_idx=root,
    )

    # Outer brushed-titanium astrolabe gimbal + vernier calibration ticks + beveled bearing housings
    g1_ti = MeshData().add_mesh(prim_torus(1.68, 0.048, 18, 80))
    g1_dark = MeshData().add_mesh(prim_torus(1.60, 0.022, 12, 72))
    g1_teal = MeshData().add_mesh(prim_torus(1.64, 0.014, 10, 80))
    for k in range(24):
        ang = (k / 24.0) * 2.0 * math.pi
        if k % 6 == 0:
            g1_ti.add_mesh(
                prim_box(0.16, 0.12, 0.16, bevel=0.28),
                tx=math.cos(ang) * 1.68,
                ty=math.sin(ang) * 1.68,
                rz=ang,
            )
        else:
            g1_ti.add_mesh(
                prim_box(0.055, 0.018, 0.06),
                tx=math.cos(ang) * 1.56,
                ty=math.sin(ang) * 1.56,
                rz=ang,
            )
    b.add_node(
        "Hero_OuterGimbal",
        [("BrushedTitanium", g1_ti), ("DarkMetallic", g1_dark), ("GlowingTeal", g1_teal)],
        parent_idx=root,
    )

    # Mid dual-rail ultraviolet gimbal tilted with precision cross-bridges
    g2_ti = MeshData().add_mesh(prim_torus(2.14, 0.034, 16, 80), rx=0.92, ry=0.35)
    g2_ti.add_mesh(prim_torus(2.04, 0.018, 12, 72), rx=0.92, ry=0.35)
    g2_uv = MeshData().add_mesh(prim_torus(2.09, 0.015, 10, 80), rx=0.92, ry=0.35)
    b.add_node("Hero_MidGimbal", [("BrushedTitanium", g2_ti), ("Ultraviolet", g2_uv)], parent_idx=root)

    # Outer rapid gimbal + sleek chamfered relay satellites
    sats_ti, sats_glow = MeshData(), MeshData()
    sats_ti.add_mesh(prim_torus(2.58, 0.020, 12, 84), rx=-0.68, ry=-0.42)
    for i in range(6):
        a = (i / 6.0) * 2.0 * math.pi
        px, pz = math.cos(a) * 2.58, math.sin(a) * 2.58
        py = math.sin(a * 2.0) * 0.42
        sats_ti.add_mesh(prim_icosahedron(0.095, flat=True, subdivisions=1), tx=px, ty=py, tz=pz)
        sats_ti.add_mesh(prim_torus(0.145, 0.012, 8, 24), tx=px, ty=py, tz=pz, rx=math.pi * 0.5)
        sats_glow.add_mesh(prim_icosahedron(0.048, flat=False, subdivisions=1), tx=px, ty=py + 0.13, tz=pz)
    b.add_node("Hero_SatelliteOrbit", [("BrushedTitanium", sats_ti), ("GlowingTeal", sats_glow)], parent_idx=root)
    return b.export(OUT_DIR / "hero_galaxy_core.glb")


# 2. SLEEK SCI-FI INTERCEPTOR STARSHIP
def build_starship() -> Dict[str, Any]:
    b = GlbSceneBuilder("StarshipInterceptor")
    hull = MeshData()
    dark = MeshData()
    glass = MeshData()
    glow = MeshData()

    # Multi-section sleek fuselage along +Z nose to -Z engines
    hull.add_mesh(prim_cylinder(0.01, 0.20, 0.95, 18), rx=math.pi * 0.5, tz=0.82, sx=1.25, sy=0.72)
    hull.add_mesh(prim_cylinder(0.20, 0.28, 1.05, 18), rx=math.pi * 0.5, tz=-0.18, sx=1.3, sy=0.75)
    dark.add_mesh(prim_box(0.46, 0.18, 0.72), tz=-0.42, ty=-0.02)

    # Translucent cockpit canopy
    glass.add_mesh(prim_box(0.24, 0.15, 0.56, bevel=0.25), ty=0.13, tz=0.35)

    # Swept delta wings + wingtip weapons/sensor pods
    for side in (-1.0, 1.0):
        hull.add_mesh(prim_box(0.95, 0.036, 0.58), tx=side * 0.62, ty=-0.02, tz=-0.24, ry=-side * 0.36)
        dark.add_mesh(prim_box(0.04, 0.34, 0.42), tx=side * 0.38, ty=0.17, tz=-0.56, rz=-side * 0.32)
        dark.add_mesh(prim_cylinder(0.085, 0.10, 0.68, 16), rx=math.pi * 0.5, tx=side * 0.24, ty=-0.01, tz=-0.58)
        glow.add_mesh(prim_cylinder(0.072, 0.02, 0.38, 14), rx=-math.pi * 0.5, tx=side * 0.24, ty=-0.01, tz=-1.08)
        glow.add_mesh(prim_box(0.04, 0.04, 0.44), tx=side * 1.08, ty=-0.02, tz=-0.36)

    b.add_node(
        "Starship_Root",
        [("BrushedTitanium", hull), ("DarkMetallic", dark), ("TranslucentGlass", glass), ("GlowingTeal", glow)],
    )
    return b.export(OUT_DIR / "starship_interceptor.glb")


# 3. ARTICULATED MECHA SENTINEL (SLEEK ANGULAR SILHOUETTE FOR DEEP-HORIZON NEBULA DUEL)
def build_mecha() -> Dict[str, Any]:
    b = GlbSceneBuilder("MechaSentinel")
    root = b.add_node("Mecha_Root", [])

    torso_ti, torso_dark, torso_glow = MeshData(), MeshData(), MeshData()
    torso_ti.add_mesh(prim_box(0.78, 0.62, 0.52, bevel=0.22), ty=1.52)
    torso_dark.add_mesh(prim_cylinder(0.24, 0.30, 0.42, 12), ty=1.02)
    torso_glow.add_mesh(prim_icosahedron(0.15, subdivisions=1), ty=1.54, tz=0.28)
    # Swept aerodynamic twin wing-binders
    for s in (-1.0, 1.0):
        torso_dark.add_mesh(prim_box(0.20, 0.52, 0.28, bevel=0.15), tx=s * 0.24, ty=1.54, tz=-0.32)
        torso_ti.add_mesh(prim_box(1.45, 0.16, 0.04, bevel=0.12), tx=s * 0.96, ty=1.88, tz=-0.42, rz=s * 0.48)
        torso_glow.add_mesh(prim_box(1.32, 0.06, 0.045), tx=s * 0.98, ty=1.82, tz=-0.44, rz=s * 0.48)
    torso_idx = b.add_node("Mecha_Torso", [("BrushedTitanium", torso_ti), ("DarkMetallic", torso_dark), ("GlowingTeal", torso_glow)], parent_idx=root)

    head_ti, head_glow = MeshData(), MeshData()
    head_ti.add_mesh(prim_box(0.32, 0.30, 0.36, bevel=0.22), ty=0.18)
    head_glow.add_mesh(prim_box(0.26, 0.055, 0.10), ty=0.19, tz=0.16)
    for s in (-1.0, 1.0):
        head_glow.add_mesh(prim_box(0.52, 0.045, 0.035), tx=s * 0.24, ty=0.36, tz=0.14, rz=s * 0.52)
    b.add_node("Mecha_Head", [("BrushedTitanium", head_ti), ("GlowingTeal", head_glow)], translation=(0.0, 1.88, 0.0), parent_idx=torso_idx)

    # Articulated Right Arm + Swept Chevron Pauldron + Beam Sabre/Lance
    arm_r_ti, arm_r_uv = MeshData(), MeshData()
    arm_r_ti.add_mesh(prim_box(0.52, 0.26, 0.42, bevel=0.18), tx=0.20, ty=0.06, rz=-0.22)
    arm_r_ti.add_mesh(prim_cylinder(0.10, 0.085, 0.72, 12), tx=0.22, ty=-0.42)
    arm_r_uv.add_mesh(prim_cylinder(0.015, 0.05, 2.05, 12), rx=math.pi * 0.5, tx=0.22, ty=-0.72, tz=0.92)
    b.add_node("Mecha_ArmRight", [("BrushedTitanium", arm_r_ti), ("Ultraviolet", arm_r_uv)], translation=(0.56, 1.72, 0.0), parent_idx=torso_idx)

    # Articulated Left Arm + Tapered Hexagonal Energy Shield
    arm_l_ti, arm_l_glow = MeshData(), MeshData()
    arm_l_ti.add_mesh(prim_box(0.52, 0.26, 0.42, bevel=0.18), tx=-0.20, ty=0.06, rz=0.22)
    arm_l_ti.add_mesh(prim_cylinder(0.10, 0.085, 0.72, 12), tx=-0.22, ty=-0.42)
    arm_l_glow.add_mesh(prim_cylinder(0.44, 0.44, 0.045, 6), rz=math.pi * 0.5, tx=-0.38, ty=-0.46, tz=0.20, sz=1.55)
    b.add_node("Mecha_ArmLeft", [("BrushedTitanium", arm_l_ti), ("TranslucentGlass", arm_l_glow)], translation=(-0.56, 1.72, 0.0), parent_idx=torso_idx)

    # Tapered Armored Legs
    legs_ti, legs_dark = MeshData(), MeshData()
    for s in (-1.0, 1.0):
        legs_ti.add_mesh(prim_cylinder(0.13, 0.17, 0.96, 12), tx=s * 0.24, ty=0.46)
        legs_dark.add_mesh(prim_box(0.24, 0.14, 0.42, bevel=0.18), tx=s * 0.24, ty=0.06, tz=0.06)
    b.add_node("Mecha_Legs", [("BrushedTitanium", legs_ti), ("DarkMetallic", legs_dark)], parent_idx=root)
    return b.export(OUT_DIR / "mecha_sentinel.glb")


# 4. MRI SCANNER (TRACK B.1 — INTERACTIVE CUTAWAY SHELLS, INTERNAL COILS & SLIDING PATIENT TABLE)
def build_mri_scanner() -> Dict[str, Any]:
    b = GlbSceneBuilder("MRIScanner")
    root = b.add_node("MRI_Root", [])

    # 4A. Stationary Inner Bore Tunnel, Flared Bore Cowlings & Heavy Floor Plinth
    gantry_white = MeshData()
    gantry_ti = MeshData()
    gantry_dark = MeshData()
    gantry_teal = MeshData()

    # Inner bore liner sleeve (always stationary when outer cryostat shells peel open)
    gantry_white.add_mesh(prim_hollow_bore(0.62, 0.53, 1.76, segs=48, bevel=0.04), ty=1.22, tz=-0.35)
    # Flared brushed-titanium front & rear bore cowling rings + ambient LED halo
    gantry_ti.add_mesh(prim_torus(0.60, 0.062, 16, 52), ty=1.22, tz=0.53)
    gantry_ti.add_mesh(prim_torus(0.60, 0.052, 14, 52), ty=1.22, tz=-1.21)
    gantry_teal.add_mesh(prim_torus(0.55, 0.018, 12, 52), ty=1.22, tz=0.55)
    # Internal longitudinal laser guide bars inside bore
    for ang in (0.0, math.pi * 0.5, math.pi):
        gantry_teal.add_mesh(
            prim_box(0.016, 0.016, 1.62),
            tx=math.cos(ang) * 0.535,
            ty=1.22 + math.sin(ang) * 0.535,
            tz=-0.35,
        )
    # Heavy clinical floor saddle plinth supporting the magnet
    gantry_white.add_mesh(prim_box(1.92, 0.42, 1.56), ty=0.21, tz=-0.35)
    gantry_dark.add_mesh(prim_box(1.98, 0.08, 1.62), ty=0.04, tz=-0.35)

    b.add_node(
        "MRI_Gantry",
        [("CeramicWhite", gantry_white), ("BrushedTitanium", gantry_ti), ("DarkMetallic", gantry_dark), ("GlowingTeal", gantry_teal)],
        parent_idx=root,
    )

    # 4B. Internal Superconducting NbTi Solenoid Windings & Gradient Coil Array (Revealed in Cutaway Mode)
    coils_ti, coils_dark, coils_teal, coils_uv = MeshData(), MeshData(), MeshData(), MeshData()
    # 6 Main primary superconducting solenoid coils along bore axis
    for k in range(6):
        cz = -1.04 + k * 0.275
        coils_ti.add_mesh(prim_hollow_bore(1.06, 0.84, 0.14, segs=40, bevel=0.02), ty=1.22, tz=cz)
        coils_teal.add_mesh(prim_torus(1.065, 0.016, 10, 44), ty=1.22, tz=cz)
    # Inner X/Y/Z gradient & active shim coil rings
    for gz in (-0.82, -0.35, 0.12):
        coils_dark.add_mesh(prim_hollow_bore(0.76, 0.66, 0.22, segs=36, bevel=0.02), ty=1.22, tz=gz)
        coils_uv.add_mesh(prim_torus(0.77, 0.018, 10, 44), ty=1.22, tz=gz)
    # Longitudinal cryostat structural tie-rods / busbars
    for r_idx in range(8):
        ra = (r_idx / 8.0) * 2.0 * math.pi + 0.2
        coils_ti.add_mesh(
            prim_cylinder(0.024, 0.024, 1.55, 10),
            rx=math.pi * 0.5,
            tx=math.cos(ra) * 0.96,
            ty=1.22 + math.sin(ra) * 0.96,
            tz=-0.35,
        )
    b.add_node(
        "MRI_InternalCoils",
        [("BrushedTitanium", coils_ti), ("DarkMetallic", coils_dark), ("GlowingTeal", coils_teal), ("Ultraviolet", coils_uv)],
        parent_idx=root,
    )

    # 4C. Articulated Right & Left Clamshell Cryostat Outer Covers (Slide open radially in Cutaway Mode)
    shell_r_white, shell_r_dark, shell_r_teal = MeshData(), MeshData(), MeshData()
    shell_r_white.add_mesh(prim_hollow_arc(1.25, 1.09, 1.72, -math.pi * 0.5, math.pi, segs=28, bevel=0.12), ty=1.22, tz=-0.35)
    # Front-right annular faceplate cover + vitals touchscreen pod
    shell_r_white.add_mesh(prim_hollow_arc(1.23, 0.63, 0.08, -math.pi * 0.5, math.pi, segs=28, bevel=0.02), ty=1.22, tz=0.48)
    shell_r_white.add_mesh(prim_hollow_arc(1.23, 0.63, 0.08, -math.pi * 0.5, math.pi, segs=28, bevel=0.02), ty=1.22, tz=-1.18)
    shell_r_dark.add_mesh(prim_box(0.22, 0.28, 0.05), tx=0.84, ty=1.52, tz=0.53)
    shell_r_teal.add_mesh(prim_box(0.16, 0.18, 0.06), tx=0.84, ty=1.52, tz=0.54)
    b.add_node(
        "MRI_OuterShellRight",
        [("CeramicWhite", shell_r_white), ("DarkMetallic", shell_r_dark), ("GlowingTeal", shell_r_teal)],
        parent_idx=root,
    )

    shell_l_white, shell_l_dark, shell_l_teal = MeshData(), MeshData(), MeshData()
    shell_l_white.add_mesh(prim_hollow_arc(1.25, 1.09, 1.72, math.pi * 0.5, math.pi, segs=28, bevel=0.12), ty=1.22, tz=-0.35)
    shell_l_white.add_mesh(prim_hollow_arc(1.23, 0.63, 0.08, math.pi * 0.5, math.pi, segs=28, bevel=0.02), ty=1.22, tz=0.48)
    shell_l_white.add_mesh(prim_hollow_arc(1.23, 0.63, 0.08, math.pi * 0.5, math.pi, segs=28, bevel=0.02), ty=1.22, tz=-1.18)
    shell_l_dark.add_mesh(prim_box(0.22, 0.28, 0.05), tx=-0.84, ty=1.52, tz=0.53)
    shell_l_teal.add_mesh(prim_box(0.16, 0.18, 0.06), tx=-0.84, ty=1.52, tz=0.54)
    b.add_node(
        "MRI_OuterShellLeft",
        [("CeramicWhite", shell_l_white), ("DarkMetallic", shell_l_dark), ("GlowingTeal", shell_l_teal)],
        parent_idx=root,
    )

    # 4D. Top Helium Cryogen Quench Turret & Cold-Head Assembly
    turret_ti, turret_teal = MeshData(), MeshData()
    turret_ti.add_mesh(prim_cylinder(0.12, 0.16, 0.36, 18), ty=0.18)
    turret_ti.add_mesh(prim_box(0.26, 0.12, 0.26, bevel=0.1), ty=0.38)
    turret_teal.add_mesh(prim_torus(0.13, 0.016, 10, 28), rx=math.pi * 0.5, ty=0.26)
    b.add_node(
        "MRI_QuenchTurret",
        [("BrushedTitanium", turret_ti), ("GlowingTeal", turret_teal)],
        translation=(0.0, 2.42, -0.42),
        parent_idx=root,
    )

    # 4E. Stationary Table Pedestal & Twin Floor Guide Rails
    rails_white, rails_ti, rails_dark = MeshData(), MeshData(), MeshData()
    rails_white.add_mesh(prim_box(0.56, 0.68, 1.38), ty=0.36, tz=1.42)
    rails_dark.add_mesh(prim_box(0.66, 0.07, 1.95), ty=0.035, tz=1.25)
    for s in (-1.0, 1.0):
        rails_ti.add_mesh(prim_box(0.055, 0.05, 1.92), tx=s * 0.23, ty=0.72, tz=1.22)
    b.add_node(
        "MRI_TableRails",
        [("CeramicWhite", rails_white), ("BrushedTitanium", rails_ti), ("DarkMetallic", rails_dark)],
        parent_idx=root,
    )

    # 4F. INDEPENDENTLY MOVABLE MRI PATIENT TABLE + 12-RUNG BIRDCAGE HEAD COIL + GEOMETRIC PHANTOM
    tbl_white, tbl_dark, tbl_teal, tbl_glass = MeshData(), MeshData(), MeshData(), MeshData()
    tbl_white.add_mesh(prim_box(0.52, 0.07, 2.05, bevel=0.08), ty=0.77, tz=1.22)
    tbl_dark.add_mesh(prim_box(0.44, 0.05, 1.82, bevel=0.12), ty=0.82, tz=1.25)
    tbl_teal.add_mesh(prim_box(0.46, 0.018, 1.85), ty=0.78, tz=1.22)

    # Authentic Birdcage RF Head-Coil Cage (front/rear end-rings + 8 longitudinal RF rungs)
    tbl_white.add_mesh(prim_torus(0.175, 0.022, 12, 28), ty=0.98, tz=0.31)
    tbl_white.add_mesh(prim_torus(0.175, 0.022, 12, 28), ty=0.98, tz=0.59)
    for rung_i in range(8):
        ra = (rung_i / 8.0) * 2.0 * math.pi
        if math.sin(ra) > -0.65:  # open bottom cradle
            tbl_white.add_mesh(
                prim_cylinder(0.012, 0.012, 0.28, 8),
                rx=math.pi * 0.5,
                tx=math.cos(ra) * 0.175,
                ty=0.98 + math.sin(ra) * 0.175,
                tz=0.45,
            )
    # Calibration Geometric Test Phantom nestled inside the birdcage head coil
    tbl_glass.add_mesh(prim_icosahedron(0.115, flat=False), ty=0.98, tz=0.45)
    tbl_teal.add_mesh(prim_icosahedron(0.055, flat=True), ty=0.98, tz=0.45)

    b.add_node(
        "MRI_PatientTable",
        [
            ("CeramicWhite", tbl_white),
            ("DarkMetallic", tbl_dark),
            ("GlowingTeal", tbl_teal),
            ("TranslucentGlass", tbl_glass),
        ],
        parent_idx=root,
    )
    return b.export(OUT_DIR / "mri_scanner.glb")


# 5. CT SCANNER (TRACK B.2 — ROTATING INTERNAL ROTOR + RADIATION WARNING SIGN)
def build_ct_scanner() -> Dict[str, Any]:
    b = GlbSceneBuilder("CTScanner")
    root = b.add_node("CT_Root", [])

    g_white, g_dark, g_teal = MeshData(), MeshData(), MeshData()
    # Slim recognizable CT toroidal housing (depth = 0.68, wider aperture = 0.68)
    g_white.add_mesh(prim_hollow_bore(1.32, 0.68, 0.68, segs=56, bevel=0.13), ty=1.28, tz=-0.20)
    g_white.add_mesh(prim_box(1.96, 0.36, 0.62), ty=0.18, tz=-0.20)
    g_dark.add_mesh(prim_box(2.04, 0.07, 0.72), ty=0.035, tz=-0.20)
    g_teal.add_mesh(prim_box(0.76, 0.045, 0.05), ty=2.36, tz=0.15)
    b.add_node("CT_GantryHousing", [("CeramicWhite", g_white), ("DarkMetallic", g_dark), ("GlowingTeal", g_teal)], parent_idx=root)

    # INDEPENDENTLY ROTATING INTERNAL CT X-RAY TUBE & DETECTOR ARC (centered at bore axis y=1.28, z=-0.20)
    rot_ti, rot_teal, rot_uv = MeshData(), MeshData(), MeshData()
    rot_ti.add_mesh(prim_torus(0.71, 0.032, 12, 48))
    # X-ray tube assembly at top (angle = pi/2) + opposed curved detector array at bottom (-pi/2)
    rot_ti.add_mesh(prim_box(0.24, 0.14, 0.22), ty=0.63)
    rot_teal.add_mesh(prim_cylinder(0.04, 0.04, 0.16, 12), ty=0.56)
    for k in range(-4, 5):
        ang = -math.pi * 0.5 + k * 0.14
        rot_uv.add_mesh(prim_box(0.08, 0.05, 0.18), tx=math.cos(ang) * 0.66, ty=math.sin(ang) * 0.66, rz=ang + math.pi * 0.5)
    b.add_node(
        "CT_GantryRotor",
        [("BrushedTitanium", rot_ti), ("GlowingTeal", rot_teal), ("Ultraviolet", rot_uv)],
        translation=(0.0, 1.28, -0.20),
        parent_idx=root,
    )

    # Patient Table + Rails
    t_white, t_ti, t_dark = MeshData(), MeshData(), MeshData()
    t_white.add_mesh(prim_box(0.52, 0.72, 0.92), ty=0.36, tz=1.25)
    t_ti.add_mesh(prim_box(0.46, 0.05, 1.95), ty=0.74, tz=0.95)
    t_white.add_mesh(prim_box(0.50, 0.06, 1.92, bevel=0.06), ty=0.79, tz=0.88)
    t_dark.add_mesh(prim_box(0.42, 0.045, 1.72, bevel=0.1), ty=0.83, tz=0.90)
    b.add_node("CT_PatientTable", [("CeramicWhite", t_white), ("BrushedTitanium", t_ti), ("DarkMetallic", t_dark)], parent_idx=root)

    # Playful Physical Floor A-Frame Warning Plaque ("WARNING - HIGH RADIATION AREA")
    w_amber, w_dark = MeshData(), MeshData()
    w_amber.add_mesh(prim_box(0.42, 0.54, 0.03), ty=0.30, tz=0.08, rx=-0.18)
    w_amber.add_mesh(prim_box(0.42, 0.54, 0.03), ty=0.30, tz=-0.08, rx=0.18)
    w_dark.add_mesh(prim_box(0.46, 0.05, 0.08), ty=0.56)
    w_dark.add_mesh(prim_cylinder(0.11, 0.11, 0.04, 3), rx=math.pi * 0.5, ty=0.32, tz=0.10)
    b.add_node("CT_WarningSign", [("WarningAmber", w_amber), ("DarkMetallic", w_dark)], translation=(1.48, 0.0, 0.55), parent_idx=root)
    return b.export(OUT_DIR / "ct_scanner.glb")


# 6. PET/CT DUAL-RING SCANNER (TRACK B.3 — TRANSFORMING DETECTOR RING)
def build_pet_ct_scanner() -> Dict[str, Any]:
    b = GlbSceneBuilder("PETCTScanner")
    root = b.add_node("PETCT_Root", [])

    h_white, h_ti, h_dark = MeshData(), MeshData(), MeshData()
    # Front CT ring (z = +0.28) + Rear deeper PET gantry (z = -0.68) with illuminated tandem bridge
    h_white.add_mesh(prim_hollow_bore(1.26, 0.64, 0.52, segs=52, bevel=0.10), ty=1.24, tz=0.28)
    h_white.add_mesh(prim_hollow_bore(1.30, 0.64, 0.86, segs=52, bevel=0.12), ty=1.24, tz=-0.68)
    h_ti.add_mesh(prim_hollow_bore(1.12, 0.66, 0.24, segs=40, bevel=0.03), ty=1.24, tz=-0.12)
    h_white.add_mesh(prim_box(1.94, 0.36, 1.72), ty=0.18, tz=-0.26)
    h_dark.add_mesh(prim_box(2.02, 0.07, 1.82), ty=0.035, tz=-0.26)
    b.add_node("PETCT_TandemHousing", [("CeramicWhite", h_white), ("BrushedTitanium", h_ti), ("DarkMetallic", h_dark)], parent_idx=root)

    # INDEPENDENT DETECTOR CRYSTAL RING (24 scintillation crystal modules for reconstruction morph)
    c_teal, c_uv = MeshData(), MeshData()
    for i in range(24):
        a = (i / 24.0) * 2.0 * math.pi
        px, py = math.cos(a) * 0.68, math.sin(a) * 0.68
        target = c_teal if i % 2 == 0 else c_uv
        target.add_mesh(prim_box(0.10, 0.13, 0.38), tx=px, ty=py, rz=a)
    b.add_node(
        "PETCT_DetectorRing",
        [("GlowingTeal", c_teal), ("Ultraviolet", c_uv)],
        translation=(0.0, 1.24, -0.18),
        parent_idx=root,
    )

    # Motorized long dual-bore patient table
    t_white, t_dark = MeshData(), MeshData()
    t_white.add_mesh(prim_box(0.52, 0.70, 1.05), ty=0.35, tz=1.52)
    t_white.add_mesh(prim_box(0.48, 0.065, 2.35, bevel=0.06), ty=0.76, tz=1.02)
    t_dark.add_mesh(prim_box(0.40, 0.045, 2.12, bevel=0.1), ty=0.80, tz=1.02)
    b.add_node("PETCT_PatientTable", [("CeramicWhite", t_white), ("DarkMetallic", t_dark)], parent_idx=root)
    return b.export(OUT_DIR / "pet_ct_scanner.glb")


# 7. ULTRASOUND MOBILE CART CONSOLE & PROBE (TRACK B.4)
def build_ultrasound_cart() -> Dict[str, Any]:
    b = GlbSceneBuilder("UltrasoundCart")
    root = b.add_node("US_Root", [])

    c_white, c_ti, c_dark, c_teal, c_glass = MeshData(), MeshData(), MeshData(), MeshData(), MeshData()

    # 4-Caster Rolling Cart Base
    c_white.add_mesh(prim_box(0.68, 0.10, 0.74, bevel=0.08), ty=0.16)
    for sx in (-0.28, 0.28):
        for sz in (-0.30, 0.30):
            c_ti.add_mesh(prim_cylinder(0.03, 0.03, 0.08, 10), tx=sx, ty=0.09, tz=sz)
            c_dark.add_mesh(prim_cylinder(0.065, 0.065, 0.045, 16), rz=math.pi * 0.5, tx=sx, ty=0.065, tz=sz)

    # Sculpted Main Console Column & Electronics Tower
    c_white.add_mesh(prim_box(0.44, 0.86, 0.48, bevel=0.08), ty=0.64, tz=-0.06)
    c_dark.add_mesh(prim_box(0.36, 0.56, 0.04), ty=0.62, tz=-0.31)

    # Angled Ergonomic Control Panel + Trackball + TGC Sliders + Sub-Touchscreen
    c_white.add_mesh(prim_box(0.64, 0.08, 0.48, bevel=0.06), ty=1.10, tz=0.12, rx=0.18)
    c_dark.add_mesh(prim_box(0.54, 0.03, 0.36), ty=1.14, tz=0.13, rx=0.18)
    c_teal.add_mesh(prim_icosahedron(0.045, flat=False), tx=0.0, ty=1.16, tz=0.22)  # illuminated trackball
    c_glass.add_mesh(prim_box(0.36, 0.20, 0.03), ty=1.28, tz=0.0, rx=-0.55)  # command touchscreen

    # Articulated Monitor Arm + Widescreen Clinical Display
    c_ti.add_mesh(prim_cylinder(0.04, 0.045, 0.46, 14), ty=1.34, tz=-0.14)
    c_ti.add_mesh(prim_box(0.08, 0.08, 0.24), ty=1.56, tz=-0.06)
    c_white.add_mesh(prim_box(0.82, 0.52, 0.055, bevel=0.04), ty=1.64, tz=0.04, rx=-0.08)
    c_dark.add_mesh(prim_box(0.76, 0.46, 0.02), ty=1.64, tz=0.07, rx=-0.08)
    c_teal.add_mesh(prim_torus(0.14, 0.012, 8, 28, arc=math.pi * 0.72), ty=1.70, tz=0.085, rz=-2.7)

    # Coiled Flexible Probe Cable draping from console side cup to floating scanning pose
    cable_pts = [
        (0.33, 1.06, 0.12),
        (0.42, 0.82, 0.16),
        (0.50, 0.68, 0.24),
        (0.58, 0.86, 0.34),
        (0.64, 1.18, 0.38),
    ]
    c_ti.add_mesh(prim_tube(cable_pts, 0.018, 10))

    b.add_node(
        "US_ConsoleCart",
        [
            ("CeramicWhite", c_white),
            ("BrushedTitanium", c_ti),
            ("DarkMetallic", c_dark),
            ("GlowingTeal", c_teal),
            ("TranslucentGlass", c_glass),
        ],
        parent_idx=root,
    )

    # INDEPENDENT HIGHLIGHTABLE ULTRASOUND TRANSDUCER PROBE
    p_white, p_teal = MeshData(), MeshData()
    p_white.add_mesh(prim_cylinder(0.032, 0.058, 0.22, 16), sx=1.25, sz=0.72)
    p_teal.add_mesh(prim_box(0.13, 0.04, 0.055, bevel=0.18), ty=-0.12)
    b.add_node(
        "US_Probe",
        [("CeramicWhite", p_white), ("GlowingTeal", p_teal)],
        translation=(0.64, 1.28, 0.38),
        parent_idx=root,
    )
    return b.export(OUT_DIR / "ultrasound_cart.glb")


# 8. NOMI MATTE-OBSIDIAN CUBE COMPANION (SPENDZEN MASCOT EASTER EGG)
def build_nomi_companion() -> Dict[str, Any]:
    b = GlbSceneBuilder("NomiCompanion")
    root = b.add_node("Nomi_Root", [])

    body = MeshData().add_mesh(prim_box(0.64, 0.64, 0.64, bevel=0.18))
    eyes = MeshData()
    for sx in (-0.14, 0.14):
        eyes.add_mesh(prim_box(0.11, 0.055, 0.04, bevel=0.15), tx=sx, ty=0.05, tz=0.31)
    halo = MeshData().add_mesh(prim_torus(0.24, 0.016, 10, 36), rx=math.pi * 0.5, ty=0.46)
    b.add_node("Nomi_Body", [("MatteObsidian", body), ("GlowingTeal", eyes), ("Ultraviolet", halo)], parent_idx=root)
    return b.export(OUT_DIR / "nomi_companion.glb")


if __name__ == "__main__":
    builders = [
        build_hero_galaxy_core,
        build_starship,
        build_mecha,
        build_mri_scanner,
        build_ct_scanner,
        build_pet_ct_scanner,
        build_ultrasound_cart,
        build_nomi_companion,
    ]
    print("Generated custom CAD .glb models:")
    for fn in builders:
        stats = fn()
        print(
            f"  {stats['file']:26s} | {stats['kb']:6.1f} KB | nodes={stats['nodes']:2d} "
            f"meshes={stats['meshes']:2d} mats={stats['materials']:2d} tris={stats['triangles']:5d}"
        )
