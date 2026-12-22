(function () {
  "use strict";
  var M = window.MT, $ = function (s) { return document.querySelector(s); }, KEY = "mt33";
  var st = { ind: "robot", type: "intro", vals: {}, checks: {} };
  try { var s0 = JSON.parse(localStorage.getItem(KEY) || "null"); if (s0 && s0.vals) st = s0; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function dl(name, data, type) { var b = data instanceof Blob ? data : new Blob([data], { type: type || "text/plain;charset=utf-8" }); var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  var tabs = ["a", "b", "c"];
  function show(k) { tabs.forEach(function (t) { var on = t === k; $("#tab-" + t).setAttribute("aria-selected", on); $("#tab-" + t).tabIndex = on ? 0 : -1; $("#pane-" + t).hidden = !on; }); if (k === "b") renderChecklist(); }
  tabs.forEach(function (t, i) { var b = $("#tab-" + t); b.addEventListener("click", function () { show(t); }); b.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { var n = tabs[(i + d + 3) % 3]; show(n); $("#tab-" + n).focus(); } }); });
  M.IND_ORDER.forEach(function (k) { var o = el("option", null, M.INDUSTRIES[k].name); o.value = k; $("#m-ind").appendChild(o); });
  M.TYPE_ORDER.forEach(function (k) { var o = el("option", null, M.TYPES[k].name); o.value = k; $("#m-type").appendChild(o); });
  function tpl() { return M.build(st.ind, st.type); }
  function vals() { var id = st.ind + "-" + st.type; return st.vals[id] || (st.vals[id] = {}); }
  function renderForm() {
    var t = tpl(), v = vals(), f = $("#m-form"); f.innerHTML = "";
    var sp = $("#m-spec"); sp.innerHTML = "";
    [["画布", t.layout.canvas], ["篇幅", t.layout.pages], ["栅格", t.layout.grid], ["字号", t.layout.font]].forEach(function (x) { var d = el("span"); d.appendChild(el("b", null, x[0])); d.appendChild(document.createTextNode(x[1])); sp.appendChild(d); });
    sp.appendChild(el("span", "small", "版式数值均为建议值"));
    t.sections.forEach(function (s, si) {
      var fs = el("fieldset"); fs.appendChild(el("legend", null, (si + 1) + " · " + s.title));
      s.fields.forEach(function (fd) {
        var id = "v-" + fd.key, w = el("div", "fld" + (fd.ind ? " ind" : ""));
        var lb = el("label", null, fd.label); lb.htmlFor = id; if (fd.ind) lb.appendChild(el("i", null, " " + M.INDUSTRIES[t.ind].name)); w.appendChild(lb);
        var inp = fd.kind === "l" ? el("textarea") : el("input"); inp.id = id; if (fd.kind === "l") inp.rows = 2; inp.maxLength = 300; inp.placeholder = fd.hint || ""; inp.value = v[fd.key] || "";
        inp.addEventListener("input", function () { v[fd.key] = inp.value; save(); refresh(); }); w.appendChild(inp);
        if (fd.kind === "c") { var sid = id + "-src", sl = el("label", "srcl", "来源（机构 / 文件 + 日期）"); sl.htmlFor = sid; var si2 = el("input", "src"); si2.id = sid; si2.maxLength = 160; si2.placeholder = "例：第三方检测报告 2026-10"; si2.value = v[fd.key + "__src"] || ""; si2.addEventListener("input", function () { v[fd.key + "__src"] = si2.value; save(); refresh(); }); w.appendChild(sl); w.appendChild(si2); }
        fs.appendChild(w);
      });
      f.appendChild(fs);
    });
    refresh();
  }
  function renderPreview(t, v) {
    var p = $("#m-prev"); p.innerHTML = ""; var sl = M.slides(t, v), wide = /16:9/.test(t.layout.canvas) && t.type !== "case";
    p.className = "proof " + (wide ? "wide" : "a4");
    sl.forEach(function (s, i) {
      var pg = el("div", "sheet"); pg.appendChild(el("span", "folio", (wide ? "P" : "§") + (i + 1)));
      pg.appendChild(el("h4", null, s.title));
      if (!s.body.length) pg.appendChild(el("p", "ph", "（待填）"));
      s.body.forEach(function (b) { var q = el("p"); q.appendChild(el("b", null, b.label + "：")); q.appendChild(document.createTextNode(b.text)); if (b.src) q.appendChild(el("sup", "srcn", "［" + b.src + "］")); pg.appendChild(q); });
      p.appendChild(pg);
    });
  }
  function refresh() {
    var t = tpl(), v = vals(), iss = M.check(t, v), ul = $("#m-issues"); ul.innerHTML = "";
    renderPreview(t, v);
    document.querySelectorAll("#m-form [aria-invalid]").forEach(function (e) { e.removeAttribute("aria-invalid"); });
    var errs = iss.filter(function (i) { return i.level === "error"; }).length, warns = iss.length - errs, fields0 = M.fields(t);
    var blanks = iss.filter(function (i) { return /还没填/.test(i.msg); }).length, allBlank = !fields0.some(function (f) { return String(v[f.key] || "").trim(); });
    if (allBlank && blanks) { ul.appendChild(el("li", "note", "这一套还是空的，共 " + blanks + " 项要填。可以先点「填入虚构示例」看看成品长什么样。")); return; }
    var head = el("li", errs ? "warn" : "ok", errs ? "还有 " + errs + " 个问题要改" + (warns ? "，" + warns + " 条提醒" : "") : (warns ? "可以交付，另有 " + warns + " 条提醒" : "检查通过，可以交付")); ul.appendChild(head);
    var shown = 0; iss.forEach(function (i) { if (shown >= 8) return; shown++; ul.appendChild(el("li", i.level === "error" ? "warn" : "note", i.msg)); if (i.key && i.level === "error" && !/还没填/.test(i.msg)) { var e = $("#v-" + i.key); if (e) e.setAttribute("aria-invalid", "true"); } });
    if (iss.length > 8) ul.appendChild(el("li", "note", "……另有 " + (iss.length - 8) + " 条，先改上面的"));
    $("#b-md").disabled = false;
  }
  $("#m-ind").addEventListener("change", function () { st.ind = this.value; save(); renderForm(); });
  $("#m-type").addEventListener("change", function () { st.type = this.value; save(); renderForm(); });
  $("#b-demo").addEventListener("click", function () { st.vals[st.ind + "-" + st.type] = M.demo(tpl()); save(); renderForm(); $("#m-dl").textContent = "已填入虚构示例。所有示例值都带「虚构」字样，交付前要全部换成真实内容。"; });
  $("#b-clear").addEventListener("click", function () { if (!window.confirm("清空「" + tpl().title + "」已填的内容？")) return; st.vals[st.ind + "-" + st.type] = {}; save(); renderForm(); });
  function fname(ext) { var d = new Date(); return "material-" + st.ind + "-" + st.type + "-" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + "." + ext; }
  $("#b-md").addEventListener("click", function () { dl(fname("md"), M.toMarkdown(tpl(), vals()), "text/markdown;charset=utf-8"); });
  $("#b-json").addEventListener("click", function () { var t = tpl(); dl(fname("json"), JSON.stringify({ template: t.id, title: t.title, layout: t.layout, values: vals(), issues: M.check(t, vals()) }, null, 2), "application/json"); });
  $("#b-pptx").addEventListener("click", function () {
    if (typeof window.PptxGenJS !== "function") { $("#m-dl").textContent = "PPTX 组件没加载成功，请改用 Markdown。"; return; }
    var t = tpl(), v = vals(), wide = /16:9/.test(t.layout.canvas) && t.type !== "case", P = new window.PptxGenJS();
    if (wide) P.layout = "LAYOUT_16x9"; else { P.defineLayout({ name: "A4P", width: 8.27, height: 11.69 }); P.layout = "A4P"; }
    var W = wide ? 10 : 8.27, H = wide ? 5.625 : 11.69;
    M.slides(t, v).forEach(function (s, i) {
      var sl = P.addSlide(); sl.background = { color: "FFFFFF" };
      sl.addText(s.title, { x: 0.5, y: 0.35, w: W - 1, h: 0.7, fontSize: wide ? 26 : 22, bold: true, color: "231815", fontFace: "Microsoft YaHei" });
      var y = 1.2; s.body.forEach(function (b) { sl.addText([{ text: b.label + "：", options: { bold: true } }, { text: b.text }], { x: 0.5, y: y, w: W - 1, h: 0.6, fontSize: wide ? 16 : 12, color: "231815", fontFace: "Microsoft YaHei", valign: "top" }); y += 0.65; });
      var srcs = s.body.filter(function (b) { return b.src; }).map(function (b) { return b.label + "：" + b.src; });
      if (srcs.length) sl.addText("来源　" + srcs.join("；"), { x: 0.5, y: H - 0.6, w: W - 1, h: 0.35, fontSize: 9, color: "5A5A5A", fontFace: "Microsoft YaHei" });
      sl.addText(String(i + 1), { x: W - 0.8, y: H - 0.6, w: 0.4, h: 0.35, fontSize: 9, color: "5A5A5A", align: "right" });
    });
    var late = false, tmo = setTimeout(function () { late = true; $("#m-dl").textContent = "生成 PPTX 超过 15 秒，已停止等待。已填内容没有丢，可以先下载 Markdown，稍后再试。"; }, 15000);
    P.write({ outputType: "blob" }).then(function (b) { clearTimeout(tmo); if (late) return; dl(fname("pptx"), b); $("#m-dl").textContent = "已生成 PPTX（" + M.slides(t, v).length + " 页），只含文字结构，视觉请在 PowerPoint / Keynote 里套品牌模板。"; }, function (e) { clearTimeout(tmo); $("#m-dl").textContent = "生成 PPTX 失败：" + e.message; });
  });
  function renderChecklist() {
    var t = tpl(), id = t.id, iss = M.check(t, vals()), auto = M.autoChecks(t, iss), ck = st.checks[id] || (st.checks[id] = {}), ul = $("#c-list"); ul.innerHTML = "";
    $("#c-title").textContent = "当前这一套：" + t.title;
    var done = 0;
    M.CHECKLIST.forEach(function (txt, i) {
      var li = el("li"), cb = el("input"); cb.type = "checkbox"; cb.id = "ck-" + i; var isAuto = i in auto;
      cb.checked = isAuto ? auto[i] : !!ck[i]; if (isAuto) cb.disabled = true; if (cb.checked) done++;
      cb.addEventListener("change", function () { ck[i] = cb.checked; save(); renderChecklist(); });
      var lb = el("label", null, txt); lb.htmlFor = cb.id; li.appendChild(cb); li.appendChild(lb); if (isAuto) li.appendChild(el("span", "tag", "自动"));
      ul.appendChild(li);
    });
    $("#c-sum").textContent = "已完成 " + done + " / " + M.CHECKLIST.length + (done === M.CHECKLIST.length ? "，可以交付" : "");
    var tp = $("#c-tips"); tp.innerHTML = ""; t.tips.forEach(function (x) { tp.appendChild(el("li", null, x)); });
  }
  (function grid() {
    var hr = $("#g-table thead tr"); M.TYPE_ORDER.forEach(function (k) { hr.appendChild(el("th", null, M.TYPES[k].name)); });
    var tb = $("#g-table tbody");
    M.IND_ORDER.forEach(function (i) { var tr = el("tr"); tr.appendChild(el("th", null, M.INDUSTRIES[i].name)); M.TYPE_ORDER.forEach(function (k) { var td = el("td"), b = el("button", "cell", String(M.fields(M.build(i, k)).length) + " 项"); b.type = "button"; b.setAttribute("aria-label", M.INDUSTRIES[i].name + " · " + M.TYPES[k].name + "，去装配"); b.addEventListener("click", function () { st.ind = i; st.type = k; save(); $("#m-ind").value = i; $("#m-type").value = k; renderForm(); show("a"); $("#m-ind").focus(); }); td.appendChild(b); tr.appendChild(td); }); tb.appendChild(tr); });
  })();
  $("#b-allmd").addEventListener("click", function () { dl("material-templates-40.md", M.all().map(function (t) { return M.toMarkdown(t, {}, true).replace(/^# .*/, "# " + t.title) + "\n\n版式规则：" + t.layout.rules.join("；") + "\n"; }).join("\n\n"), "text/markdown;charset=utf-8"); });
  $("#m-ind").value = st.ind; $("#m-type").value = st.type; renderForm();
})();
