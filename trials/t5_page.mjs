// t5：页面与「材料装配台」检查。node t5_page.mjs <baseUrl> <out.json> [shotDir]
import { chromium } from "playwright-core"; import fs from "node:fs";
const base = process.argv[2] || "http://127.0.0.1:47133/"; const outF = process.argv[3] || "t5_result.json"; const shots = process.argv[4];
const CHROME = process.env.CHROME || "/opt/google/chrome/chrome";
const browser = await chromium.launch({ executablePath: fs.existsSync(CHROME) ? CHROME : process.env.HOME + "/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome" });
const checks = []; const ok = (name, cond, detail) => checks.push({ name, ok: !!cond, detail: detail === undefined ? "" : String(detail) });
const host = new URL(base).host;
async function open(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, locale: "zh-CN", timezoneId: "Asia/Shanghai" }); const p = await ctx.newPage();
  const errs = [], ext = [], bad = [];
  p.on("pageerror", e => errs.push(e.message)); p.on("request", q => { const u = new URL(q.url()); if (!["data:", "blob:"].includes(u.protocol) && u.host !== host) ext.push(q.url()); });
  p.on("response", r => { if (r.status() >= 400 && !r.url().endsWith("favicon.ico")) bad.push(r.status() + " " + r.url()); });
  await p.goto(base, { waitUntil: "networkidle" }); await p.waitForSelector("#m-form fieldset");
  return { ctx, p, errs, ext, bad };
}
async function down(p, sel) { const [d] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), p.click(sel)]); const buf = fs.readFileSync(await d.path()); return { name: d.suggestedFilename(), buf, text: buf.toString("utf8") }; }
const issues = async p => await p.textContent("#m-issues");
const A = await open(1280, 900); const p = A.p;
try {
ok("行业 8 个、材料 5 种", (await p.$$("#m-ind option")).length === 8 && (await p.$$("#m-type option")).length === 5);
const n0 = (await p.$$("#m-prev .sheet")).length; ok("打开即有打样预览", n0 >= 1, n0 + " 页");
ok("空表单时检查结果列出「还没填」", (await issues(p)).includes("还是空的"));
const fields0 = (await p.$$("#m-form input, #m-form textarea")).length;
await p.click("#b-demo"); const i1 = await issues(p);
ok("填入虚构示例后检查通过", /检查通过|可以交付/.test(i1) && !i1.includes("还没填"), i1.slice(0, 60));
ok("示例值都带「虚构」", (await p.$$eval("#m-form input, #m-form textarea", es => es.filter(e => e.value.includes("虚构")).length)) >= 1);
const firstKey = await p.$eval("#m-form fieldset input:not(.src)", e => e.id);
const old = await p.inputValue("#" + firstKey); await p.fill("#" + firstKey, "这是 [产品名] 占位符");
ok("残留占位符被列出，字段标红", (await issues(p)).includes("占位符") && (await p.getAttribute("#" + firstKey, "aria-invalid")) === "true");
await p.fill("#" + firstKey, old + "，全国第一"); const i2 = await issues(p); ok("「第一」这类绝对化用语给出提醒", i2.includes("广告法"), i2.slice(0, 80));
await p.fill("#" + firstKey, old);
await p.selectOption("#m-ind", "edu"); await p.selectOption("#m-type", "intro"); await p.click("#b-demo");
const ef = await p.$$eval("#m-form fieldset input:not(.src), #m-form fieldset textarea", es => es.map(e => e.id));
await p.fill("#" + ef[0], (await p.inputValue("#" + ef[0])) + " 保证通过考试"); ok("教育行业写「保证通过」被拦", (await issues(p)).includes("保证性承诺"), (await issues(p)).slice(0, 80));
await p.selectOption("#m-ind", "car"); await p.click("#b-demo");
const hasRange = await p.$("#v-range"); if (hasRange) { await p.fill("#v-range", "续航 600 公里"); if (await p.$("#v-range-src")) await p.fill("#v-range-src", "厂商参数 2026"); }
ok("汽车续航没写工况被拦（若这一套有续航字段）", !hasRange || (await issues(p)).includes("工况"), hasRange ? (await issues(p)).slice(0, 80) : "无续航字段");
await p.selectOption("#m-ind", "robot"); await p.selectOption("#m-type", "pitch"); await p.click("#b-demo");
ok("销售演示有 5 页打样", (await p.$$("#m-prev .sheet")).length === 5, (await p.$$("#m-prev .sheet")).length);
const md = await down(p, "#b-md"); ok("下载 Markdown：含标题和来源说明", /^material-robot-pitch-\d{8}\.md$/.test(md.name) && md.text.startsWith("# ") && md.text.includes("来源"), md.name);
const js = await down(p, "#b-json"); const jo = JSON.parse(js.text); ok("下载 JSON：模板 id 和填写值", jo.template === "robot-pitch" && Object.keys(jo.values).length > 0, js.name);
const px = await down(p, "#b-pptx"); ok("下载 PPTX：是 zip 格式（PK 开头）", px.name.endsWith(".pptx") && px.buf[0] === 0x50 && px.buf[1] === 0x4b, px.name + " " + px.buf.length + "B");
ok("PPTX 生成后给出页数提示", (await p.textContent("#m-dl")).includes("已生成 PPTX"), await p.textContent("#m-dl"));
await p.selectOption("#m-type", "one"); ok("一页式说明的打样是竖版", (await p.getAttribute("#m-prev", "class")).includes("a4"));
await p.selectOption("#m-type", "pitch");
await p.click("#tab-b"); const cks = await p.$$("#c-list li"); const auto = await p.$$("#c-list .tag");
ok("检查表 12 项，其中 4 项自动", cks.length === 12 && auto.length === 4, cks.length + "/" + auto.length);
const manSel = "#c-list input:not(:disabled)"; const manId = await p.getAttribute(manSel, "id"); const before = await p.textContent("#c-sum"); await p.check(manSel); ok("手动勾选后完成数增加，且勾选保留", (await p.textContent("#c-sum")) !== before && await p.isChecked("#" + manId), await p.textContent("#c-sum"));
ok("检查表标题显示当前这一套", (await p.textContent("#c-title")).includes("机器人"));
await p.click("#tab-c"); const cells = (await p.$$("#g-table button.cell")).length; ok("40 套总览：40 个格子", cells === 40, cells);
await p.click('#g-table button[aria-label^="餐饮 · 案例展示"]'); ok("点格子跳回装配并选中这一套", await p.isVisible("#pane-a") && (await p.inputValue("#m-ind")) === "food" && (await p.inputValue("#m-type")) === "case");
await p.click("#tab-c"); const all = await down(p, "#b-allmd"); ok("下载 40 套空白结构：40 个一级标题", (all.text.match(/^# /gm) || []).length === 40, (all.text.match(/^# /gm) || []).length);
await p.click("#tab-a");
await p.reload({ waitUntil: "networkidle" }); ok("刷新后所选行业和材料还在（只存本机）", (await p.inputValue("#m-ind")) === "food" && (await p.inputValue("#m-type")) === "case");
p.once("dialog", d => d.accept()); await p.click("#b-clear"); ok("清空这一套后回到「还没填」", (await issues(p)).includes("还是空的"));
await p.focus("#tab-a"); await p.keyboard.press("ArrowRight"); ok("方向键能切换标签页", await p.isVisible("#pane-b") && (await p.evaluate(() => document.activeElement.id)) === "tab-b");
await p.click("#tab-a");
} catch (e) { ok("交互流程未中断", false, e.message.split("\n")[0]); }
const secs = await p.$$eval("main > section", s => s.map(x => x.id)); ok("验证只在最后一节 #verify", secs[secs.length - 1] === "verify" && secs.filter(x => x === "verify").length === 1 && secs.length === 10, secs.join(","));
const body = await p.textContent("body"); ok("页面标注「AI 生成」和「来源：用户 Grok 对话，未独立核验」", (body.match(/AI 生成/g) || []).length >= 2 && body.includes("来源：用户 Grok 对话，未独立核验"));
if (shots) { fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: shots + "/01-top.png" }); await p.locator("#tool").screenshot({ path: shots + "/02-tool.png" }); await p.locator("#s03").screenshot({ path: shots + "/03-repos.png" }); }
await p.evaluate(() => { document.querySelectorAll("img").forEach(i => i.loading = "eager"); window.scrollTo(0, document.body.scrollHeight); }); await p.waitForTimeout(1500);
const badImg = await p.$$eval("img", els => els.filter(e => !e.complete || e.naturalWidth === 0).map(e => e.getAttribute("src")));
ok("全部图片加载成功", badImg.length === 0, (await p.$$("img")).length + " 张" + (badImg.length ? "，失败：" + badImg.join(",") : ""));
await p.addScriptTag({ path: new URL("./node_modules/axe-core/axe.min.js", import.meta.url).pathname });
const ax = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } }); return { v: r.violations.map(v => v.id + "(" + v.nodes.length + ")"), d: r.violations.flatMap(v => v.nodes.slice(0, 3).map(n => n.target.join(" ") + " " + (n.any[0]?.message || "").slice(0, 90))), passes: r.passes.length }; });
ok("axe（WCAG 2.1 AA）0 项违规", ax.v.length === 0, ax.v.length ? ax.v.join(",") + " :: " + ax.d.join(" || ") : "通过 " + ax.passes + " 条规则");
ok("没有 JS 报错", A.errs.length === 0, A.errs.join(" | "));
ok("不请求外部资源", A.ext.length === 0, A.ext.slice(0, 3).join(" "));
ok("没有 4xx/5xx", A.bad.length === 0, A.bad.slice(0, 3).join(" "));
const M = await open(390, 844); const ov = await M.p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
ok("手机宽 390px 无横向溢出", ov <= 0, ov + "px");
if (shots) { await M.p.screenshot({ path: shots + "/04-mobile.png" }); await M.p.locator("#tool").screenshot({ path: shots + "/05-mobile-tool.png" }); }
await browser.close();
const passed = checks.filter(c => c.ok).length;
fs.writeFileSync(outF, JSON.stringify({ base, at: new Date().toISOString(), passed, total: checks.length, checks }, null, 1));
console.log(passed + "/" + checks.length); checks.filter(c => !c.ok).forEach(c => console.log("FAIL", c.name, c.detail));
