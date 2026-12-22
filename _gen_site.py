# -*- coding: utf-8 -*-
import sys, pathlib, json
HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parent / "_w3334"))
import build as B
from build import E, wrap, img_svg
from _content import *
from _rounds import ROUNDS, VERIFY_EXTRA
PAPER, INK, MUT, RULE, C_, M_, Y_, K_ = "#f7f6f2", "#231815", "#5b5650", "#d8d4cc", "#00a0e9", "#e4007f", "#fff100", "#231815"
SANS = "Noto Sans CJK SC, PingFang SC, Microsoft YaHei, sans-serif"
MONO = "DejaVu Sans Mono, Menlo, Consolas, monospace"
def marks(w, h, o=10, l=14):
    s = ""
    for x, y, dx, dy in [(o, o, 1, 1), (w - o, o, -1, 1), (o, h - o, 1, -1), (w - o, h - o, -1, -1)]:
        s += '<path d="M%d %d h%d M%d %d v%d" stroke="%s" stroke-width="1"/>' % (x, y + dy * 4, dx * l, x + dx * 4, y, dy * l, INK)
    return s
def bars(x, y, s=10):
    return "".join('<rect x="%d" y="%d" width="%d" height="%d" fill="%s"/>' % (x + i * s, y, s, s, c) for i, c in enumerate([C_, M_, Y_, K_, "#7fcff4", "#f17fbf", "#fff87f", "#918c8a"]))
def repo_svg(r):
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 300" width="560" height="300" role="img" aria-label="%s">' % E("%s 卡片：总分 %d，%s" % (r["name"], r["score"], r["status"])), '<title>%s</title>' % E(r["name"]),
         '<rect width="560" height="300" fill="%s"/>' % PAPER, marks(560, 300), '<rect x="24" y="24" width="512" height="252" fill="#fff" stroke="%s"/>' % RULE, bars(400, 34),
         '<text x="40" y="44" font-family="%s" font-size="11" fill="%s">PROOF %02d · %s · %s</text>' % (MONO, MUT, r["rank"], E(r["sha"] or ""), E((r["date"] or "")[:10])),
         '<text x="40" y="78" font-family="%s" font-size="20" font-weight="700" fill="%s">%s</text>' % (SANS, INK, E(r["name"])),
         '<text x="40" y="100" font-family="%s" font-size="12" fill="%s">%s · ★ %s · %s</text>' % (SANS, MUT, E(r["status"]), r["stars"], E(r["lic"][:24])),
         '<text x="500" y="92" text-anchor="end" font-family="%s" font-size="40" font-weight="700" fill="%s">%d</text>' % (MONO, M_, r["score"])]
    for i, ln in enumerate(wrap(r["mech"], 30)[:2]): o.append('<text x="40" y="%d" font-family="%s" font-size="15" fill="%s">%s</text>' % (132 + i * 21, SANS, INK, E(ln)))
    for i, (k, v, mx, col) in enumerate([("适配", r["fit"], 40, C_), ("协同", r["col"], 30, M_), ("追踪", r["run"], 20, "#c9b800"), ("维护", r["mt"], 10, K_)]):
        y = 186 + i * 18
        o.append('<text x="40" y="%d" font-family="%s" font-size="11.5" fill="%s">%s</text><rect x="78" y="%d" width="300" height="8" fill="none" stroke="%s"/><rect x="78" y="%d" width="%.1f" height="8" fill="%s"/><text x="388" y="%d" font-family="%s" font-size="11.5" fill="%s">%d/%d</text>' % (y + 8, SANS, MUT, k, y, RULE, y, 300 * v / mx, col, y + 8, MONO, INK, v, mx))
    o.append('<text x="40" y="266" font-family="%s" font-size="11" fill="%s">%s</text>' % (SANS, MUT, E(r["note"][:40])))
    o.append("</svg>"); return "".join(o)
def branch_svg(Bd):
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 430" width="900" height="430" role="img" aria-label="%s"><title>三分支图</title>' % E(BRANCH_ALT), '<rect width="900" height="430" fill="%s"/>' % PAPER, marks(900, 430), bars(780, 20)]
    o.append('<rect x="270" y="30" width="360" height="44" fill="#fff" stroke="%s" stroke-width="2"/><text x="450" y="58" text-anchor="middle" font-family="%s" font-size="16" font-weight="700" fill="%s">%s</text>' % (INK, SANS, INK, E(Bd["start"])))
    for (name, steps, col, x) in [("正常", Bd["normal"], C_, 30), ("超时", Bd["timeout"], "#b8a600", 320), ("人工退回", Bd["manual"], M_, 610)]:
        o.append('<path d="M450 74 C450 96 %d 92 %d 112" fill="none" stroke="%s" stroke-width="2"/>' % (x + 130, x + 130, col))
        o.append('<rect x="%d" y="112" width="260" height="34" fill="%s"/><text x="%d" y="135" text-anchor="middle" font-family="%s" font-size="15" font-weight="700" fill="%s">%s</text>' % (x, col, x + 130, SANS, "#fff" if col != "#b8a600" else INK, name))
        for i, s in enumerate(steps):
            y = 160 + i * 62; ls = wrap(s, 18)[:2]
            o.append('<rect x="%d" y="%d" width="260" height="48" fill="#fff" stroke="%s"/>' % (x, y, col))
            for j, ln in enumerate(ls): o.append('<text x="%d" y="%d" text-anchor="middle" font-family="%s" font-size="13.5" fill="%s">%s</text>' % (x + 130, y + (29 if len(ls) == 1 else 21 + j * 17), SANS, INK, E(ln)))
            if i < len(steps) - 1: o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="1.5"/>' % (x + 130, y + 48, x + 130, y + 62, col))
    o.append("</svg>"); return "".join(o)
def sec(id_, no, kicker, title, body):
    return '<section id="%s" class="proofsec" aria-labelledby="h-%s"><i class="cm tl" aria-hidden="true"></i><i class="cm tr" aria-hidden="true"></i><i class="cm bl" aria-hidden="true"></i><i class="cm br" aria-hidden="true"></i><div class="slug" aria-hidden="true"><span>chat-33 / %s</span><span class="cmyk"><b></b><b></b><b></b><b></b></span><span>PROOF %s</span></div><p class="kick">%s</p><h2 id="h-%s">%s</h2>%s</section>' % (id_, id_, id_, no, E(kicker), id_, E(title), body)
def cover(C):
    return ('<header class="cover proofsec"><i class="cm tl" aria-hidden="true"></i><i class="cm tr" aria-hidden="true"></i><i class="cm bl" aria-hidden="true"></i><i class="cm br" aria-hidden="true"></i><div class="slug" aria-hidden="true"><span>chat-33 / cover</span><span class="cmyk"><b></b><b></b><b></b><b></b></span><span>PROOF 00</span></div>'
            '<div class="cv"><div><p class="kick">对话 33 · 资产 68</p><h1>八行业商业材料模板</h1><p class="sub">机器人、汽车、游戏、教育、科技企业、电商、餐饮、个人求职，各 5 种材料，一共 40 套。每套有信息结构、版式规则、可替换字段、数据来源字段和交付前检查；在页面里就能填写、检查、导出。</p>'
            '<dl class="kpis"><div><dt>行业</dt><dd>8</dd></div><div><dt>材料</dt><dd>5</dd></div><div><dt>模板</dt><dd>40</dd></div><div><dt>检查表</dt><dd>12<small> 项</small></dd></div></dl></div>'
            '<figure><img src="media/hero-ai.svg" alt="AI 生成图：灯台上的打样纸，排着几张空白的宣传页和幻灯片缩略图，四周有色靶和裁切标记" width="1200" height="675"><figcaption class="cap">AI 生成 · 页面配图</figcaption></figure></div></header>')
C = dict(repo=REPO, htitle="八行业商业材料模板 · 对话 33", desc="对话 33：机器人、汽车、游戏、教育、科技企业、电商、餐饮、个人求职 8 个行业 × 5 种材料共 40 套模板，含信息结构、版式规则、来源字段和交付前检查，可在线填写、检查并导出 PPTX。", style=STYLE, style_desc=STYLE_DESC,
 sec=sec, cover=cover, toolname=TOOLNAME,
 need=dict(experts=EXPERTS, rewrite=REWRITE, claims_note=CLAIMS_NOTE, claims=CLAIMS),
 tiers=TIERS, repo_intro=REPO_INTRO, repo_foot=REPO_FOOT, top3=TOP3, port=PORT, branches=BRANCHES, branch_alt=BRANCH_ALT, fp=FP, actions=ACTIONS,
 tool_intro=TOOL_INTRO, tool_html=(HERE / "_tool.html").read_text(encoding="utf-8"),
 tool_after='<figure class="wide desk"><img src="media/desk-ai.svg" alt="AI 生成图：桌上并排放着几个行业的单页样张和一块带勾选的检查表夹板" width="1152" height="864" loading="lazy"><figcaption class="cap">AI 生成 · 样张上的文字是灰条，不是真实内容</figcaption></figure>',
 x100=X100, risks=RISKS, models=MODELS, extra=EXTRA, rounds=ROUNDS, asks=ASKS,
 repo_svg=repo_svg, branch_svg=branch_svg, extra_scripts='<script src="lib/pptxgen.bundle.js"><\/script>',
 footer='本站文字与代码由 w3334 为对话 33 制作，MIT 许可；lib/pptxgen.bundle.js 为 PptxGenJS 3.12.0（MIT，含 JSZip）。模板内容为原创，示例值全部虚构。对话里无法核对的内容标「%s」。两张配图为 AI 生成。' % SRC,
 readme_extra="核心代码：lib/core.js（40 套结构、检查规则、导出）；PPTX 导出用 lib/pptxgen.bundle.js（PptxGenJS 3.12.0，MIT）。t3 生成的 PPTX / DOCX 在本地 trials/out/，不进仓库，用 node t3_gen.js 重新生成。",
 license="MIT License\n\nCopyright (c) 2026 wulinjun007\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n")
def load(p):
    f = HERE / p
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None
t1, t3, t5, t5l = load("trials/t1_result.json"), load("trials/t3_result.json"), load("trials/t5_result.json"), load("trials/t5_live_result.json")
V = []
if t1: V.append(("t1 核心单元测试（node）", "%d/%d 通过" % (t1["passed"], t1["total"]), "trials/t1_result.json"))
if t3:
    V.append(("t3 PptxGenJS %s 生成 + python-pptx %s 读回" % (t3["versions"]["pptxgenjs"], t3["versions"]["python-pptx"]), "%d/%d 份 PPTX 页数、宽高比、来源脚注符合预期，无残留占位符" % (t3["pptx_ok"], t3["pptx_total"]), "trials/t3_result.json"))
    d = t3["docx"]; V.append(("t3 docx %s 生成 + python-docx %s 读回" % (t3["versions"]["docx"], t3["versions"]["python-docx"]), "标题 %d/%d，纸张 %d × %d mm，%s" % (d["headings"], d["expect"], d["pageMM"][0], d["pageMM"][1], "符合" if d["ok"] else "不符合"), "trials/t3_result.json"))
if t5: V.append(("t5 页面与工具（本地，Chromium）", "%d/%d 通过" % (t5["passed"], t5["total"]), "trials/t5_result.json"))
if t5l: V.append(("t5 页面与工具（线上地址）", "%d/%d 通过" % (t5l["passed"], t5l["total"]), "trials/t5_live_result.json"))
hc = HERE / "trials/head_check.txt"
if hc.exists(): V.append(("curl -sI 线上全部文件", hc.read_text(encoding="utf-8").strip().splitlines()[-1], "trials/head_check.txt"))
V += VERIFY_EXTRA
C["verify"] = V
C["build_md"] = "- 交互工具「%s」：装配（选行业和材料、按字段填写、来源字段、实时打样、检查结果、导出 Markdown / PPTX / JSON）、交付前检查表（12 项，4 项自动）、40 套总览。\n- 视觉风格：%s（%s）。\n- 图片：media/hero-ai.svg、media/desk-ai.svg 为 GenerateImage 生成（AI 生成，已标注）。\n- 发布：main 与 gh-pages 同步，Pages 只从 gh-pages 提供，有 .nojekyll，不用 Actions。" % (TOOLNAME, STYLE, STYLE_DESC)
rows = B.ranked(REPOS, LIC_FIX)
for k, alt in [("hero", "AI 生成图：打样纸上的空白版面和色靶"), ("desk", "AI 生成图：几个行业的单页样张和检查表")]:
    img_svg(HERE / ("media/%s-ai.jpg" % k), HERE / ("media/%s-ai.svg" % k), alt)
B.write_all(C, HERE, rows)
print("ok", len(rows), "repos; V", len(V))
