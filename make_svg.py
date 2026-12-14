"""
Run once (or whenever you edit your info) to generate dark_mode.svg and light_mode.svg.
today.py then only refreshes the numbers inside them.

    python make_svg.py
"""
from xml.sax.saxutils import escape

# ----------------------------- EDIT THESE -----------------------------
TITLE = "class Dominic:"
INFO = [
    ("OS", "macOS"),
    ("Uptime", None),
    ("Kernel", "Full-stack software engineer"),
    ("IDE", "VS Code (future Vim Warrior)"),
    ("Focus", "Real-time systems"),
    ("", ""),
    ("Languages.Programming", "Elixir, TypeScript, Kotlin"),
    ("Languages.Computer", "HTML, CSS, SQL, JSON"),
    ("", ""),
    ("Hobbies.Hardware", "[Raspberry Pi, Arduino]"),
    ("", ""),
    ("Internships", "True Anomaly & RazeMath"),
]
CONTACT = [
    ("Email.Personal", "dom.alfo@outlook.com"),
    ("LinkedIn", "dominic-alfonso"),
]
LINE_WIDTH = 58             # characters per row on the right side (dot leaders pad to this)
# -----------------------------------------------------------------------

ART_FONT = 9.2              # px, ASCII art
ART_LH = 10.4
TXT_FONT = 16
TXT_LH = 20
ART_X = 15
TXT_X = 480

THEMES = {
    "dark_mode": dict(bg="#161b22", art="#8b949e", key="#ffa657", value="#a5d6ff",
                      cc="#616e7f", add="#3fb950", dele="#f85149", text="#c9d1d9"),
    "light_mode": dict(bg="#f6f8fa", art="#57606a", key="#953800", value="#0a3069",
                       cc="#c2cfde", add="#1a7f37", dele="#cf222e", text="#24292f"),
}


def load_art():
    lines = [l.rstrip("\n") for l in open("art.txt", encoding="utf-8")]
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    return lines


def dots(key, value, width=LINE_WIDTH):
    n = max(3, width - len(key) - len(value) - 2)
    return " " + "." * n + " "


def build(theme_name, t, art):
    rows = []        # text rows on the right: list of tspan strings
    y = 30

    def add(markup):
        nonlocal y
        rows.append(f'<tspan x="{TXT_X}" y="{y}">{markup}</tspan>')
        y += TXT_LH

    def kv(key, value, vid=None, dots_id=None, extra=""):
        v = escape(value)
        d = dots(key, value)
        vtag = f'<tspan class="value" id="{vid}">{v}</tspan>' if vid else f'<tspan class="value">{v}</tspan>'
        dtag = f'<tspan class="cc" id="{dots_id}">{d}</tspan>' if dots_id else f'<tspan class="cc">{d}</tspan>'
        add(f'<tspan class="key">{escape(key)}</tspan>:{dtag}{vtag}{extra}')

    def header(text, highlight=False):
        label = escape(text)
        if highlight:
            label = f'<tspan class="key">{label}</tspan>'
        add(f'{label} <tspan class="cc">{"-" * max(1, LINE_WIDTH - len(text) - 1)}</tspan>')

    header(TITLE, highlight=True)
    for k, v in INFO:
        if not k:
            add("")
        elif v is None:
            kv(k, "—", vid="age_data", dots_id="age_data_dots")
        else:
            kv(k, v)
    add("")
    header("- Contact")
    for k, v in CONTACT:
        kv(k, v)
    add("")
    header("- GitHub Stats")
    # Repos + contributed on one line, like the original
    add('<tspan class="key">Repos</tspan>:<tspan class="cc" id="repo_data_dots"> .... </tspan>'
        '<tspan class="value" id="repo_data">0</tspan> {<tspan class="key">Contributed</tspan>: '
        '<tspan class="value" id="contrib_data">0</tspan>} | '
        '<tspan class="key">Stars</tspan>:<tspan class="cc" id="star_data_dots"> .. </tspan>'
        '<tspan class="value" id="star_data">0</tspan>')
    add('<tspan class="key">Commits</tspan>:<tspan class="cc" id="commit_data_dots"> .... </tspan>'
        '<tspan class="value" id="commit_data">0</tspan> | '
        '<tspan class="key">Followers</tspan>:<tspan class="cc" id="follower_data_dots"> .. </tspan>'
        '<tspan class="value" id="follower_data">0</tspan>')
    add('<tspan class="key">Lines of Code on GitHub</tspan>:<tspan class="cc" id="loc_data_dots"> .. </tspan>'
        '<tspan class="value" id="loc_data">0</tspan> ('
        '<tspan class="addColor" id="loc_add">0</tspan><tspan class="addColor">++</tspan>, '
        '<tspan class="delColor" id="loc_del">0</tspan><tspan class="delColor">--</tspan>)')

    art_h = len(art) * ART_LH + 30
    height = int(max(art_h, y + 10))
    width = TXT_X + int(LINE_WIDTH * TXT_FONT * 0.6) + 20

    art_tspans = "".join(
        f'<tspan x="{ART_X}" y="{20 + i * ART_LH:.1f}">{escape(line)}</tspan>'
        for i, line in enumerate(art)
    )
    return f'''<?xml version='1.0' encoding='UTF-8'?>
<svg xmlns="http://www.w3.org/2000/svg" font-family="ConsolasFallback,Consolas,'Courier New',monospace" width="{width}px" height="{height}px" font-size="{TXT_FONT}px">
<style>
@font-face {{
  src: local('Consolas'), local('Consolas Bold');
  font-family: 'ConsolasFallback';
  font-display: swap;
  size-adjust: 109%;
}}
.key {{fill: {t["key"]};}}
.value {{fill: {t["value"]};}}
.addColor {{fill: {t["add"]};}}
.delColor {{fill: {t["dele"]};}}
.cc {{fill: {t["cc"]};}}
text, tspan {{white-space: pre;}}
</style>
<rect width="{width}px" height="{height}px" fill="{t["bg"]}" rx="15"/>
<text x="{ART_X}" y="20" fill="{t["art"]}" font-size="{ART_FONT}px" xml:space="preserve">{art_tspans}</text>
<text x="{TXT_X}" y="30" fill="{t["text"]}" xml:space="preserve">{"".join(rows)}</text>
</svg>
'''


if __name__ == "__main__":
    art = load_art()
    for name, theme in THEMES.items():
        with open(f"{name}.svg", "w", encoding="utf-8") as f:
            f.write(build(name, theme, art))
        print("wrote", f"{name}.svg")
