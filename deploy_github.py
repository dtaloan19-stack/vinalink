#!/usr/bin/env python3
"""
1-Command GitHub Sync for Vinalink Web App (dtaloan19-stack/vinalink)
Pushes all files (HTML, CSS, JS, images) cleanly to `main` via gh.cmd Git Data API.
"""
import argparse
import base64
import json
import os
import subprocess
from pathlib import Path

GH_CMD = Path(os.environ.get("USERPROFILE", r"C:\Users\Admin")) / r".gemini\config\plugins\github\skills\github\scripts\gh.cmd"
OWNER = "dtaloan19-stack"
REPO = "vinalink"
ROOT = Path(__file__).resolve().parent


def run_gh(args, input_json=None):
    cmd = [str(GH_CMD)] + args
    stdin_data = json.dumps(input_json).encode("utf-8") if input_json is not None else None
    proc = subprocess.run(cmd, input=stdin_data, capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError(
            f"gh failed ({proc.returncode}): {' '.join(args)}\n"
            f"STDOUT: {proc.stdout.decode('utf-8', 'replace')}\n"
            f"STDERR: {proc.stderr.decode('utf-8', 'replace')}"
        )
    out = proc.stdout.decode("utf-8", "replace").strip()
    return json.loads(out) if out and (out.startswith("{") or out.startswith("[")) else out


def main():
    parser = argparse.ArgumentParser(description="Push Vinalink project updates to GitHub main branch.")
    parser.add_argument("-m", "--message", default="Update Vinalink Wellness Hub", help="Commit message")
    args = parser.parse_args()

    skip_dirs = {".git", "__pycache__", "node_modules", ".vercel"}
    all_files = sorted(
        [p for p in ROOT.rglob("*") if p.is_file() and not any(part in skip_dirs for part in p.relative_to(ROOT).parts)],
        key=lambda p: p.relative_to(ROOT).as_posix(),
    )

    ref = run_gh(["api", f"repos/{OWNER}/{REPO}/git/ref/heads/main"])
    head_sha = ref["object"]["sha"]
    commit_obj = run_gh(["api", f"repos/{OWNER}/{REPO}/git/commits/{head_sha}"])
    base_tree_sha = commit_obj["tree"]["sha"]

    # Only upload changed/new files by comparing blob SHAs against existing tree (fast!)
    existing_tree = run_gh(["api", f"repos/{OWNER}/{REPO}/git/trees/{base_tree_sha}?recursive=1"])
    existing_shas = {item["path"]: item["sha"] for item in existing_tree.get("tree", []) if item.get("type") == "blob"}

    import hashlib

    tree_entries = []
    changed = 0
    for f in all_files:
        rel = f.relative_to(ROOT).as_posix()
        data = f.read_bytes()
        git_blob_sha = hashlib.sha1(f"blob {len(data)}\0".encode("utf-8") + data).hexdigest()
        if existing_shas.get(rel) == git_blob_sha:
            tree_entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": git_blob_sha})
            continue
        b64 = base64.b64encode(data).decode("ascii")
        blob = run_gh(
            ["api", "-X", "POST", f"repos/{OWNER}/{REPO}/git/blobs", "--input", "-"],
            input_json={"content": b64, "encoding": "base64"},
        )
        tree_entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        changed += 1
        print(f"  + {rel} ({len(data)} bytes)")

    if changed == 0:
        print(f"[OK] No local changes detected. Latest COMMIT_SHA={head_sha}")
        return

    new_tree = run_gh(
        ["api", "-X", "POST", f"repos/{OWNER}/{REPO}/git/trees", "--input", "-"],
        input_json={"tree": tree_entries},
    )
    new_commit = run_gh(
        ["api", "-X", "POST", f"repos/{OWNER}/{REPO}/git/commits", "--input", "-"],
        input_json={"message": args.message, "tree": new_tree["sha"], "parents": [head_sha]},
    )
    run_gh(
        ["api", "-X", "PATCH", f"repos/{OWNER}/{REPO}/git/refs/heads/main", "--input", "-"],
        input_json={"sha": new_commit["sha"], "force": False},
    )
    sha = new_commit["sha"]
    print(f"[OK] Pushed {changed} changed file(s) -> COMMIT_SHA={sha}")
    print(f"     Repo: https://github.com/{OWNER}/{REPO}")


if __name__ == "__main__":
    main()
