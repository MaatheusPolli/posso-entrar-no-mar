const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor() { this.children = []; this.events = {}; this.style = {}; this.files = []; this.value = ''; this.textContent = ''; }
  append(...elements) { this.children.push(...elements); }
  replaceChildren(...elements) { this.children = elements; }
  setAttribute() {}
  addEventListener(name, listener) { this.events[name] = listener; }
}
test('importa e filtra boletins com datas e fonte', async () => {
  const main = new Element(), document = { createElement: () => new Element(), querySelector: () => main };
  const dadosLocaisConfig = { title: 'Escolas', columns: ['uf','municipio','praia','situacao','coleta','validade','fonte'] };
  vm.runInNewContext(fs.readFileSync('dist/dados-locais.js', 'utf8'), { document, window: { dadosLocaisConfig } });
  const section = main.children[0], file = section.children[2].children[0], filter = section.children[3].children[0], status = section.children[4], container = section.children[5];
  const csv = 'uf;municipio;praia;situacao;coleta;validade;fonte\nPE;Recife;Praia A;Informada;2024-01-01;2024-01-07;Fonte A\nSP;Santos;Praia B;Informada;2024-01-01;2024-01-07;Fonte B';
  file.files = [{ size: csv.length, text: async () => csv }]; await file.events.change();
  filter.value = 'Recife'; filter.events.input();
  assert.match(status.textContent, /1 de 2/);
  const row = container.children[0].children[1].children[0];
  assert.equal(row.children[2].textContent, 'Praia A');
  assert.equal(row.children[6].textContent, 'Fonte A');
});
