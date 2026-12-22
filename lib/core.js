/* 八行业材料模板：结构、检查、导出（chat-33，MIT） */
(function (root) {
  "use strict";
  // 字段：[key, 标签, 类型 t=短文本 l=长文本 c=带来源的数字/说法, 提示]
  var TYPES = {
    intro: { name: "产品介绍", canvas: "A4 竖版 210×297 mm", pages: "2–4 页", grid: "12 栏，外边距 18 mm，栏距 5 mm", font: "标题 26–32 pt / 正文 10.5–12 pt / 注释 8–9 pt", rules: ["第一页只放产品名、一句话定位和一张主图", "每页一个主题，参数集中放在规格页", "所有数字在同页底部注明来源和日期"],
      sections: [
        ["封面", [["name", "产品 / 服务名", "t", "例：某型号协作机械臂"], ["pos", "一句话定位", "t", "给谁、解决什么，≤ 30 字"]]],
        ["解决的问题", [["user", "目标用户", "t", "具体岗位或场景"], ["pain", "主要痛点", "l", "用户原话或调研结论"]]],
        ["核心能力", [["cap1", "能力 1", "t", ""], ["cap2", "能力 2", "t", ""], ["cap3", "能力 3", "t", ""]], "spec"],
        ["证明", [["proof", "认证 / 案例 / 第三方测试", "c", "写清是谁测的、什么条件"]]],
        ["下一步", [["cta", "行动号召", "t", "预约演示、索取样品"], ["contact", "公开联系渠道", "t", "官网或公司邮箱，不放个人手机"]]]
      ] },
    pitch: { name: "销售演示", canvas: "16:9 幻灯片 1920×1080", pages: "8–12 页", grid: "左右 96 px 安全边距，一页一个结论", font: "标题 36–44 pt / 正文 ≥ 20 pt", rules: ["每页标题写结论句，不写「概述」", "痛点和价值测算必须用客户自己的数字或注明是假设", "报价页写清有效期和包含范围"],
      sections: [
        ["开场", [["client", "客户 / 行业", "t", "不写真实客户名时用「某某行业客户」"], ["now", "客户现状", "l", ""]]],
        ["痛点量化", [["painNum", "痛点数字", "c", "例：每月返工 xx 次"]]],
        ["方案", [["sol", "方案一句话", "t", ""], ["demo", "演示脚本要点", "l", "现场演示的 3 个动作"]], "spec"],
        ["价值测算", [["roi", "测算结果", "c", "写公式和假设，标「建议值」或「估算」"]]],
        ["报价与下一步", [["price", "报价范围与有效期", "t", "例：xx 万元起，30 天内有效"], ["next", "下一步", "t", "试点、POC、签约时间"]]]
      ] },
    proposal: { name: "方案汇报", canvas: "16:9 幻灯片 1920×1080", pages: "10–15 页", grid: "金字塔结构：结论 → 理由 → 证据", font: "标题 32–40 pt / 正文 ≥ 18 pt", rules: ["第 2 页就给结论和决策请求", "现状诊断的数字必须有来源", "风险页至少 3 条并写对策"],
      sections: [
        ["背景与目标", [["goal", "目标", "t", "可量化，写截止时间"], ["scope", "范围", "l", "做什么、不做什么"]]],
        ["现状诊断", [["diag", "关键发现", "c", "数据来源和统计口径"]]],
        ["方案架构", [["arch", "方案结构", "l", "模块、流程或架构"]], "spec"],
        ["实施计划", [["plan", "里程碑", "l", "阶段 / 时间 / 负责人"], ["budget", "资源与预算", "c", "金额标「估算」或附报价依据"]]],
        ["风险与决策", [["risk", "主要风险与对策", "l", "至少 3 条"], ["ask", "需要的决策", "t", "请批准 / 请选择"]]]
      ] },
    "case": { name: "案例展示", canvas: "A4 竖版或 16:9", pages: "4–6 页", grid: "挑战 → 做法 → 结果 三段式", font: "标题 28–36 pt / 正文 ≥ 12 pt", rules: ["客户名、logo、评价必须有书面授权", "结果写前后对比和统计周期", "没有授权就匿名化行业和规模"],
      sections: [
        ["客户概况", [["who", "客户（已授权或匿名化）", "t", "例：华东某连锁品牌（匿名）"], ["auth", "授权情况", "t", "已获书面授权 / 匿名化"]]],
        ["挑战", [["chal", "挑战", "l", ""]]],
        ["做法", [["how", "做法", "l", "关键动作 3–5 条"]], "spec"],
        ["结果", [["result", "结果数字", "c", "前后对比 + 统计周期"]]],
        ["评价与经验", [["quote", "客户评价（授权）", "t", "没有授权就留空并删掉这一块"], ["lesson", "可复用经验", "l", ""]]]
      ] },
    one: { name: "一页式说明", canvas: "A4 竖版单页", pages: "1 页", grid: "上 1/3 标题与价值，中部 3 个要点，底部数字与联系", font: "标题 22–28 pt / 正文 10–11 pt", rules: ["只放 3 个要点", "关键数字 ≤ 3 个，每个带来源", "总字数控制在 400 字内（建议值）"],
      sections: [
        ["标题", [["title", "标题", "t", "≤ 16 字"], ["value", "一句话价值", "t", "≤ 30 字"]]],
        ["三个要点", [["p1", "要点 1", "t", ""], ["p2", "要点 2", "t", ""], ["p3", "要点 3", "t", ""]], "spec"],
        ["关键数字", [["kpi", "关键数字", "c", "≤ 3 个，带来源"]]],
        ["适用对象与下一步", [["for", "适用对象", "t", ""], ["go", "下一步", "t", ""]]]
      ] }
  };
  var TYPE_ORDER = ["intro", "pitch", "proposal", "case", "one"];
  var INDUSTRIES = {
    robot: { name: "机器人", spec: [["load", "负载", "c", "写单位 kg 和测试姿态"], ["acc", "重复定位精度", "c", "写测试条件，如 ISO 9283"], ["safe", "安全认证", "t", "证书名称与编号"]], tips: ["精度、负载、节拍都写测试条件", "协作场景写清是否需要安全围栏"] },
    car: { name: "汽车", spec: [["range", "续航里程", "c", "必须写工况：CLTC / WLTP / EPA"], ["acc100", "0–100 km/h 加速", "c", "写测试条件"], ["adas", "驾驶辅助功能", "t", "写功能名称和使用条件"]], tips: ["续航必须注明工况", "驾驶辅助不要写成「自动驾驶」（推断：监管口径趋严，交付前核对最新规定）"] },
    game: { name: "游戏", spec: [["platform", "平台", "t", "PC / 主机 / 移动"], ["isbn", "版号 / 上线状态", "t", "已获版号写 ISBN；未获写「测试中」"], ["metric", "运营数据", "c", "写口径：DAU / 次留 / 统计区间"]], tips: ["对外材料注明适龄提示", "运营数据写统计口径和区间"] },
    edu: { name: "教育", spec: [["hours", "课时与形式", "t", "线上 / 线下，总课时"], ["teacher", "师资", "t", "资质写证书类型，不夸大"], ["outcome", "学习成果", "c", "写样本量和统计方法，不作保证"]], tips: ["不得对升学、考试通过、提分作保证性承诺（《广告法》第二十四条）", "学员成果写样本量和时间"] },
    tech: { name: "科技企业", spec: [["custN", "客户数量 / 行业分布", "c", "写统计日期"], ["sla", "可用性 / SLA", "c", "合同承诺值与实际值分开写"], ["cert", "合规认证", "t", "如 ISO/IEC 27001，写证书编号"]], tips: ["客户 logo 需书面授权", "SLA 区分合同承诺和实际表现"] },
    ecom: { name: "电商", spec: [["gmv", "销售数据", "c", "写平台、口径和时间段"], ["conv", "转化 / 复购", "c", "写口径"], ["priceRef", "价格对比依据", "t", "划线价的来源"]], tips: ["避免「最」「第一」「国家级」等用语（《广告法》第九条）", "划线价要有真实成交依据"] },
    food: { name: "餐饮", spec: [["dish", "招牌菜品", "t", "菜品图与实物一致"], ["avg", "人均消费", "c", "写统计时间"], ["license", "食品经营许可", "t", "许可证编号"]], tips: ["菜品图与实物一致", "不得宣称治疗或保健功效"] },
    job: { name: "个人求职", spec: [["role", "项目与角色", "t", "你本人负责的部分"], ["impact", "成果数字", "c", "写口径和你的贡献比例"], ["link", "作品链接", "t", "公开可访问的作品集"]], tips: ["公开版本隐去手机号、身份证号、住址", "不泄露前雇主的保密信息"] }
  };
  var IND_ORDER = ["robot", "car", "game", "edu", "tech", "ecom", "food", "job"];
  function build(ind, type) {
    var T = TYPES[type], I = INDUSTRIES[ind]; if (!T || !I) return null;
    var secs = T.sections.map(function (s, si) {
      var f = s[1].map(function (x) { return { key: x[0], label: x[1], kind: x[2], hint: x[3] }; });
      if (s[2] === "spec") I.spec.forEach(function (x) { f.push({ key: x[0], label: x[1], kind: x[2], hint: x[3], ind: true }); });
      return { title: s[0], fields: f };
    });
    return { id: ind + "-" + type, ind: ind, type: type, title: I.name + " · " + T.name, layout: { canvas: T.canvas, pages: T.pages, grid: T.grid, font: T.font, rules: T.rules }, tips: I.tips, sections: secs };
  }
  function all() { var o = []; IND_ORDER.forEach(function (i) { TYPE_ORDER.forEach(function (t) { o.push(build(i, t)); }); }); return o; }
  function fields(tpl) { var o = []; tpl.sections.forEach(function (s) { s.fields.forEach(function (f) { o.push(f); }); }); return o; }
  // ---- 检查 ----
  var RE_EXT = /(最[高低好佳优大强快新先]|第一(?!步|页|阶段|季度|期|周|天|次)|首个|唯一|国家级|世界级|顶级|极致|史上|绝对|100%(?!\s*(样本|抽样)))/;
  var RE_EDU = /(保过|包过|保证(通过|录取|提分|上岸|就业)|提分\s*\d+|不过(全额)?退费|签约(保障|保过)|稳上|必过)/;
  var RE_PHONE = /(^|\D)1[3-9]\d{9}(?!\d)/, RE_ID = /(^|\d)\d{17}[\dXx](?!\d)/, RE_NUM = /\d/, RE_YEAR = /(19|20)\d{2}/;
  var RE_PH = /\[[^\]]{1,20}\]|【[^】]{1,20}】|\{\{[^}]{1,20}\}\}|XXX|xx(?![a-z])/i;
  function check(tpl, v) {
    var out = [], add = function (lv, key, msg) { out.push({ level: lv, key: key, msg: msg }); };
    v = v || {}; var text = [];
    fields(tpl).forEach(function (f) {
      var val = String(v[f.key] || "").trim(), src = String(v[f.key + "__src"] || "").trim();
      if (!val) { if (!(tpl.type === "case" && f.key === "quote")) add("error", f.key, "「" + f.label + "」还没填"); return; }
      text.push(val);
      if (RE_PH.test(val)) add("error", f.key, "「" + f.label + "」里还有占位符：" + val.match(RE_PH)[0]);
      if (f.kind === "c") {
        if (!src) add("error", f.key, "「" + f.label + "」没有来源");
        else if (!RE_YEAR.test(src)) add("warn", f.key, "「" + f.label + "」的来源没写日期或版本");
        if (src && RE_PH.test(src)) add("error", f.key, "「" + f.label + "」的来源里还有占位符");
      }
      if (RE_EXT.test(val)) add("warn", f.key, "「" + f.label + "」用了「" + val.match(RE_EXT)[0] + "」，用于广告时属《广告法》第九条禁止的用语");
      if (tpl.ind === "edu" && RE_EDU.test(val)) add("error", f.key, "「" + f.label + "」有保证性承诺「" + val.match(RE_EDU)[0] + "」（《广告法》第二十四条）");
      if (tpl.ind === "car" && f.key === "range" && !/(CLTC|WLTP|EPA|NEDC)/i.test(val + " " + src)) add("error", f.key, "续航没写工况（CLTC / WLTP / EPA）");
      if (tpl.ind === "car" && /(自动驾驶|无人驾驶)/.test(val)) add("warn", f.key, "「" + f.label + "」写了「自动驾驶 / 无人驾驶」，建议写具体的驾驶辅助功能名");
      if (tpl.ind === "robot" && (f.key === "acc" || f.key === "load") && !/(条件|ISO|姿态|速度|温度|测试)/.test(val + " " + src)) add("warn", f.key, "「" + f.label + "」没写测试条件");
      if (RE_PHONE.test(val) || RE_ID.test(val)) add(tpl.ind === "job" ? "warn" : "error", f.key, "「" + f.label + "」里有手机号或身份证号，公开材料请打码或删掉");
    });
    if (tpl.type === "case") { var a = String(v.auth || ""); if (v.quote && !/授权/.test(a)) add("error", "quote", "有客户评价，但授权情况没写「已授权」"); if (/匿名/.test(a) && v.quote) add("warn", "quote", "匿名化的案例放了客户评价，注意评价里不要出现可识别信息"); }
    if (tpl.type === "one") { var n = text.join("").length; if (n > 400) add("warn", "", "一页式总字数 " + n + "，超过 400 字（建议值），印出来会挤"); }
    return out;
  }
  // ---- 交付前检查表 ----
  var CHECKLIST = ["所有占位符已替换", "每个数字都有来源和日期", "推断、估算、建议值都已标注", "客户名、logo、评价有书面授权", "图片有使用权（自有 / 授权 / 可商用图库）", "没有《广告法》禁止用语", "个人信息已打码", "字体已嵌入或转曲，换电脑打开不乱版", "导出 PDF 后逐页检查分页和溢出", "文件名含版本号和日期", "另一个人通读过一遍", "联系方式是公开渠道"];
  function autoChecks(tpl, issues) {
    var has = function (re) { return issues.some(function (i) { return i.level === "error" && re.test(i.msg); }); };
    return { 0: !has(/还没填|占位符/), 1: !has(/没有来源/) && !issues.some(function (i) { return /没写日期/.test(i.msg); }), 5: !issues.some(function (i) { return /广告法/.test(i.msg); }), 6: !issues.some(function (i) { return /手机号或身份证/.test(i.msg); }) };
  }
  // ---- 导出 ----
  function toMarkdown(tpl, v, blank) {
    v = v || {}; var L = ["# " + (v.name || v.title || v.client || v.goal || v.who || tpl.title), "", "> 模板：" + tpl.title + "｜版式：" + tpl.layout.canvas + "，" + tpl.layout.pages, ""];
    tpl.sections.forEach(function (s, i) {
      L.push("## " + (i + 1) + ". " + s.title, "");
      s.fields.forEach(function (f) { var val = String(v[f.key] || "").trim(); if (!val) { if (blank) L.push("- **" + f.label + "**：［" + f.label + "］" + (f.hint ? "　提示：" + f.hint : "") + (f.kind === "c" ? "　来源：［机构 / 文件 + 日期］" : "")); return; } L.push("- **" + f.label + "**：" + val + (f.kind === "c" && v[f.key + "__src"] ? "［来源：" + v[f.key + "__src"] + "］" : "")); });
      L.push("");
    });
    L.push("---", "", "数据来源均在对应条目后注明；未注明来源的数字不应对外使用。");
    return L.join("\n");
  }
  function slides(tpl, v) {
    v = v || {}; var S = [];
    tpl.sections.forEach(function (s) { var b = []; s.fields.forEach(function (f) { var val = String(v[f.key] || "").trim(); if (val) b.push({ label: f.label, text: val, src: f.kind === "c" ? String(v[f.key + "__src"] || "") : "" }); }); S.push({ title: s.title, body: b }); });
    return S;
  }
  function demo(tpl) {
    var v = {};
    fields(tpl).forEach(function (f) {
      v[f.key] = f.kind === "c" ? "示例数字 30%（虚构）" : f.kind === "l" ? "示例：" + f.label + "的说明文字（虚构，请替换）" : "示例" + f.label + "（虚构）";
      if (f.kind === "c") v[f.key + "__src"] = "示例来源：内部测试报告 2026-12（虚构）";
    });
    if (tpl.ind === "car") v.range = "示例 520 km（CLTC，虚构）";
    if (tpl.ind === "robot") { v.load = "示例 5 kg（测试条件：额定姿态，虚构）"; v.acc = "示例 ±0.03 mm（按 ISO 9283 测试，虚构）"; }
    if (tpl.type === "case") { v.auth = "已获书面授权（虚构示例）"; }
    if (tpl.type === "one") { Object.keys(v).forEach(function (k) { if (!/__src$/.test(k)) v[k] = String(v[k]).replace("的说明文字（虚构，请替换）", "（虚构）"); }); }
    return v;
  }
  var API = { TYPES: TYPES, TYPE_ORDER: TYPE_ORDER, INDUSTRIES: INDUSTRIES, IND_ORDER: IND_ORDER, build: build, all: all, fields: fields, check: check, CHECKLIST: CHECKLIST, autoChecks: autoChecks, toMarkdown: toMarkdown, slides: slides, demo: demo };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.MT = API;
})(this);
