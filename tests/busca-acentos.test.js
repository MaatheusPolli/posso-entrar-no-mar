const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor() { this.children = []; this.events = {}; this.style = {}; this.files = []; this.value = ''; this.textContent = ''; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this[name] = value; }
  addEventListener(name, listener) { this.events[name] = listener; }
}
function descendants(element) { return [element, ...element.children.flatMap(descendants)]; }
test('busca local encontra termos sem acentos', async () => {
  const html = fs.readFileSync('dist/index.html', 'utf8');
  const match = html.match(/window\.dadosLocaisConfig\s*=\s*(\{[^;]+\});/);
  assert.ok(match, 'configuracao do importador ausente');
  const config = JSON.parse(match[1]);
  const main = new Element(), document = { createElement: () => new Element(), querySelector: () => main };
  vm.runInNewContext(fs.readFileSync('dist/dados-locais.js', 'utf8'), { document, window: { dadosLocaisConfig: config } });
  const all = descendants(main), file = all.find(item => item.type === 'file'), filter = all.find(item => item.placeholder === 'Digite um termo'), status = all.find(item => item.role === 'status');
  assert.ok(file && filter && status);
  const csv = config.columns.join(';') + '\n' + config.columns.map(() => 'S\u00e3o').join(';');
  file.files = [{ size: csv.length, text: async () => csv }]; await file.events.change();
  filter.value = 'sao'; filter.events.input();
  assert.match(status.textContent, /1 de 1/);
});
