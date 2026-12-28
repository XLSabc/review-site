
#!/usr/bin/env python3
"""Build the unified quick-search index for the review site.

Usage:
    python tools/build_search_index.py

The script reads subjects/gaocheng/index.html and subjects/gaoshu/index.html
(when run from the repository root) or ../subjects/... (when run from tools/)
and writes assets/search-index.js.  Only the Python standard library is used.
"""
from __future__ import annotations

import ast
import html
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "search-index.js"
SUBJECTS = {
    "gaocheng": ROOT / "subjects" / "gaocheng" / "index.html",
    "gaoshu": ROOT / "subjects" / "gaoshu" / "index.html",
}

BLOCK_TAG = re.compile(
    r"</(?:p|div|h[1-6]|li|pre|tr|td|th|section|article|details|summary|blockquote|ul|ol)>|<br\s*/?>",
    re.I,
)
TAG = re.compile(r"<[^>]+>")
IMG = re.compile(r"<img\b[^>]*>", re.I | re.S)
MATH = re.compile(r"\$([^$]+)\$")
WS = re.compile(r"\s+")

# TeX commands that benefit from a readable inline form in search results.
TEX_WORDS = {
    "lim": "lim", "ln": "ln", "log": "log", "sin": "sin", "cos": "cos",
    "tan": "tan", "cot": "cot", "sec": "sec", "csc": "csc", "arcsin": "arcsin",
    "arccos": "arccos", "arctan": "arctan", "exp": "exp", "max": "max",
    "min": "min", "sup": "sup", "inf": "inf", "det": "det",
    "alpha": "α", "beta": "β", "gamma": "γ", "delta": "δ", "epsilon": "ε",
    "varepsilon": "ε", "zeta": "ζ", "eta": "η", "theta": "θ", "lambda": "λ",
    "mu": "μ", "nu": "ν", "xi": "ξ", "pi": "π", "rho": "ρ", "sigma": "σ",
    "tau": "τ", "phi": "φ", "varphi": "φ", "chi": "χ", "psi": "ψ", "omega": "ω",
    "Gamma": "Γ", "Delta": "Δ", "Theta": "Θ", "Lambda": "Λ", "Pi": "Π",
    "Sigma": "Σ", "Phi": "Φ", "Psi": "Ψ", "Omega": "Ω",
    "to": "→", "rightarrow": "→", "leftarrow": "←", "infty": "∞",
    "int": "∫", "iint": "∬", "iiint": "∭", "oint": "∮", "sum": "∑",
    "prod": "∏", "cdot": "·", "times": "×", "div": "÷", "pm": "±",
    "le": "≤", "leq": "≤", "ge": "≥", "geq": "≥", "ne": "≠", "neq": "≠",
    "approx": "≈", "sim": "∼", "equiv": "≡", "partial": "∂", "prime": "′",
    "ldots": "…", "dots": "…", "in": "∈", "notin": "∉", "subset": "⊂",
    "subseteq": "⊆", "cup": "∪", "cap": "∩", "forall": "∀", "exists": "∃",
    "Rightarrow": "⇒", "Leftrightarrow": "⇔", "leftrightarrow": "↔",
    "circ": "°", "degree": "°", "perp": "⊥", "parallel": "∥",
    "angle": "∠", "triangle": "△", "langle": "⟨", "rangle": "⟩",
}
TEX_DROP = ("left", "right", "displaystyle", "textstyle", "limits", "nolimits")
TEX_SYMBOL = {"{": "", "}": "", "&": " ", "\\": "", ",": " ", ";": " ", "!": " ", ":": " "}


def tex_to_text(tex: str) -> str:
    """Turn common LaTeX into something readable in a search result."""
    s = tex

    # Handle a few constructs whose arguments read much better in a different form.
    s = re.sub(r"\\lim\s*_\s*\{([^{}]*)\}", lambda m: "lim(" + tex_to_text(m.group(1)) + ")", s)
    s = re.sub(r"\\[,;:!]", " ", s)
    s = re.sub(r"\\(?:left|right|displaystyle|textstyle|limits|nolimits)\b", "", s)
    for _ in range(3):
        s = re.sub(r"\\frac\{([^{}]*)\}\{([^{}]*)\}", r"(\1)/(\2)", s)
        s = re.sub(r"\\sqrt\{([^{}]*)\}", r"√(\1)", s)
        s = re.sub(r"\\text\{([^{}]*)\}", r"\1", s)
        s = re.sub(r"\\mathrm\{([^{}]*)\}", r"\1", s)
        s = re.sub(r"\\operatorname\{([^{}]*)\}", r"\1", s)

    def word(match: re.Match[str]) -> str:
        name = match.group(1)
        if name not in TEX_WORDS:
            return " "
        replacement = TEX_WORDS[name]
        # Words such as lim / sin need air around them; symbols such as → do not.
        if replacement and replacement[0].isalpha():
            return " " + replacement + " "
        return replacement

    s = re.sub(r"\\([A-Za-z]+)", word, s)
    s = s.replace("{", "").replace("}", "")
    s = s.replace("\\", "")
    s = re.sub(r"\s+_\s*", "_", s)
    s = re.sub(r"\s*\^\s*", "^", s)
    s = re.sub(r"\s*([→←=≤≥≠≈±×÷·∼])\s*", r"\1", s)
    s = re.sub(r"\b(lim|ln|log|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|exp|max|min|sup|inf|det)\s+\(", r"\1(", s)
    s = re.sub(r"\(\s+", "(", s)
    s = re.sub(r"\s+\)", ")", s)
    s = re.sub(r"\s+([,.;:，。；：])", r"\1", s)
    s = WS.sub(" ", s).strip()
    return s


def cleanup_text(s: str) -> str:
    """HTML-aware plain text with TeX made legible."""
    s = IMG.sub(" ", s)
    s = re.sub(r"<style\b[^>]*>.*?</style>", " ", s, flags=re.I | re.S)
    s = re.sub(r"<script\b[^>]*>.*?</script>", " ", s, flags=re.I | re.S)
    s = BLOCK_TAG.sub(" ", s)
    s = TAG.sub(" ", s)
    s = html.unescape(s)
    s = s.replace("\xa0", " ").replace("\u200b", "")

    def repl(m: re.Match[str]) -> str:
        raw = m.group(1)
        # A literal dollar amount or code snippet is unusual, but keep it if it
        # does not look like math at all.
        if not re.search(r"[\\^_{}]", raw) and len(raw) > 60:
            return raw
        return tex_to_text(raw)

    s = MATH.sub(repl, s)
    return WS.sub(" ", s).strip()


def clip(text: str, limit: int) -> str:
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def bracket_end(text: str, start: int) -> int:
    """Index just after the bracket that closes text[start] (which is '[')."""
    depth = 0
    in_str = False
    esc = False
    for i in range(start, len(text)):
        ch = text[i]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                return i + 1
    raise ValueError("unterminated JSON array")


def js_list(text: str, name: str) -> list:
    """Read a small, flat JS literal (single- or double-quoted strings)."""
    start = text.index(name + "=")
    start = text.index("[", start)
    end = bracket_end(text, start)
    raw = text[start:end]
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return ast.literal_eval(raw)


def index_gaocheng(path: Path) -> list[list[str]]:
    src = path.read_text(encoding="utf-8")
    entries: list[list[str]] = []
    for match in re.finditer(r"<article\b([^>]*)>(.*?)</article>", src, re.S | re.I):
        attrs, inner = match.group(1), match.group(2)
        id_match = re.search(r'\bid="([^"]+)"', attrs)
        if not id_match:
            continue
        art_id = id_match.group(1)
        title_match = re.search(r"<h3[^>]*>(.*?)</h3>", inner, re.S | re.I)
        if not title_match:
            continue
        title = cleanup_text(title_match.group(1))
        cat_match = re.search(r"<small[^>]*>(.*?)</small>", inner, re.S | re.I)
        cat = cleanup_text(cat_match.group(1)) if cat_match else ""
        body = inner
        body = body.replace(title_match.group(0), " ", 1)
        if cat_match:
            body = body.replace(cat_match.group(0), " ", 1)
        text = cleanup_text(body)
        entries.append([art_id, title, cat, clip(text, 4000)])
    return entries


def index_gaoshu(path: Path) -> list[list[str]]:
    src = path.read_text(encoding="utf-8")
    d_start = src.index("const D=") + len("const D=")
    d_end = bracket_end(src, d_start)
    data = json.loads(src[d_start:d_end])
    names = js_list(src, "names")
    entries: list[list[str]] = []
    for i, section in enumerate(data):
        for j, topic in enumerate(section):
            title, body, questions = topic[0], topic[1], topic[2]
            topic_id = f"{i}-{j}"
            plain_topic = cleanup_text(title)
            plain_body = cleanup_text(body) if body else ""
            if not questions or body:
                entries.append([topic_id, plain_topic, names[i], clip(plain_body, 4000)])
            for k, q in enumerate(questions):
                q_html, a_html = q[0], q[1]
                opts = q[2] if len(q) > 2 and q[2] else []
                q_text = cleanup_text(q_html)
                a_text = cleanup_text(a_html)
                opt_text = " ".join(cleanup_text(x) for x in opts)
                entry_title = clip(q_text, 150)
                searchable = " ".join(x for x in (q_text, a_text, opt_text) if x)
                cat = names[i] + " · " + plain_topic + f" · 第 {k + 1} 题" if i in (3, 4, 5) else names[i] + " · " + plain_topic
                entries.append([f"{topic_id}-{k}", entry_title, cat, clip(searchable, 4000)])
    return entries


def main() -> int:
    missing = [str(p) for p in SUBJECTS.values() if not p.exists()]
    if missing:
        print("Missing subject pages: " + ", ".join(missing), file=sys.stderr)
        return 1
    gaocheng = index_gaocheng(SUBJECTS["gaocheng"])
    gaoshu = index_gaoshu(SUBJECTS["gaoshu"])
    payload = {
        "v": 1,
        "generated": date.today().isoformat(),
        "totals": {"gaocheng": len(gaocheng), "gaoshu": len(gaoshu)},
        "entries": {"gaocheng": gaocheng, "gaoshu": gaoshu},
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        "window.STUDY_INDEX=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    size = OUT.stat().st_size
    print(f"Wrote {OUT.relative_to(ROOT)} ({size:,} bytes)")
    print(f"gaocheng articles: {len(gaocheng)}; gaoshu entries: {len(gaoshu)}")
    print("sample gaocheng:", json.dumps(gaocheng[:1], ensure_ascii=False)[:350])
    print("sample gaoshu:", json.dumps(gaoshu[:1], ensure_ascii=False)[:350])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
