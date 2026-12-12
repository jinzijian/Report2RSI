"use strict";

const byId = (id) => document.getElementById(id);
const catalog = window.FLB_CATALOG;
const tasks = catalog.tasks;
const chineseUI = document.documentElement.lang.toLowerCase().startsWith("zh");
const localized = (english, chinese) => chineseUI ? chinese : english;
if (catalog.version) {
  for (const item of document.querySelectorAll("[data-edition]"))
    item.textContent = catalog.version;
}
for (const [selector, date] of [
  ["[data-snapshot]", catalog.snapshot],
  ["[data-next-update]", catalog.next_update],
]) {
  if (date)
    document.querySelectorAll(selector).forEach((time) => {
      time.dateTime = date;
      time.textContent = date;
    });
}
const areaNames = {
  training: localized("Distributed training", "分布式训练"),
  rl: localized("Reinforcement learning", "强化学习"),
  data: localized("Distillation and data", "蒸馏与训练数据"),
  context: localized("Long context", "长上下文推理"),
  serving: localized("Inference serving", "推理服务"),
};
const trackNames = {
  reproduction: localized("Independent reproduction", "独立复现"),
  open: localized("Open engineering", "开放研发"),
};
const referenceNames = {
  report: localized("Report-linked implementation", "报告指定实现"),
  author: localized("Method authors’ implementation", "方法作者实现"),
  component: localized("Official component", "原厂部件"),
  framework: localized("Framework reference", "框架对照"),
  baseline: localized("Starting point", "可用基线"),
};
const cases = window.FLB_CASES;
// Preserve old public links and starter paths, including links in existing issues.
const taskById = new Map();
for (const task of tasks) {
  taskById.set(task.id, task);
  taskById.set(task.legacy_id, task);
}
function resolveTask(value) {
  const key = value.toUpperCase().trim();
  const number = key.match(/^(?:RSI[- ]?)?([0-9]{1,3})$/);
  return taskById.get(number ? "RSI-" + number[1].padStart(3, "0") : key);
}
const repo = window.FLB_REPO || "https://github.com/jinzijian/Report2RSI";
const tabs = [...document.querySelectorAll(".case-tabs [data-example]")];
const track = byId("case-panel");
const slides = [...track.querySelectorAll(":scope > [data-slide]")];
const resultsPanel = byId("demo-results");
const outcomes = {
  "RSI-024": ["passed", "passed", "rejected"],
  "RSI-010": ["passed", "rejected", "limit"],
};
const statusName = {
  executable: localized("CPU starter", "CPU 可运行"),
  catalogued: localized("Proposed", "提案"),
  calibrated: localized("Calibrated", "已校准"),
  released: localized("Released", "已发布"),
};
const state = { example: "RSI-024", view: "checks", page: 1, track: "all" };
const pageSize = 8;
const detail = byId("detail");
let returnFocus = null;
let previousHash = "#catalog";
let openedHere = false;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function claimLink(task, className, text) {
  const link = element("a", className, text);
  link.href = task.claim_issue_url;
  link.setAttribute("aria-label", localized(`Claim ${task.id} on GitHub`, `在 GitHub 上认领 ${task.id}`));
  return link;
}

function renderOutput() {
  const demo = cases[state.example];
  const codeView = state.view === "code";
  const trace = state.view === "trace";
  for (const view of ["checks", "trace", "code"]) {
    byId("show-" + view).setAttribute(
      "aria-pressed",
      String(state.view === view),
    );
  }
  byId("console-title").textContent = codeView
    ? localized("Public starter", "公开起始代码")
    : localized("Verifier output", "裁判输出");
  byId("console-scope").textContent = codeView ? "solution.py" : "cpu-smoke";
  if (codeView) {
    const source = element(
      "pre",
      "source-code",
      window.FLB_STARTERS[state.example].trimEnd(),
    );
    source.tabIndex = 0;
    source.setAttribute("aria-label", state.example + localized(" public solution.py", " 公开起始代码 solution.py"));
    byId("console-data").replaceChildren(source);
    return;
  }
  const lines = trace ? demo.steps : demo.evidence;
  byId("console-data").replaceChildren(
    ...lines.map((entry, index) => {
      const type = trace ? "trace" : outcomes[state.example][index];
      const marker = { passed: "✓", rejected: "×", limit: "·", trace: "›" }[
        type
      ];
      const row = element("div", "result-line " + type);
      const symbol = element("span", "signal", marker);
      symbol.setAttribute("aria-hidden", "true");
      row.append(
        symbol,
        element("span", "", entry.label),
        element("strong", "", entry.value),
      );
      if (entry.note) row.append(element("span", "trace-note", entry.note));
      return row;
    }),
  );
}

function renderExample(id, view) {
  state.example = id;
  state.view = view;
  tabs.forEach((tab) => {
    const selected = tab.dataset.example === id;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  const index = slides.findIndex((slide) => slide.dataset.slide === id);
  for (const slide of slides) {
    const active = slide.dataset.slide === id;
    if (!active && slide.contains(document.activeElement)) byId("tab-" + id).focus({ preventScroll: true });
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
  }
  byId("example-prev").disabled = index === 0;
  byId("example-next").disabled = index === slides.length - 1;
  byId("example-position").textContent = (index + 1) + " / " + slides.length;
  resultsPanel.dataset.exampleActive = id;
  const demo = cases[id];
  byId("case-artifact").href = demo.artifact;
  byId("starter-command").textContent = demo.command;
  byId("starter-files").href = repo + "/tree/main/starters/" + taskById.get(id).legacy_id;
  byId("copy-command").textContent = localized("Copy", "复制");
  renderOutput();
}

function writeExampleHash(id) {
  const hash = "#example-" + id;
  if (location.hash !== hash) history.replaceState(null, "", hash);
}

// Measure the distance between actual cards so gaps and fractional widths count.
function slideOffset(slide) {
  const offset = slide.getBoundingClientRect().left - slides[0].getBoundingClientRect().left;
  return Math.min(offset, track.scrollWidth - track.clientWidth);
}

let targetSlide = null;
let scrollIdle = 0;
function showExample(id, view = "checks", { fromControl = false } = {}) {
  const slide = slides.find((item) => item.dataset.slide === id);
  if (!slide) return;
  renderExample(id, view);
  if (fromControl) writeExampleHash(id);
  clearTimeout(scrollIdle);
  const left = slideOffset(slide);
  const animate = fromControl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  targetSlide = animate && Math.abs(track.scrollLeft - left) > 2 ? slide : null;
  track.scrollTo({ left, behavior: animate ? "smooth" : "instant" });
}

function commitScroll() {
  clearTimeout(scrollIdle);
  if (!track.clientWidth || detail.open) return;
  // Ignore a delayed event from a previous move while an explicit target is
  // still approaching. A pointer, wheel, or keyboard gesture cancels that target.
  if (targetSlide && Math.abs(track.scrollLeft - slideOffset(targetSlide)) > 2) return;
  targetSlide = null;
  const nearest = slides.reduce((best, slide) =>
    Math.abs(slideOffset(slide) - track.scrollLeft) < Math.abs(slideOffset(best) - track.scrollLeft) ? slide : best);
  if (nearest.dataset.slide !== state.example) {
    renderExample(nearest.dataset.slide, "checks");
    writeExampleHash(nearest.dataset.slide);
  }
}
for (const event of ["pointerdown", "wheel", "keydown"])
  track.addEventListener(event, () => { targetSlide = null; }, { passive: true });
if ("onscrollend" in track) {
  track.addEventListener("scrollend", commitScroll);
} else {
  track.addEventListener("scroll", () => {
    clearTimeout(scrollIdle);
    scrollIdle = setTimeout(commitScroll, 150);
  }, { passive: true });
}

let trackWidth = track.clientWidth;
new ResizeObserver(() => {
  if (trackWidth === track.clientWidth) return;
  trackWidth = track.clientWidth;
  const selected = slides.find((slide) => slide.dataset.slide === state.example);
  targetSlide = null;
  track.scrollTo({ left: slideOffset(selected), behavior: "instant" });
}).observe(track);

function selectExample(tab) {
  const id = tab.dataset.example;
  showExample(id, id === state.example ? state.view : "checks", { fromControl: true });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectExample(tab));
  tab.addEventListener("keydown", (event) => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus({ preventScroll: true });
    selectExample(tabs[next]);
  });
});
for (const [button, delta] of [["example-prev", -1], ["example-next", 1]]) {
  byId(button).addEventListener("click", () => {
    const index = tabs.findIndex((tab) => tab.dataset.example === state.example);
    const next = tabs[index + delta];
    if (next) selectExample(next);
  });
}
for (const slide of slides) {
  slide.querySelector("[data-trace]").addEventListener("click", (event) => {
    event.preventDefault();
    showExample(slide.dataset.slide, "trace", { fromControl: true });
    byId("show-trace").focus({ preventScroll: true });
    resultsPanel.scrollIntoView({ block: "start" });
  });
}
for (const view of ["checks", "trace", "code"]) {
  byId("show-" + view).addEventListener("click", () => {
    state.view = view;
    renderOutput();
  });
}
byId("copy-command").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(cases[state.example].command);
    button.textContent = localized("Copied", "已复制");
  } catch {
    const range = document.createRange();
    range.selectNodeContents(byId("starter-command"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = localized("Command selected", "命令已选中");
  }
});

const trackButtons = [...document.querySelectorAll("[data-track-filter]")];
function inTrack(task, filter) {
  if (filter === "first") return task.first_batch;
  return filter === "all" || task.track === filter;
}
for (const button of trackButtons) {
  const filter = button.dataset.trackFilter;
  button.append(element("span", "", tasks.filter((t) => inTrack(t, filter)).length));
  button.addEventListener("click", () => {
    state.track = filter;
    filterChanged();
  });
}

function matchedTasks() {
  const query = byId("search").value.toLowerCase().trim();
  const exact = resolveTask(query);
  const terms = query.split(/\s+/);
  const area = byId("topic-filter").value;
  const status = byId("status-filter").value;
  return tasks.filter((t) => {
    if (!inTrack(t, state.track) || (area && t.area !== area) ||
        (status && t.maturity !== status)) return false;
    if (exact) return t === exact;
    const text = [
      t.id, t.legacy_id, t.title, t.prompt, ...t.topics, ...t.hardware, t.cloud,
      t.reference, t.reference_note, areaNames[t.area], trackNames[t.track],
      ...t.sources.map((s) => s.title),
    ].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

// Scored runs get the task text only. Keep issue links, references and
// verification notes in the public contributor catalog.
byId("export-prompts").addEventListener("click", () => {
  const records = matchedTasks().map(({ id, title, prompt, area, track }) =>
    ({ id, title, prompt, area, track }));
  if (!records.length) return;
  const blob = new Blob([JSON.stringify(records, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = element("a");
  anchor.download = "Report2RSI-" + document.documentElement.lang + "-" + records.length + ".json";
  anchor.href = url;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
});

function pageButton(targetPage) {
  const button = element("button", "", String(targetPage));
  button.type = "button";
  button.setAttribute("aria-label", localized(`Go to page ${targetPage}`, `前往第 ${targetPage} 页`));
  if (targetPage === state.page) button.setAttribute("aria-current", "page");
  button.addEventListener("click", () => {
    state.page = targetPage;
    renderRegistry();
    byId("pagination")
      .querySelector('[aria-current="page"]')
      .focus({ preventScroll: true });
    byId("catalog").scrollIntoView({ block: "start" });
  });
  return button;
}

function renderRegistry() {
  const matches = matchedTasks();
  byId("export-prompts").disabled = matches.length === 0;
  for (const button of trackButtons)
    button.setAttribute("aria-pressed", String(button.dataset.trackFilter === state.track));
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  state.page = Math.min(pages, state.page);
  const start = (state.page - 1) * pageSize;
  const visible = matches.slice(start, start + pageSize);
  byId("rows").replaceChildren(
    ...visible.map((t) => {
      const row = element("tr");
      const taskCell = element("td");
      const link = element("a", "", t.title);
      link.href = "#case-" + t.id;
      link.setAttribute("aria-haspopup", "dialog");
      const trackLabel = element("span", "task-track " + t.track, trackNames[t.track]);
      taskCell.append(link, trackLabel);
      const status = element("td");
      status.append(
        element(
          "span",
          "status " + (t.maturity === "catalogued" ? "" : "available"),
          statusName[t.maturity],
        ),
      );
      const claim = element("td", "claim-col");
      claim.append(claimLink(t, "claim-link", localized("Claim ↗", "认领 ↗")));
      row.append(
        element("td", "", t.id),
        taskCell,
        element("td", "area-col", areaNames[t.area]),
        status,
        claim,
      );
      row.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        link.click();
      });
      return row;
    }),
  );
  byId("empty").hidden = visible.length > 0;
  const range = `${start + 1}–${start + visible.length}`;
  byId("result-count").textContent = matches.length
    ? localized(`${range} of ${matches.length} tasks`, `第 ${range} 题，共 ${matches.length} 题`)
    : localized("0 tasks", "共 0 题");
  byId("pagination").replaceChildren();
  if (pages > 1) {
    for (let i = 1; i <= pages; i++) byId("pagination").append(pageButton(i));
  }
}

function filterChanged() {
  state.page = 1;
  renderRegistry();
}
byId("search").addEventListener("input", filterChanged);
byId("topic-filter").addEventListener("change", filterChanged);
byId("status-filter").addEventListener("change", filterChanged);
byId("reset-search").addEventListener("click", () => {
  state.track = "all";
  for (const id of ["search", "topic-filter", "status-filter"])
    byId(id).value = "";
  filterChanged();
  byId("search").focus();
});
for (const [value, label] of Object.entries(areaNames))
  byId("topic-filter").add(new Option(label, value));

function renderDetails(task) {
  const body = byId("detail-body");
  const title = element("h2", "", task.title);
  title.id = "detail-title";
  const subhead = (name) => element("h3", "detail-subhead", name);
  const metrics = element("ul", "detail-list");
  metrics.append(...task.metrics.map((m) => element("li", "", m)));
  const reference = element("p", "detail-source");
  const implementation = element("a", "", task.reference + " ↗");
  implementation.href = task.reference_url;
  reference.append(implementation, element("span", "", task.reference_note));
  body.replaceChildren(
    element(
      "p",
      "detail-meta",
      [task.id, trackNames[task.track], areaNames[task.area], statusName[task.maturity]].join(" / "),
    ),
    title,
    element("p", "detail-text", task.prompt),
    subhead(localized("What the verifier checks", "验收要求")),
    element("p", "detail-text", task.oracle),
    metrics,
    subhead(localized("Target hardware", "目标硬件")),
    element("p", "detail-text", task.cloud),
    subhead(referenceNames[task.reference_type]),
    reference,
    subhead(localized("Report evidence", "报告依据")),
  );
  for (const source of task.sources) {
    const paragraph = element("p", "detail-source");
    const link = element("a", "", source.title + " ↗");
    link.href = source.url;
    paragraph.append(link, element("span", "", source.locator));
    body.append(paragraph);
  }
  if (cases[task.id]) {
    body.append(subhead(localized("Public CPU run", "公开 CPU 运行记录")));
    const controls = element("div", "detail-actions");
    const starter = element("a", "button secondary", localized("Starter files ↗", "起始代码 ↗"));
    starter.href = repo + "/tree/main/starters/" + task.legacy_id;
    const record = element("a", "button secondary", localized("Verifier record ↗", "裁判记录 ↗"));
    record.href = cases[task.id].artifact;
    controls.append(starter, record);
    body.append(controls);
  }
  body.append(subhead(localized(`Contribute to ${task.id}`, `参与 ${task.id}`)));
  const actions = element("div", "detail-actions");
  actions.append(
    claimLink(task, "button primary", localized(`Claim ${task.id} on GitHub ↗`, `在 GitHub 上认领 ${task.id} ↗`)),
  );
  body.append(
    element(
      "p",
      "detail-text",
      localized(
        `Formerly ${task.legacy_id}. Existing contributions stay in the same thread. Check the comments before claiming a verifier, environment, hardware run or implementation.`,
        `原编号 ${task.legacy_id}。已有认领继续有效。请先查看同一讨论中的分工，再留言认领验收、环境、硬件实测或实现工作。`,
      ),
    ),
    actions,
  );
}

function route() {
  if (location.hash === "#hardware") byId("hardware").open = true;
  const match = location.hash.match(/^#(case|example)-([a-z0-9-]+)$/i);
  const target = match && resolveTask(match[2]);
  const kind = match && match[1].toLowerCase();
  if (target && (kind === "case" || cases[target.id])) {
    const canonical = "#" + kind + "-" + target.id;
    if (location.hash !== canonical) history.replaceState(null, "", canonical);
  }
  const task = kind === "case" && target;
  if (task) {
    renderDetails(task);
    if (!detail.open) detail.showModal();
    detail.scrollTop = 0;
    byId("close-detail").focus({ preventScroll: true });
  } else if (detail.open) {
    detail.close();
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    openedHere = false;
  }
  const example = tabs.find(
    (tab) => location.hash === "#example-" + tab.dataset.example,
  );
  if (example) {
    if (example.dataset.example !== state.example) showExample(example.dataset.example);
    byId("examples").scrollIntoView({ block: "start" });
  }
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#case-"]');
  if (link) {
    returnFocus = link;
    previousHash = location.hash;
    openedHere = true;
  }
});
function dismissDetails() {
  if (openedHere && history.length > 1) {
    history.back();
  } else {
    history.replaceState(null, "", previousHash || "#catalog");
    route();
    if (!returnFocus?.isConnected && !previousHash.startsWith("#example-"))
      document.getElementById(previousHash.slice(1))?.scrollIntoView();
  }
}
byId("close-detail").addEventListener("click", dismissDetails);
detail.addEventListener("cancel", (event) => {
  event.preventDefault();
  dismissDetails();
});
detail.addEventListener("click", (event) => {
  if (event.target !== detail) return;
  const box = detail.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    dismissDetails();
});
document.querySelectorAll("[data-form]").forEach((link) => {
  link.href = repo + "/issues/new?template=" + link.dataset.form + ".yml";
});
document.querySelectorAll("[data-repo-path]").forEach((link) => {
  link.href = repo + link.dataset.repoPath;
});
window.addEventListener("hashchange", route);
showExample("RSI-024");
renderRegistry();
route();

window.FLB_VIEW = {
  capture() {
    return {
      example: state.example,
      view: state.view,
      search: byId("search").value,
      status: byId("status-filter").value,
      area: byId("topic-filter").value,
      track: state.track,
      page: state.page,
      task: detail.open ? location.hash.slice("#case-".length) : null,
      previousHash,
      openerId: returnFocus?.id || "",
      openerSlide: returnFocus?.closest("[data-slide]")?.dataset.slide || "",
      hardwareOpen: byId("hardware").open,
    };
  },
  restore(saved) {
    if (!saved || typeof saved !== "object") return;
    if (tabs.some((tab) => tab.dataset.example === saved.example)) {
      const view = ["checks", "trace", "code"].includes(saved.view) ? saved.view : "checks";
      showExample(saved.example, view);
    }
    byId("search").value = typeof saved.search === "string" ? saved.search : "";
    byId("status-filter").value = Object.hasOwn(statusName, saved.status) ? saved.status : "";
    byId("topic-filter").value = Object.hasOwn(areaNames, saved.area) ? saved.area : "";
    state.track = trackButtons.some((b) => b.dataset.trackFilter === saved.track) ? saved.track : "all";
    state.page = Number.isSafeInteger(saved.page) ? Math.max(1, saved.page) : 1;
    renderRegistry();
    if (typeof saved.hardwareOpen === "boolean") byId("hardware").open = saved.hardwareOpen;

    const task = tasks.find((item) => item.id === saved.task);
    if (task) {
      const dialogHash = "#case-" + task.id;
      const prior = typeof saved.previousHash === "string" ? saved.previousHash : "";
      previousHash = /^#[\w-]*$/.test(prior) && !prior.startsWith("#case-") ? prior : "#catalog";
      const opener = typeof saved.openerId === "string" ? byId(saved.openerId) : null;
      const slideLink = saved.openerSlide === task.id && byId("panel-" + task.id)?.querySelector("[data-case-detail]");
      returnFocus = opener?.getAttribute("href") === dialogHash ? opener
        : slideLink || byId("rows").querySelector(`a[href="${dialogHash}"]`);
      // The previous browser-history entry can belong to the other language.
      openedHere = false;
      if (location.hash !== dialogHash) history.replaceState(null, "", dialogHash);
      route();
    }
  },
};
