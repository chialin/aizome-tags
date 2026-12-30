import { build } from "esbuild";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import postcss from "postcss";

const require = createRequire(import.meta.url);
async function load(entry, name) {
  const out = path.resolve(`tests/.${name}.cjs`);
  await build({
    entryPoints: [entry], bundle: true, format: "cjs", platform: "node", outfile: out, logLevel: "silent",
    alias: { obsidian: path.resolve("tests/obsidian-stub.js") },
  });
  return require(out);
}

const rules = await load("src/rules.ts", "rules");
const colors = await load("src/colors.ts", "colors");
const label = await load("src/label.ts", "label");
const i18n = await load("src/i18n.ts", "i18n");
const pattern = await load("src/tag-pattern.ts", "pattern");
await load("src/main.ts", "main"); // 確認整個外掛能打包

const S = rules.cloneDefaults();
let n = 0;
const t = (name, fn) => { fn(); n++; };

t("名稱用逗號、全形逗號、頓號分開，去掉 # 和空白", () => {
  assert.deepEqual(rules.parseNames(" 書, #book，閱讀、 idea ,, "), ["書", "book", "閱讀", "idea"]);
});

t("預設規則：通用範例", () => {
  assert.equal(rules.colorForTag("project", S), "#3E5C8A");
  assert.equal(rules.colorForTag("project/alpha", S), "#3E5C8A");
  assert.equal(rules.colorForTag("todo", S), "#A0522D");
  assert.equal(rules.colorForTag("book-idea", S), "#6A4C9C");
  assert.equal(rules.colorForTag("reading", S), "#276E6F");
  assert.equal(rules.colorForTag("misc", S), S.defaultColor);
});

t("開頭是：不看中間的字；名稱包含：看中間的字；大小寫不分", () => {
  assert.equal(rules.colorForTag("my-project", S), S.defaultColor);
  assert.equal(rules.colorForTag("#Project", S), "#3E5C8A");
  assert.equal(rules.colorForTag("Ideas", S), "#6A4C9C");
});

t("中文標籤也能比對", () => {
  const s = { defaultColor: "#5E5A54", propertyTags: true, rules: [{ names: "讀書", match: "prefix", color: "#A8475E" }] };
  assert.equal(rules.colorForTag("讀書/2026", s), "#A8475E");
  assert.ok(rules.buildCss(s).includes('a.tag[href^="#讀書" i]'));
});

t("由上往下，第一條符合的生效", () => {
  const s = { defaultColor: "#5E5A54", propertyTags: true, rules: [
    { names: "work", match: "prefix", color: "#A8475E" },
    { names: "wo", match: "prefix", color: "#9A6B14" },
  ] };
  assert.equal(rules.colorForTag("work", s), "#A8475E");
  assert.equal(rules.colorForTag("wood", s), "#9A6B14");
});

t("CSS 能被解析，而且順序和比對結果一致：上面的規則寫在後面", () => {
  const css = rules.buildCss(S);
  postcss.parse(css);
  const first = css.indexOf('#project');
  const last = css.indexOf('#reading');
  assert.ok(first > last, "第一條規則要寫在最後面");
  assert.ok(css.indexOf("a.tag,") < last, "預設色寫最前面");
  assert.match(css, /body\.aizome-tags-on\.theme-light a\.tag\[href\^="#project" i\]/);
  assert.match(css, /\.theme-dark /);
});

t("同一種模式裡，兩種比對方式的選擇器優先程度一樣（順序才算數）", () => {
  const p = rules.selectorsFor("project", "prefix", true);
  const c = rules.selectorsFor("code", "contains", true);
  const count = (s) => (s.match(/\[/g) || []).length;
  p.inline.forEach((s, i) => assert.equal(count(s), count(c.inline[i])));
  assert.equal(count(p.property), count(c.property));
});

t("關掉屬性上色：CSS 裡沒有屬性的選擇器", () => {
  const off = { ...S, propertyTags: false };
  assert.ok(!rules.buildCss(off).includes("metadata-property"));
  assert.ok(rules.buildCss(S).includes('.metadata-property[data-property-key="tags" i] .multi-select-pill[data-aizome-tag^="project" i]'));
});

t("名稱裡的引號和反斜線不會弄壞 CSS", () => {
  const s = { ...S, rules: [{ names: 'a"b, c\\d', match: "contains", color: "#9A6B14" }] };
  postcss.parse(rules.buildCss(s));
});

t("空的規則不產生 CSS", () => {
  const s = { ...S, rules: [{ names: " , ", match: "prefix", color: "#9A6B14" }] };
  assert.ok(!rules.buildCss(s).includes("#9A6B14"));
});

t("讀設定：缺的補預設、壞掉的色碼換掉", () => {
  assert.deepEqual(rules.sanitizeSettings(null), rules.cloneDefaults());
  const s = rules.sanitizeSettings({ propertyTags: false, rules: [{ names: "x", match: "weird", color: "red" }, null] });
  assert.equal(s.propertyTags, false);
  assert.deepEqual(s.rules, [{ names: "x", match: "prefix", color: S.defaultColor }]);
  assert.equal(rules.sanitizeSettings({ defaultColor: "abc" }).defaultColor, "#AABBCC");
});

t("色碼與淡底色", () => {
  assert.equal(colors.normalizeHex("#3e5c8a"), "#3E5C8A");
  assert.equal(colors.normalizeHex("nope"), null);
  assert.equal(colors.softBackground("#A0522D"), "#F5E8E0"); // 設計稿挑的
  const bg = colors.softBackground("#9A6B14"); // 自動算
  assert.match(bg, /^#[0-9A-F]{6}$/);
  assert.ok(parseInt(bg.slice(1, 3), 16) > 230, "淡底色要夠淡");
  assert.equal(colors.PALETTE.length, 8);
});

t("屬性標籤：把名稱寫進 data-aizome-tag，沒變就不重寫", () => {
  const pill = (text) => {
    const attrs = {};
    return {
      attrs, textContent: text,
      getAttribute: (k) => (k in attrs ? attrs[k] : null),
      setAttribute: (k, v) => { attrs[k] = v; },
      querySelector: () => ({ textContent: text }),
    };
  };
  const pills = [pill("project"), pill("#idea ")];
  const root = { querySelectorAll: (sel) => { assert.equal(sel, label.PILL_SELECTOR); return pills; } };
  assert.equal(label.labelPills(root), 2);
  assert.equal(pills[0].attrs["data-aizome-tag"], "project");
  assert.equal(pills[1].attrs["data-aizome-tag"], "idea");
  assert.equal(label.labelPills(root), 0);
});

t("編輯模式：找出一行裡的 #標籤，中文也可以", () => {
  const names = (l) => pattern.findTags(l).map((x) => x.name);
  assert.deepEqual(names("今天去 #抱石 和 #Daily，還有 #日記/2026。"), ["抱石", "Daily", "日記/2026"]);
  assert.deepEqual(names("#project 開頭"), ["project"]);
  assert.deepEqual(names("# 標題"), []);
  assert.deepEqual(names("網址 https://a.com/#x 不算"), []);
  assert.deepEqual(names("#123 純數字不算 #a1"), ["a1"]);
  assert.deepEqual(names("（#讀書）"), ["讀書"]);
  const [t] = pattern.findTags("x #抱石 y");
  assert.equal(t.from, 2); assert.equal(t.to, 5);
});

t("閱讀模式：a.tag 標上名稱", () => {
  const a = { attrs: {}, textContent: "#抱石", getAttribute(k) { return this.attrs[k] ?? null; }, setAttribute(k, v) { this.attrs[k] = v; }, querySelector: () => null };
  assert.equal(label.labelReadingTags({ querySelectorAll: () => [a] }), 1);
  assert.equal(a.attrs["data-aizome-tag"], "抱石");
});

t("中文標籤在編輯模式靠外掛標上的名稱比對，不靠 Obsidian 的 class", () => {
  const css = rules.buildCss({ defaultColor: "#3E5C8A", propertyTags: true, rules: [{ names: "抱石", match: "prefix", color: "#4F7A3A" }] });
  assert.ok(css.includes('[data-aizome-tag^="抱石" i] .cm-hashtag'));
  assert.ok(css.includes('.cm-hashtag:has(> [data-aizome-tag^="抱石" i])'));
  assert.ok(!css.includes("cm-tag-"));
});

t("Settings language: Chinese locales get Traditional Chinese, everything else English", () => {
  for (const l of ["zh-TW", "zh-tw", "zh", "zh-cn"]) assert.equal(i18n.stringsFor(l), i18n.ZH_TW);
  for (const l of ["en", "ja", "de", "", "zhx"]) assert.equal(i18n.stringsFor(l), i18n.EN);
});

t("Settings language: older Obsidian without getLanguage() falls back to moment", () => {
  assert.equal(i18n.currentStrings(), i18n.EN);
});

t("Settings text: no Chinese in the English strings, and every swatch has a name", () => {
  const texts = (v) => (typeof v === "function" ? [v(1)] : typeof v === "string" ? [v] : Object.values(v).flatMap(texts));
  assert.ok(texts(i18n.EN).every((s) => s && !/\p{Script=Han}/u.test(s)));
  for (const p of colors.PALETTE) assert.ok(i18n.EN.swatches[p.id] && i18n.ZH_TW.swatches[p.id]);
});

console.log(`all tests passed: ${n}`);
