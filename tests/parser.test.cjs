const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({ console });
const parserSource = fs.readFileSync(path.join(__dirname, "../js/parser.js"), "utf8");
const treeSource = fs.readFileSync(path.join(__dirname, "../js/tree.js"), "utf8");
const appSource = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");

vm.runInContext(`${parserSource}\nthis.parseHTML = parseHTML; this.HTMLParser = HTMLParser;`, context);
vm.runInContext(`${treeSource}\nthis.TreeUtils = TreeUtils;`, context);
vm.runInContext(`${appSource.slice(appSource.indexOf("function escapeHTML")) .split("// Initialize application")[0]}\nthis.escapeHTML = escapeHTML;`, context);

test("parses nested elements, attributes, and text with parent links", () => {
  const tree = context.parseHTML('<div class="box"><h1>Title</h1><p>Body</p></div>');
  const div = tree.children[0];
  assert.equal(tree.type, "document");
  assert.equal(div.tagName, "div");
  assert.equal(div.attributes.class, "box");
  assert.equal(div.children[0].tagName, "h1");
  assert.equal(div.children[0].children[0].content, "Title");
  assert.equal(div.parent, tree);
});

test("handles void elements without consuming following siblings", () => {
  const div = context.parseHTML('<div><img src="cover.jpg"><br><input disabled></div>').children[0];
  assert.deepEqual(Array.from(div.children, (node) => node.tagName), ["img", "br", "input"]);
  assert.equal(div.children[2].attributes.disabled, "");
});

test("parses comments and mixed content as distinct nodes", () => {
  const tree = context.parseHTML('<!-- note --><p>Hello <strong>world</strong></p>');
  assert.equal(tree.children[0].type, "comment");
  assert.equal(tree.children[0].content.trim(), "note");
  assert.equal(tree.children[1].children[0].type, "text");
  assert.equal(tree.children[1].children[1].tagName, "strong");
});

test("supports quoted, single-quoted, and unquoted attribute values", () => {
  const node = context.parseHTML('<div id="main" class=card data-count=42 title=\'hello\'></div>').children[0];
  assert.equal(node.attributes.id, "main");
  assert.equal(node.attributes.class, "card");
  assert.equal(node.attributes["data-count"], "42");
  assert.equal(node.attributes.title, "hello");
});

test("computes tree statistics and finds nodes by tag and attribute", () => {
  const tree = context.parseHTML('<main id="app"><p class="copy">A</p><p>B</p></main>');
  const stats = context.TreeUtils.getStatistics(tree);
  assert.equal(stats.elementCount, 3);
  assert.equal(stats.textCount, 2);
  assert.equal(stats.attributeCount, 2);
  assert.equal(stats.depth, 3);
  assert.equal(context.TreeUtils.findByTagName(tree, "p").length, 2);
  assert.equal(context.TreeUtils.findByAttribute(tree, "class", "copy").length, 1);
});

test("JSON serialization omits circular parent references", () => {
  const tree = context.parseHTML("<div><span>ok</span></div>");
  const json = JSON.parse(context.TreeUtils.toJSON(tree));
  assert.equal(json.type, "document");
  assert.equal(json.children[0].children[0].tagName, "span");
  assert.equal(Object.hasOwn(json, "parent"), false);
});

test("escapes untrusted text and attribute values before HTML rendering", () => {
  assert.equal(
    context.escapeHTML('<img src=x onerror="alert(1)"> & \'quoted\''),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;quoted&#39;"
  );
});

test("handles empty and malformed input without throwing", () => {
  assert.equal(context.parseHTML("").children.length, 0);
  assert.equal(context.parseHTML("<div><p>unfinished").children[0].tagName, "div");
});


test("normalizes non-string input and accepts null as an empty document", () => {
  assert.equal(context.parseHTML(null).children.length, 0);
  assert.equal(context.parseHTML(42).children.length, 1);
});

test("rejects excessively deep markup before exhausting the JavaScript stack", () => {
  const nested = "<div>".repeat(20) + "x" + "</div>".repeat(20);
  assert.throws(() => context.HTMLParser && new context.HTMLParser(nested, { maxDepth: 10 }).parse(), /maximum nesting depth/);
});

test("rejects documents that exceed the configured node budget", () => {
  const parser = new context.HTMLParser("<div><p>a</p><p>b</p></div>", { maxNodes: 3 });
  assert.throws(() => parser.parse(), /node limit/);
});

test("rejects invalid parser resource limits", () => {
  assert.throws(() => new context.HTMLParser("", { maxDepth: 0 }), /positive integers/);
  assert.throws(() => new context.HTMLParser("", { maxNodes: 1.5 }), /positive integers/);
});
