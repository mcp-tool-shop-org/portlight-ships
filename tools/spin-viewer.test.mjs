import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VIEWER_FILES = ["index.html", "tools/spin-test.html"];

function parseHexColor(hex) {
  const clean = hex.trim().replace(/^#/, "");
  assert.match(clean, /^[0-9a-f]{6}$/i, `expected 6-digit hex color, got ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function relativeLuminance(hex) {
  const [r, g, b] = parseHexColor(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const [bright, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

function extractCssVars(html) {
  const rootMatch = html.match(/:root\s*\{([^}]+)\}/);
  assert.ok(rootMatch, "expected :root CSS custom properties block");
  const vars = {};
  for (const [, name, value] of rootMatch[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[name] = value.trim();
  }
  return vars;
}

function extractScript(html) {
  const match = html.match(/<script>([\s\S]*?)<\/script>/i);
  assert.ok(match, "expected inline <script> block");
  return match[1];
}

function makeElement(id, initialClasses = [], initialAttrs = {}) {
  const classes = new Set(initialClasses);
  const attrs = new Map(Object.entries(initialAttrs));
  return {
    id,
    value: "",
    textContent: "",
    innerHTML: "",
    hidden: false,
    src: "",
    classList: {
      toggle(cls, force) {
        if (force === undefined) {
          if (classes.has(cls)) {
            classes.delete(cls);
            return false;
          }
          classes.add(cls);
          return true;
        }
        if (force) classes.add(cls);
        else classes.delete(cls);
        return Boolean(force);
      },
      contains(cls) {
        return classes.has(cls);
      },
      remove(cls) {
        classes.delete(cls);
      },
    },
    setAttribute(name, val) {
      attrs.set(name, String(val));
    },
    getAttribute(name) {
      return attrs.has(name) ? attrs.get(name) : null;
    },
  };
}

async function runViewerScript(html, { reducedMotion = false, fetchPack = true, packOverride = null, pathname = "/" } = {}) {
  const scriptSrc = extractScript(html);
  const elements = new Map([
    ["hullName", makeElement("hullName")],
    ["channel", Object.assign(makeElement("channel"), { value: "albedo" })],
    ["speed", Object.assign(makeElement("speed"), { value: "4" })],
    ["fps", makeElement("fps")],
    ["play", makeElement("play", ["on"], { "aria-pressed": "true" })],
    ["marksBtn", makeElement("marksBtn", ["on"], { "aria-pressed": "true" })],
    ["step", makeElement("step")],
    ["heading", makeElement("heading", [], { role: "status", "aria-live": "polite" })],
    ["error", Object.assign(makeElement("error", ["error"], { role: "alert", "aria-live": "assertive" }), { hidden: true })],
    ["grid", makeElement("grid", ["grid"])],
    ["img-galleon__01-pristine__sails-open", makeElement("img-galleon__01-pristine__sails-open")],
  ]);
  const marks = [makeElement("marks-galleon__01-pristine__sails-open", ["marks", "on"])];

  const intervals = [];
  let nextTimerId = 1;
  let clearedTimers = 0;
  const mediaListeners = [];
  const fetchedUrls = [];
  const preloadedImages = [];

  class MockImage {
    constructor() {
      this.decoding = "";
      this.src = "";
      preloadedImages.push(this);
    }
  }

  const sandbox = {
    Image: MockImage,
    window: {
      location: { pathname },
      matchMedia(query) {
        assert.equal(query, "(prefers-reduced-motion: reduce)");
        return {
          matches: reducedMotion,
          addEventListener(event, cb) {
            if (event === "change") mediaListeners.push(cb);
          },
        };
      },
    },
    document: {
      getElementById(id) {
        return elements.get(id) || null;
      },
      querySelectorAll(selector) {
        return selector === ".marks" ? marks : [];
      },
    },
    async fetch(url) {
      fetchedUrls.push(url);
      if (!fetchPack) {
        return { ok: false, status: 404 };
      }
      return {
        ok: true,
        async json() {
          return packOverride || {
            hull: "galleon",
            size: 512,
            channels: ["albedo", "normal"],
            subjects: ["galleon__01-pristine__sails-open"],
          };
        },
      };
    },
    setInterval(fn, ms) {
      const id = nextTimerId++;
      intervals.push({ id, fn, ms, active: true });
      return id;
    },
    clearInterval(id) {
      if (id != null) clearedTimers++;
      const entry = intervals.find((t) => t.id === id);
      if (entry) entry.active = false;
    },
  };

  vm.runInNewContext(scriptSrc, sandbox);
  // Allow boot() microtasks to settle.
  await new Promise((resolve) => setImmediate(resolve));

  return {
    elements,
    marks,
    intervals,
    mediaListeners,
    fetchedUrls,
    preloadedImages,
    get clearedTimers() {
      return clearedTimers;
    },
  };
}

test("index.html and tools/spin-test.html stay synchronized", () => {
  const rootHtml = fs.readFileSync(path.join(REPO_ROOT, "index.html"), "utf8");
  const toolsHtml = fs.readFileSync(path.join(REPO_ROOT, "tools/spin-test.html"), "utf8");
  assert.equal(rootHtml, toolsHtml);
});

for (const relPath of VIEWER_FILES) {
  const html = fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8");

  test(`${relPath}: declares doctype, lang="en", and viewport meta`, () => {
    assert.match(html.trimStart(), /^<!doctype html>/i);
    assert.match(html, /<html\s+lang="en">/i);
    assert.match(
      html,
      /<meta\s+name="viewport"\s+content="width=device-width,\s*initial-scale=1">/i
    );
  });

  test(`${relPath}: exposes aria-pressed on toggle buttons and live regions for heading & errors`, () => {
    assert.match(html, /<button[^>]*id="play"[^>]*aria-pressed="true"/i);
    assert.match(html, /<button[^>]*id="marksBtn"[^>]*aria-pressed="true"/i);
    assert.match(
      html,
      /<span[^>]*id="heading"[^>]*role="status"[^>]*aria-live="polite"/i
    );
    assert.match(
      html,
      /<div[^>]*id="error"[^>]*role="alert"[^>]*aria-live="assertive"/i
    );
  });

  test(`${relPath}: interactive control borders meet WCAG 2.2 SC 1.4.11 >= 3:1 contrast`, () => {
    const vars = extractCssVars(html);
    assert.ok(vars["--bg"], "expected --bg custom property");
    assert.ok(vars["--panel"], "expected --panel custom property");
    assert.ok(vars["--control-border"], "expected --control-border custom property");
    assert.match(
      html,
      /select,\s*input\[type=range\][^}]*border:1px solid var\(--control-border\)/s
    );
    assert.match(
      html,
      /button\s*\{[^}]*border:1px solid var\(--control-border\)/s
    );

    const vsBg = contrastRatio(vars["--control-border"], vars["--bg"]);
    const vsPanel = contrastRatio(vars["--control-border"], vars["--panel"]);
    assert.ok(
      vsBg >= 3.0,
      `expected --control-border (${vars["--control-border"]}) vs --bg (${vars["--bg"]}) >= 3.0, got ${vsBg.toFixed(2)}`
    );
    assert.ok(
      vsPanel >= 3.0,
      `expected --control-border (${vars["--control-border"]}) vs --panel (${vars["--panel"]}) >= 3.0, got ${vsPanel.toFixed(2)}`
    );
  });

  test(`${relPath}: respects prefers-reduced-motion: reduce on boot and updates aria-pressed`, async () => {
    const state = await runViewerScript(html, { reducedMotion: true, fetchPack: true });
    const playBtn = state.elements.get("play");
    const stepBtn = state.elements.get("step");
    const heading = state.elements.get("heading");

    assert.equal(state.intervals.length, 0, "must not auto-start interval under reduced motion");
    assert.equal(playBtn.textContent, "play");
    assert.equal(playBtn.getAttribute("aria-pressed"), "false");
    assert.equal(playBtn.classList.contains("on"), false);
    assert.equal(heading.textContent, "front");

    // User can still explicitly press play.
    playBtn.onclick({ currentTarget: playBtn, target: playBtn });
    assert.equal(playBtn.textContent, "pause");
    assert.equal(playBtn.getAttribute("aria-pressed"), "true");
    assert.equal(playBtn.classList.contains("on"), true);
    assert.equal(state.intervals.length, 1);
    assert.equal(state.intervals[0].ms, 250);

    // Clicking step pauses playback and advances one heading.
    stepBtn.onclick();
    assert.equal(playBtn.textContent, "play");
    assert.equal(playBtn.getAttribute("aria-pressed"), "false");
    assert.equal(state.intervals[0].active, false);
    assert.equal(heading.textContent, "front_left");
  });

  test(`${relPath}: auto-plays when reduced motion is off and toggles graticule aria-pressed`, async () => {
    const state = await runViewerScript(html, { reducedMotion: false, fetchPack: true });
    const playBtn = state.elements.get("play");
    const marksBtn = state.elements.get("marksBtn");

    assert.equal(state.intervals.length, 1);
    assert.equal(state.intervals[0].active, true);
    assert.equal(playBtn.getAttribute("aria-pressed"), "true");

    marksBtn.onclick({ currentTarget: marksBtn, target: marksBtn });
    assert.equal(marksBtn.getAttribute("aria-pressed"), "false");
    assert.equal(state.marks[0].classList.contains("on"), false);

    marksBtn.onclick({ currentTarget: marksBtn, target: marksBtn });
    assert.equal(marksBtn.getAttribute("aria-pressed"), "true");
    assert.equal(state.marks[0].classList.contains("on"), true);

    // Live OS reduced-motion toggle pauses active playback.
    assert.equal(state.mediaListeners.length, 1);
    state.mediaListeners[0]({ matches: true });
    assert.equal(playBtn.getAttribute("aria-pressed"), "false");
    assert.equal(state.intervals[0].active, false);
  });

  test(`${relPath}: reveals role="alert" live region when pack.json fetch fails`, async () => {
    const state = await runViewerScript(html, { reducedMotion: false, fetchPack: false });
    const errEl = state.elements.get("error");

    assert.equal(errEl.hidden, false);
    assert.match(errEl.innerHTML, /Could not load pack\.json/);
  });

  test(`${relPath}: escapes pack.json HTML/XSS payloads and drops path traversal segments`, async () => {
    const state = await runViewerScript(html, {
      reducedMotion: true,
      fetchPack: true,
      packOverride: {
        hull: "galleon",
        size: 512,
        channels: ["albedo", "<script>alert(1)</script>", "../secret"],
        subjects: ["galleon__<img src=x onerror=alert(1)>", "../../escape", "galleon__01-pristine__sails-open"],
      },
    });
    const sel = state.elements.get("channel");
    const grid = state.elements.get("grid");

    assert.doesNotMatch(sel.innerHTML, /<script>/i);
    assert.doesNotMatch(sel.innerHTML, /\.\./);
    assert.doesNotMatch(grid.innerHTML, /<img\s+src=x/i);
    assert.doesNotMatch(grid.innerHTML, /\.\./);
    assert.match(grid.innerHTML, /&lt;img src=x onerror=alert\(1\)&gt;/);
  });

  test(`${relPath}: resolves pack.json without 404 at repo root and preloads all 8 headings per channel`, async () => {
    const rootState = await runViewerScript(html, { reducedMotion: true, pathname: "/index.html" });
    assert.deepEqual(rootState.fetchedUrls, ["hulls/galleon/pack.json"]);
    assert.equal(rootState.preloadedImages.length, 8);
    assert.ok(rootState.preloadedImages.every((img) => img.decoding === "async"));
    assert.equal(
      rootState.preloadedImages[0].src,
      "assets/galleon__01-pristine__sails-open/albedo/front.png"
    );

    // Switching channel preloads the 8 frames for the new channel once without duplicating old frames.
    const sel = rootState.elements.get("channel");
    sel.value = "normal";
    sel.onchange();
    assert.equal(rootState.preloadedImages.length, 16);
    assert.equal(
      rootState.preloadedImages[8].src,
      "assets/galleon__01-pristine__sails-open/normal/front.png"
    );
    sel.onchange();
    assert.equal(rootState.preloadedImages.length, 16, "cached channel frames must not be re-allocated");

    // Serving from /tools/spin-test.html tries ../hulls/galleon/pack.json first.
    const toolsState = await runViewerScript(html, { reducedMotion: true, pathname: "/tools/spin-test.html" });
    assert.deepEqual(toolsState.fetchedUrls, ["../hulls/galleon/pack.json"]);
    assert.equal(
      toolsState.preloadedImages[0].src,
      "../assets/galleon__01-pristine__sails-open/albedo/front.png"
    );
  });
}

test("pipeline/stage3_render_pack.py uses max PNG compression and grayscale depth output", () => {
  const py = fs.readFileSync(path.join(REPO_ROOT, "pipeline/stage3_render_pack.py"), "utf8");
  assert.match(py, /image_settings\.compression\s*=\s*100/);
  assert.match(py, /color_mode\s*=\s*\(\s*"BW"\s+if\s+pass_name\s*==\s*"depth"\s+else\s*"RGBA"\s*\)/);
});
