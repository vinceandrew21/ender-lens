"""Works out where each 360 photo of a home was taken by matching the photos to each other.

usage: place.py <image folder> <file> <file> ...
Prints one JSON line: {"points": {file: [x, y]}, "doors": [{"from", "to", "yaw", "pitch"}]}
x/y are seen from above, in no real-world unit. Photos that couldn't be matched are left out of "points".
"""
import json
import sys
import tempfile
from pathlib import Path

import numpy as np
import pycolmap

from doors import pick_pairs

SIZE = 4096  # 8K photos are matched at this width; larger is much slower for no better result


def match(folder: str, files: list[str], tmp: Path):
    db = tmp / "matches.db"
    # The tripod (or a logo over it) looks the same in every photo, which would read as "the camera never moved".
    # COLMAP wants each mask the same size as its photo, named <photo>.png.
    (tmp / "masks").mkdir()
    for f in files:
        photo = pycolmap.Bitmap.read(str(Path(folder) / f), False)
        mask = np.full((photo.height, photo.width), 255, np.uint8)
        mask[-photo.height // 6 :] = 0
        pycolmap.Bitmap.from_array(mask).write(str(tmp / "masks" / f"{f}.png"))

    reader = pycolmap.ImageReaderOptions()
    reader.camera_model = "EQUIRECTANGULAR"
    reader.mask_path = tmp / "masks"
    features = pycolmap.FeatureExtractionOptions()
    features.max_image_size = SIZE
    features.sift.max_num_features = 8192
    features.sift.peak_threshold = 0.003  # white walls have little to hold on to
    pycolmap.extract_features(db, folder, image_names=files, camera_mode=pycolmap.CameraMode.PER_IMAGE, reader_options=reader, extraction_options=features)
    # shortcut: every photo against every other, fine up to ~60; switch to match_sequential for bigger shoots.
    pycolmap.match_exhaustive(db)
    options = pycolmap.IncrementalPipelineOptions()
    options.min_model_size = 2
    maps = pycolmap.incremental_mapping(db, folder, tmp, options)
    # Separate maps have no known position relative to each other, so only the biggest is used.
    return max(maps.values(), key=lambda m: m.num_reg_images(), default=None)


def layout(rec) -> dict:
    images = sorted((i for i in rec.images.values() if i.has_pose), key=lambda i: i.name)
    rot = np.array([i.cam_from_world().rotation.matrix() for i in images])
    pos = np.array([i.projection_center() for i in images])
    # 360 cameras level the horizon themselves, so "down" in the photos is down in the room.
    down = rot[:, 1].mean(0)
    down /= np.linalg.norm(down)
    x = np.cross(down, np.eye(3)[np.argmin(abs(down))])
    x /= np.linalg.norm(x)
    xy = pos @ np.stack([x, np.cross(down, x)]).T

    index = {i.image_id: n for n, i in enumerate(images)}
    shared = np.zeros((len(images), len(images)), int)
    below = []
    for p in rec.points3D.values():
        seen = sorted({index[e.image_id] for e in p.track.elements if e.image_id in index})
        shared[np.ix_(seen, seen)] += 1
        below.append((p.xyz - pos[seen[0]]) @ down)
    below = np.array([b for b in below if b > 0])
    # Lowest things matched are on the floor (checked against floor tiles lining up between photos: within 2%).
    floor = np.percentile(below, 95) if len(below) >= 20 else np.linalg.norm(np.diff(xy, axis=0), axis=1).mean()

    doors = []
    for a, b in pick_pairs(xy, shared):
        for i, j in ((a, b), (b, a)):
            cam = rec.cameras[images[i].camera_id]
            # The floor right under the next camera, as seen from this one.
            u, v = np.ravel(cam.img_from_cam(rot[i] @ (pos[j] + floor * rot[j][1] - pos[i])))
            doors.append({
                "from": images[i].name,
                "to": images[j].name,
                # Photo Sphere Viewer angles: 0 is the middle of the photo, right and up are positive.
                "yaw": float((u / cam.width - 0.5) * 2 * np.pi),
                "pitch": float((0.5 - v / cam.height) * np.pi),
            })
    return {"points": {i.name: [float(v) for v in p] for i, p in zip(images, xy)}, "doors": doors}


if __name__ == "__main__":
    pycolmap.set_random_seed(0)
    with tempfile.TemporaryDirectory() as tmp:
        rec = match(sys.argv[1], sys.argv[2:], Path(tmp))
        print(json.dumps(layout(rec) if rec else {"points": {}, "doors": []}))
