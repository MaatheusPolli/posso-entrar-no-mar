(() => {
  'use strict';
  const cfg = window.dadosLocaisConfig, section = document.createElement('section');
  section.className = 'card'; section.style.marginTop = '1.5rem';
  const heading = document.createElement('h2'); heading.textContent = cfg.title;
  const help = document.createElement('p'); help.textContent = `Importe um arquivo CSV separado por ponto e vírgula, com cabeçalho: ${cfg.columns.join(';')}. Os dados permanecem neste navegador durante a sessão. Confira fonte e atualização antes de usar.`;
  const fileLabel = document.createElement('label'); fileLabel.textContent = 'Arquivo CSV';
  const file = document.createElement('input'); file.type = 'file'; file.accept = '.csv,text/csv'; fileLabel.append(file);
  const filterLabel = document.createElement('label'); filterLabel.textContent = 'Filtrar registros';
  const filter = document.createElement('input'); filter.type = 'search'; filter.placeholder = 'Digite um termo'; filterLabel.append(filter);
  const status = document.createElement('p'); status.setAttribute('role','status');
  const container = document.createElement('div'); container.style.overflowX = 'auto';
  section.append(heading,help,fileLabel,filterLabel,status,container); document.querySelector('main').append(section);
  let rows = []; let generation = 0;
  function parse(text) {
    const records = []; let row = [], value = '', quoted = false, closed = false;
    for (let i=0;i<text.length;i++) { const ch=text[i];
      if (closed && ch!==';' && ch!=='\n' && ch!=='\r') throw Error('Caracteres após o fechamento de um campo entre aspas.');
      if (ch==='"') { if (quoted && text[i+1]==='"') { value+='"'; i++; } else if (quoted) { quoted=false; closed=true; } else if (value==='') quoted=true; else throw Error('Aspas inválidas no CSV.'); }
      else if (!quoted && ch===';') { row.push(value); value=''; closed=false; }
      else if (!quoted && (ch==='\n'||ch==='\r')) { if(ch==='\r'&&text[i+1]==='\n') i++; row.push(value); records.push(row); row=[]; value=''; closed=false; }
      else value+=ch;
    }
    if (quoted) throw Error('Campo entre aspas não foi fechado.');
    if (value!==''||row.length) {row.push(value); records.push(row);}
    return records.filter(r=>r.some(v=>v.trim()));
  }
  function render() {
    const searchNormalized = value => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
    container.replaceChildren(); const query=searchNormalized(filter.value);
    const visible=rows.filter(row=>row.some(value=>searchNormalized(value).includes(query)));
    status.textContent=`${visible.length} de ${rows.length} registros exibidos. Dados fornecidos por você; não verificados.`;
    if(!visible.length) return;
    const table=document.createElement('table'); table.style.borderCollapse='collapse'; table.style.width='100%';
    const head=document.createElement('thead'), header=document.createElement('tr');
    cfg.columns.forEach(name=>{const th=document.createElement('th'); th.scope='col'; th.textContent=name; th.style.padding='0.5rem'; th.style.textAlign='left'; header.append(th)}); head.append(header); table.append(head);
    const body=document.createElement('tbody'); visible.slice(0,200).forEach(row=>{const tr=document.createElement('tr'); row.forEach(value=>{const td=document.createElement('td'); td.textContent=value; td.style.padding='0.5rem'; tr.append(td)}); body.append(tr)}); table.append(body); container.append(table);
    if(visible.length>200) status.textContent+=' Exibindo os primeiros 200; refine o filtro.';
  }
  filter.addEventListener('input',render);
  file.addEventListener('change',async()=>{ rows=[]; container.replaceChildren(); const ticket=++generation; const selected=file.files[0]; if(!selected) { status.textContent=''; return; } status.textContent='Lendo arquivo...';
    try { if(selected.size>2*1024*1024) throw Error('O arquivo deve ter até 2 MB.'); const content=await selected.text(); if(ticket!==generation) return; const records=parse(content.replace(/^\uFEFF/,'')); const header=records.shift();
      if(!header || header.length!==cfg.columns.length || header.some((name,i)=>name.trim().toLowerCase()!==cfg.columns[i])) throw Error('Cabeçalho diferente do formato solicitado.');
      if(records.some(row=>row.length!==cfg.columns.length)) throw Error('Todas as linhas devem ter o mesmo número de colunas do cabeçalho.');
      rows=records; render();
    } catch(error) { if(ticket!==generation) return; status.textContent='Não foi possível importar: '+error.message; }
  });
})();
