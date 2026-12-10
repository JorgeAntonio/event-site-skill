"""Create a new event site from the template and install its dependencies.

Usage:  python scaffold.py <dest> [--no-install]

<dest> must be a NEW folder (it may exist only if it is empty). Nothing outside <dest> is touched.
Steps: check Node and npm -> copy assets/template into <dest> (without node_modules, dist or .astro)
-> `npm ci`, which installs exactly what package-lock.json says (reproducible).
"""
import argparse
import pathlib
import re
import shutil
import subprocess
import sys

TEMPLATE = pathlib.Path(__file__).resolve().parent.parent / "assets" / "template"
MIN_NODE = (22, 23, 4)  # what Astro 7 requires; see "engines" in the template package.json


def check_node():
    node, npm = shutil.which("node"), shutil.which("npm")
    if not node or not npm:
        sys.exit("Node.js and npm are required (https://nodejs.org). Install Node 22 LTS or newer and retry.")
    out = subprocess.run([node, "--version"], capture_output=True, text=True).stdout.strip()
    version = tuple(int(x) for x in re.match(r"v(\d+)\.(\d+)\.(\d+)", out).groups())
    if version < MIN_NODE:
        sys.exit(f"Node {out} is too old: this template needs {'.'.join(map(str, MIN_NODE))} or newer.")
    print(f"node {out}  ok")
    return npm


def main(a):
    npm = check_node()
    dest = pathlib.Path(a.dest).resolve()
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"{dest} already exists and is not empty. Choose a new folder.")
    shutil.copytree(TEMPLATE, dest, ignore=shutil.ignore_patterns("node_modules", "dist", ".astro"), dirs_exist_ok=True)
    print(f"template copied to {dest}")
    if not a.no_install:
        subprocess.run([npm, "ci", "--maxsockets=4", "--fetch-retries=8"], cwd=dest, check=True)
        print("dependencies installed")
    print("\nnext: edit src/data/site.ts, src/content/projects/*.json and src/data/event.ts, then run `npm run dev` in", dest)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dest")
    ap.add_argument("--no-install", action="store_true", help="copy the template but skip npm ci")
    main(ap.parse_args())
