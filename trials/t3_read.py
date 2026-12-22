# t3：用 python-pptx / python-docx 读回生成的文件，核对页数、来源和占位符。
import json, re, pathlib, importlib.metadata as md
from pptx import Presentation
from docx import Document
H = pathlib.Path(__file__).parent
m = json.loads((H / "t3_made.json").read_text(encoding="utf-8"))
res = {"versions": {"pptxgenjs": m["pptxgenjs"], "docx": m["docx"], "python-pptx": md.version("python-pptx"), "python-docx": md.version("python-docx")}, "pptx": [], "docx": None}
for it in m["made"]:
    p = H / it["file"]
    if p.suffix == ".pptx":
        pr = Presentation(str(p)); txt = "\n".join(sh.text_frame.text for s in pr.slides for sh in s.shapes if sh.has_text_frame)
        w, h = pr.slide_width, pr.slide_height
        res["pptx"].append({"file": it["file"], "slides": len(pr.slides), "expect": it["expectSlides"], "sources": txt.count("来源"), "expectSources": sum(1 for _ in re.finditer("来源　", txt)), "ratio": round(w / h, 3), "placeholders": len(re.findall(r"\[[^\]]{1,20}\]", txt)), "ok": len(pr.slides) == it["expectSlides"] and not re.search(r"\[[^\]]{1,20}\]", txt) and round(w / h, 2) == 1.78})
    else:
        d = Document(str(p)); heads = [x.text for x in d.paragraphs if x.style.name.startswith("Heading")]
        sec = d.sections[0]
        res["docx"] = {"file": it["file"], "headings": len(heads), "expect": it["expectHeadings"], "pageMM": [round(sec.page_width.mm), round(sec.page_height.mm)], "ok": len(heads) == it["expectHeadings"] and round(sec.page_width.mm) == 210 and round(sec.page_height.mm) == 297}
res["pptx_ok"] = sum(1 for x in res["pptx"] if x["ok"]); res["pptx_total"] = len(res["pptx"])
(H / "t3_result.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
print(res["versions"], "pptx", res["pptx_ok"], "/", res["pptx_total"], "docx", res["docx"])
