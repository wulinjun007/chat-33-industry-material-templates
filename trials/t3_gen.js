// t3：用 PptxGenJS 和 docx 按模板结构生成真实文件。node t3_gen.js
const M = require("../lib/core.js"), PptxGenJS = require("pptxgenjs"), docx = require("docx"), fs = require("fs");
fs.mkdirSync(__dirname + "/out", { recursive: true });
const made = [];
(async () => {
  for (const ind of M.IND_ORDER) {
    const t = M.build(ind, "pitch"), v = M.demo(t), P = new PptxGenJS(); P.layout = "LAYOUT_16x9";
    for (const s of M.slides(t, v)) {
      const sl = P.addSlide(); sl.addText(s.title, { x: 0.5, y: 0.35, w: 9, h: 0.7, fontSize: 26, bold: true });
      let y = 1.2; for (const b of s.body) { sl.addText(b.label + "：" + b.text, { x: 0.5, y, w: 9, h: 0.6, fontSize: 16 }); y += 0.65; }
      const src = s.body.filter(b => b.src).map(b => b.label + "：" + b.src); if (src.length) sl.addText("来源　" + src.join("；"), { x: 0.5, y: 5.0, w: 9, h: 0.35, fontSize: 9 });
    }
    const f = __dirname + "/out/pitch-" + ind + ".pptx"; await P.writeFile({ fileName: f }); made.push({ file: "out/pitch-" + ind + ".pptx", expectSlides: t.sections.length, expectSources: M.slides(t, v).reduce((n, s) => n + s.body.filter(b => b.src).length, 0) });
  }
  const t = M.build("robot", "one"), v = M.demo(t);
  const ch = [new docx.Paragraph({ text: v.title, heading: docx.HeadingLevel.TITLE })];
  for (const s of M.slides(t, v)) { ch.push(new docx.Paragraph({ text: s.title, heading: docx.HeadingLevel.HEADING_1 })); for (const b of s.body) ch.push(new docx.Paragraph({ children: [new docx.TextRun({ text: b.label + "：", bold: true }), new docx.TextRun(b.text + (b.src ? "［来源：" + b.src + "］" : ""))] })); }
  const doc = new docx.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 } } }, children: ch }] });
  fs.writeFileSync(__dirname + "/out/one-robot.docx", await docx.Packer.toBuffer(doc)); made.push({ file: "out/one-robot.docx", expectHeadings: t.sections.length });
  fs.writeFileSync(__dirname + "/t3_made.json", JSON.stringify({ pptxgenjs: JSON.parse(fs.readFileSync(__dirname + "/node_modules/pptxgenjs/package.json", "utf8")).version, docx: JSON.parse(fs.readFileSync(__dirname + "/node_modules/docx/package.json", "utf8")).version, made }, null, 1));
  console.log("made", made.length);
})();
