#!/usr/bin/env python3
"""autofit_stretch.py — closed-loop page-fill calibration for build_docx.js.

Answers "what --stretch factor makes THIS resume fill exactly one page?"
by measuring, not guessing:

  build docx @F → Word (AppleScript, silent) → PDF → pdftoppm 72dpi grayscale
  → find the last ink row on page 1 → linearly solve F → repeat (≤4 iters).

Requires macOS + Microsoft Word + poppler (pdftoppm/pdfinfo).
First run may trigger a macOS "Terminal wants to control Word" prompt — allow it.

Usage:
  python3 autofit_stretch.py <spec.json> --out-dir DIR [--target-gap-px 8]

Writes <Name>_resume_v1.docx at the calibrated stretch into --out-dir and
prints the factor. Letter page @72dpi: 612×792, 0.6in margin = 43px, so the
ideal last ink row is ~749 − gap.
"""
import subprocess, sys, os, re, tempfile, glob

PAGE_H, MARGIN = 792, 43            # letter @72dpi, 0.6in margins
INK = 130                           # gray threshold: darker = ink

def sh(*cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, text=True, **kw)

def build(spec, outdir, F):
    here = os.path.dirname(os.path.abspath(__file__))
    sh("node", os.path.join(here, "build_docx.js"), spec, "--out-dir", outdir, "--stretch", f"{F:.3f}")
    docx = [f for f in glob.glob(os.path.join(outdir, "*_resume_v1.docx"))]
    assert docx, "build produced no *_resume_v1.docx"
    return docx[0]

SOFFICE_CANDIDATES = [
    "/Applications/LibreOffice.app/Contents/MacOS/soffice",
    "/usr/local/bin/soffice", "/opt/homebrew/bin/soffice", "soffice",
]

def soffice_bin():
    for c in SOFFICE_CANDIDATES:
        if os.path.sep in c and os.path.exists(c): return c
        try:
            subprocess.run([c, "--version"], capture_output=True, check=True); return c
        except Exception: pass
    return None

def to_pdf(docx, pdf):
    """docx → pdf. Prefer headless LibreOffice (no dialogs, no Word needed);
    fall back to Word via AppleScript (may hit sandbox permission dialogs)."""
    if os.path.exists(pdf): os.remove(pdf)
    so = soffice_bin()
    if so:
        outdir = os.path.dirname(pdf)
        sh(so, "--headless", "--convert-to", "pdf", "--outdir", outdir, docx)
        produced = os.path.join(outdir, os.path.splitext(os.path.basename(docx))[0] + ".pdf")
        if produced != pdf: os.replace(produced, pdf)
    else:
        script = f'''
        with timeout of 90 seconds
        tell application "Microsoft Word"
          open POSIX file "{docx}"
          set theDoc to active document
          save as theDoc file name "{pdf}" file format format PDF
          close theDoc saving no
        end tell
        end timeout'''
        sh("osascript", "-e", script)
    assert os.path.exists(pdf), "conversion produced no PDF"

def measure(pdf):
    """Return (pages, last_ink_row_page1)."""
    info = sh("pdfinfo", pdf).stdout
    pages = int(re.search(r"Pages:\s+(\d+)", info).group(1))
    with tempfile.TemporaryDirectory() as td:
        pref = os.path.join(td, "p")
        sh("pdftoppm", "-gray", "-r", "72", "-f", "1", "-l", "1", pdf, pref)
        pgm = glob.glob(pref + "*")[0]
        data = open(pgm, "rb").read()
        # parse P5: magic, width, height, maxval, then raster
        m = re.match(rb"P5\s+(\d+)\s+(\d+)\s+(\d+)\s", data)
        w, h = int(m.group(1)), int(m.group(2))
        raster = data[m.end():]
        last = 0
        for y in range(h - 1, -1, -1):
            row = raster[y * w:(y + 1) * w]
            if any(px < INK for px in row):
                last = y
                break
    return pages, last

def main():
    spec = sys.argv[1]
    outdir = sys.argv[sys.argv.index("--out-dir") + 1]
    gap = int(sys.argv[sys.argv.index("--target-gap-px") + 1]) if "--target-gap-px" in sys.argv else 8
    target = PAGE_H - MARGIN - gap          # ideal last ink row
    os.makedirs(outdir, exist_ok=True)

    tries = []                              # (F, last_row) on single-page builds
    F, lo, hi = 1.0, 1.0, 2.2
    for i in range(5):
        docx = build(spec, outdir, F)
        pdf = docx.replace(".docx", f".fit.pdf")
        to_pdf(docx, pdf)
        pages, last = measure(pdf)
        os.remove(pdf)
        print(f"iter {i}: stretch={F:.3f} → pages={pages}, last_ink_row={last} (target {target})")
        if pages > 1:                       # overflow → shrink bracket
            hi = F
            F = (lo + hi) / 2
            continue
        tries.append((F, last))
        if abs(last - target) <= 6:
            print(f"CONVERGED: --stretch {F:.3f}")
            return
        lo = max(lo, F) if last < target else lo
        hi = min(hi, F) if last > target else hi
        if len(tries) >= 2:                 # linear solve from the two closest points
            (f1, h1), (f2, h2) = tries[-2], tries[-1]
            F = f1 + (target - h1) * (f2 - f1) / (h2 - h1) if h2 != h1 else (lo + hi) / 2
        else:                               # first proportional guess
            F = F * (target - MARGIN) / max(last - MARGIN, 1)
        F = min(max(F, lo + 0.005), hi - 0.005)
    print(f"stopped after 5 iters; best --stretch {tries[-1][0]:.3f} (last row {tries[-1][1]})")

if __name__ == "__main__":
    main()
