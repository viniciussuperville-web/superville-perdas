// Seções do painel e do relatório de fechamento (mesmo conteúdo na tela e no PDF)
import { num, brl, pct, esc, qfmt, consolidate, group, sum, kpiVenda, mixInfo } from './core.js';
import { hbar, donut, pareto, metaBars, columns, C } from './charts.js';
import { MESES, AC_SEGS, FR_SEGS, SEG_DESC, BOVINOS, REF, QUEBRA, MEDIA_LOJA, LOJA } from './config.js';

export const ler = t => `<div class="ler"><b>Como ler:</b> ${t}</div>`;
const kpi = (l, v, s = '', cls = '') => `<div class="kpi ${cls}"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
const vp = (v, t) => v ? `${brl(v)}<br><span class="p">${t ? pct(v / t, 0) : '-'}</span>` : '-';
const u = unit => `<span class="u ${unit}">${unit}</span>`;

export function ctxOf(rows, mes, vendas) {
  const [y, m] = mes.split('-');
  const tot = sum(rows), ven = sum(rows.filter(x => x.tipo === 'VENCIDO')), aju = sum(rows.filter(x => x.tipo === 'AJUSTE'));
  return { rows, mes, mesNome: MESES[+m], label: `${MESES[+m]}/${y}`, tot, ven, aju, ava: tot - ven - aju, kg: sum(rows, x => x.kg), un: sum(rows, x => x.un),
    cons: consolidate(rows), bymix: group(rows, 'mix'), byger: group(rows, 'ger').filter(([k]) => k !== '—'), byenc: group(rows, 'enc').filter(([k]) => k !== '—'), vendas };
}

export function secResumo(c) {
  const k = c.vendas ? kpiVenda(c.rows, c.vendas) : null;
  const top2 = c.bymix.slice(0, 2).reduce((s, [, a]) => s + a.tot, 0);
  let h = '<div class="kpis">' + kpi('Quanto perdemos', brl(c.tot, 0), `${num(c.rows.length)} registros no ${c.per || 'mês'}`, 'red') +
    kpi('Vencido', brl(c.ven, 0), `${pct(c.ven / c.tot)} da perda`, 'dark') + kpi('Avariado', brl(c.ava, 0), `${pct(c.ava / c.tot)} da perda`) +
    (c.aju > 0 ? kpi('Ajuste de estoque', brl(c.aju, 0), `${pct(c.aju / c.tot)} da perda · padaria e flores`, 'orange') : '') +
    kpi('Por quilo', num(c.kg) + ' kg', 'produtos pesados na balança') + kpi('Por unidade', num(c.un) + ' un', 'produtos contados um a um', 'dark') + '</div>';
  let frase = `Em ${c.mesNome.toLowerCase()} a loja perdeu <b>${brl(c.tot, 0)}</b> em produtos. `;
  if (k && k.vt) frase += `Isso é <b>${pct(c.tot / k.vt, 2)}</b> de tudo o que vendemos (meta: até ${num(MEDIA_LOJA * QUEBRA, 2)}%). `;
  frase += `De cada <b>R$ 100</b> perdidos, <b>R$ ${num(c.ven / c.tot * 100)}</b> foram de produtos que <b>venceram</b> e <b>R$ ${num(c.ava / c.tot * 100)}</b> de produtos que <b>estragaram</b>${c.aju > 0 ? ` e <b>R$ ${num(c.aju / c.tot * 100)}</b> de <b>ajustes de estoque</b> (sobras e perdas da padaria e das flores)` : ''}.`;
  h += `<div class="big">${frase}</div>`;
  if (c.bymix.length >= 2) h += `<h2>O mais importante</h2><div class="hl"><ul>
    <li><b>${esc(c.bymix[0][0])}</b> e <b>${esc(c.bymix[1][0])}</b> são os setores que mais perdem: juntos, <b>${pct(top2 / c.tot, 0)}</b> da perda (de cada R$ 100, R$ ${num(top2 / c.tot * 100)}).</li>
    <li>O produto que mais deu perda foi <b>${esc(c.cons[0].desc)}</b>: ${brl(c.cons[0].tot)}.</li>
    <li>Foram <b>${num(c.cons.length)}</b> produtos diferentes com perda no ${c.per || 'mês'}.</li></ul></div>`;
  h += `<div class="row"><div class="col" style="flex:1.75"><h2>Perda por gerente</h2>${hbar(c.byger, c.tot, { labelWidth: 150, width: 560 })}
    ${ler('cada barra é um gerente. Preto = venceu, verde = estragou' + (c.aju > 0 ? ', laranja = ajuste de estoque (padaria e flores)' : '') + '. O número dentro mostra a divisão entre eles.')}</div>
    <div class="col" style="flex:1"><h2>Venceu ou estragou?</h2><div class="center">${donut([['Vencido', c.ven, C.black], ['Avariado', c.ava, C.green], ['Ajuste', c.aju || 0, C.orange]].filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]), [brl(c.tot / 1000, 1) + ' mil', 'perda do mês'])}</div>
    <div class="leg2"><span class="sem" style="background:${C.black}"></span><b>Vencido</b> ${pct(c.ven / c.tot, 0)} · ${brl(c.ven, 0)}<br>
    <span class="sem" style="background:${C.green}"></span><b>Avariado</b> ${pct(c.ava / c.tot, 0)} · ${brl(c.ava, 0)}${c.aju > 0 ? `<br><span class="sem" style="background:${C.orange}"></span><b>Ajuste de estoque</b> ${pct(c.aju / c.tot, 0)} · ${brl(c.aju, 0)}` : ''}</div></div></div>`;
  return h;
}

export const secGlossario = () => '<h2>Entenda as palavras deste relatório</h2><div class="glos">' + [
  ['Perda', 'produto que saiu da loja sem ser vendido. O valor é o que pagamos por ele (preço de custo), não o preço da gôndola.'],
  ['Vencido', 'produto que passou da data de validade antes de ser vendido.'],
  ['Avariado', 'produto que estragou, quebrou, amassou, furou, deu caruncho ou ficou impróprio para venda.'],
  ['Setor', 'a área da loja e a equipe responsável por ela (ex.: Açougue, Corredor 1, Frios).'],
  ['Encarregado', 'quem cuida do setor no dia a dia: pedido, validade, exposição e recolhimento.'],
  ['Gerente', 'quem acompanha os encarregados e responde pelos resultados do setor.'],
  ['Tipo de produto', 'uma divisão dentro do setor (ex.: no Açougue: bovinos, frango, suínos).'],
  ['kg e un', '<span class="u kg">kg</span> = produto de quilo, pesado na balança; <span class="u un">un</span> = produto de unidade, contado um a um.'],
  ['Registros', 'cada vez que um produto foi lançado como perda no sistema.'],
  ['Vezes', 'quantas vezes o mesmo produto foi recolhido no período. Muitas vezes = problema que se repete.'],
  ['% (porcentagem)', 'quanto uma parte é do todo. 25% = um quarto; de cada R$ 100, R$ 25.'],
  ['De cada R$ 100 vendidos', 'quantos reais viraram perda para cada R$ 100 que a loja vendeu. Quanto menor, melhor.'],
  ['Meta', 'o máximo de perda aceitável para cada setor, comparando com a venda daquele setor.'],
  ['Lucro bruto', 'o que sobra da venda depois de pagar o produto ao fornecedor.'],
].map(([a, b]) => `<div><b>${a}:</b> ${b}</div>`).join('') + '</div>';

export const secLegenda = () => `<h2>Cores e símbolos usados</h2><div class="glos">
  <div><span class="sem" style="background:${C.black}"></span><b>Preto</b> = vencido (passou da validade)</div>
  <div><span class="sem" style="background:${C.green}"></span><b>Verde</b> = avariado (estragou ou quebrou)</div>
  <div><span class="u kg">kg</span> produto de quilo (pesado na balança)</div><div><span class="u un">un</span> produto de unidade (contado um a um)</div>
  <div><span class="sem" style="background:#3BB072"></span><b>Sinal verde</b> = dentro da meta, está bom</div>
  <div><span class="sem" style="background:#F2B705"></span><b>Sinal amarelo</b> = um pouco acima da meta, atenção</div>
  <div><span class="sem" style="background:#D64545"></span><b>Sinal vermelho</b> = acima da meta, precisa agir</div>
  <div><span class="sem" style="background:#BFBFBF"></span><b>Sinal cinza</b> = setor sem registro de perda neste controle</div></div>
  <div class="small">Nos gráficos de barra: a barra é dividida em preto (vencido) e verde (avariado); o número <b>dentro</b> da barra é a porcentagem de cada parte; o número <b>no fim</b> da barra é o valor em reais e quanto ele é do total; o texto <b>embaixo do nome</b> é a quantidade perdida.</div>`;

const guia = itens => '<h2>Como este relatório está organizado</h2><div class="hl"><ol style="margin:0;padding-left:18px">' + itens.map(([a, b]) => `<li><b>${a}</b> — ${b}</li>`).join('') + '</ol></div>';

export function secAcoes(c, rr) {
  const cs = rr ? consolidate(rr) : c.cons, tot = sum(rr || c.rows), ven = sum((rr || c.rows).filter(x => x.tipo === 'VENCIDO'));
  const top = cs.slice(0, 3), rep3 = cs.filter(a => a.n >= 3).sort((a, b) => b.tot - a.tot).slice(0, 3), both = cs.filter(a => a.ven > 0 && a.ava > 0).slice(0, 3);
  const li = [];
  if (top.length) li.push(`<b>Comece pelos maiores:</b> ${top.map(a => `${esc(a.desc)} (${brl(a.tot, 0)})`).join(', ')}. Só esses ${top.length} somam <b>${pct(top.reduce((s, a) => s + a.tot, 0) / tot, 0)}</b> da perda.`);
  if (tot && ven / tot >= 0.6) li.push(`<b>A maior parte venceu (${pct(ven / tot, 0)}).</b> Revise a quantidade dos pedidos, faça o rodízio (o mais velho na frente) e confira as validades toda semana para baixar o preço antes de vencer.`);
  else if (tot && ven / tot <= 0.4) li.push(`<b>A maior parte estragou (${pct(1 - ven / tot, 0)}).</b> Revise o manuseio, a temperatura das câmaras e balcões, o armazenamento no estoque e a conferência no recebimento.`);
  else li.push('<b>Vencido e avariado estão equilibrados.</b> Cuide das duas frentes: pedido e validade (vencido) e manuseio e armazenamento (avariado).');
  if (rep3.length) li.push(`<b>Produtos que se repetem:</b> ${rep3.map(a => `${esc(a.desc)} (${a.n} vezes)`).join(', ')}. Se o produto volta sempre, o pedido ou a exposição precisam mudar.`);
  if (both.length) li.push(`<b>Venceram e também estragaram:</b> ${both.map(a => esc(a.desc)).join(', ')}. Pode ser pedido demais e cuidado de menos ao mesmo tempo.`);
  return '<h2>O que fazer agora</h2><div class="hl"><ul>' + li.map(x => `<li>${x}</li>`).join('') + '</ul></div>';
}

export const secRanking = c => '<h2>Ranking dos setores — os 12 que mais perderam</h2>' + hbar(c.bymix.slice(0, 12), c.tot) +
  ler('cada barra é um setor, do que mais perdeu para o que menos perdeu. <b>Preto</b> = venceu, <b>verde</b> = estragou; a porcentagem dentro da barra mostra quanto é cada parte. No fim da barra: o valor perdido e quanto ele é de toda a perda da loja. Embaixo do nome: a quantidade perdida.');

export function secTabela(c) {
  let h = '<h2>Tabela completa dos setores</h2><table><tr><th>Setor</th><th>Encarregado · Gerente</th><th class="n">Vencido</th><th class="n">Avariado</th>' + (c.aju > 0 ? '<th class="n">Ajuste de estoque</th>' : '') + '<th class="n">Total</th><th class="n">% da loja</th><th class="n">Quantidade</th></tr>';
  for (const [k, a] of c.bymix) { const i = mixInfo(k);
    h += `<tr><td><b>${esc(k)}</b></td><td>${esc(i.enc)} · ${esc(i.ger)}</td><td class="n">${vp(a.ven, a.tot)}</td><td class="n">${vp(a.ava, a.tot)}</td>${c.aju > 0 ? `<td class="n">${vp(a.aju, a.tot)}</td>` : ''}<td class="n"><b>${brl(a.tot)}</b></td><td class="n"><b>${pct(a.tot / c.tot)}</b></td><td class="n">${qfmt(a.un, a.kg)}</td></tr>`; }
  return h + `<tr class="tot"><td>TOTAL DA LOJA</td><td></td><td class="n">${brl(c.ven)}</td><td class="n">${brl(c.ava)}</td>${c.aju > 0 ? `<td class="n">${brl(c.aju)}</td>` : ''}<td class="n">${brl(c.tot)}</td><td class="n">100%</td><td class="n">${qfmt(c.un, c.kg)}</td></tr></table>
    ${ler('cada linha é um setor, do que mais perdeu para o que menos perdeu. Em <b>Vencido</b>, <b>Avariado</b>' + (c.aju > 0 ? ' e <b>Ajuste de estoque</b> (sobras e perdas da padaria e das flores)' : '') + ', o número pequeno embaixo do valor é quanto daquele setor foi de cada tipo. <b>% da loja</b> = quanto o setor representa de toda a perda. <b>Quantidade</b> = unidades e quilos perdidos.')}`;
}

export const secDemais = c => '<h2>Os demais setores lado a lado (sem Açougue, Frios e Pães)</h2>' +
  hbar(c.bymix.filter(([k]) => !['Açougue e Peixaria', 'Frios e Laticínios', 'Pães e Bolos'].includes(k)).slice(0, 14), c.tot) +
  ler('Açougue, Frios e Pães perdem muito mais que os outros e "esmagariam" este gráfico. Aqui eles ficam de fora para que os setores menores possam ser comparados entre si. A porcentagem no fim da barra continua sendo sobre a perda de toda a loja.');

export function secSeg(c, mix, withKpis = true) {
  const rr = c.rows.filter(x => x.mix === mix), segs = mix === 'Açougue e Peixaria' ? AC_SEGS : FR_SEGS;
  const tot = sum(rr), ven = sum(rr.filter(x => x.tipo === 'VENCIDO')), ava = tot - ven, kg = sum(rr, x => x.kg), un = sum(rr, x => x.un), vkg = sum(rr.filter(x => x.pes === 'kg'));
  if (!rr.length) return `<div class="note">Sem perdas registradas em ${esc(mix)} neste mês.</div>`;
  const g = new Map(group(rr, 'seg')); const items = segs.filter(s => g.has(s)).map(s => [s, g.get(s)]).sort((a, b) => b[1].tot - a[1].tot);
  let h = withKpis ? '<div class="kpis">' + kpi('Perda do setor', brl(tot, 0), `${pct(tot / c.tot)} de toda a perda da loja`) + kpi('Vencido', brl(ven, 0), pct(ven / tot) + ' do setor', 'dark') +
    kpi('Avariado', brl(ava, 0), pct(ava / tot) + ' do setor') + kpi('Produtos por quilo', num(kg, 1) + ' kg', `R$ ${num(kg ? vkg / kg : 0, 2)} por kg perdido`) +
    kpi('Produtos por unidade', num(un) + ' un', brl(tot - vkg, 0) + ' em valor', 'dark') + '</div>' : '';
  const bt = BOVINOS.reduce((t, k) => t + (g.get(k)?.tot || 0), 0);
  if (bt > 0) h += `<div class="big"><b>Bovinos no total: ${brl(bt, 0)}</b> (${pct(bt / tot)} do açougue) = ` + BOVINOS.filter(k => g.has(k)).sort((a, b) => g.get(b).tot - g.get(a).tot).map(k => `${k.split(' · ')[1]} <b>${brl(g.get(k).tot, 0)}</b>`).join(' + ') + '</div>';
  h += '<h2>Perda por tipo de produto</h2>' + hbar(items, tot, items.length > 7 ? { rowHeight: 32 } : {}) +
    ler('cada barra é um tipo de produto. A parte <b>preta</b> é o que venceu e a <b>verde</b> é o que estragou; o número dentro da barra é quanto cada parte representa daquele tipo. No fim da barra: o valor perdido e quanto ele é do setor. Embaixo do nome: a quantidade perdida (un = unidades, kg = quilos).');
  h += '<h2>Tabela do setor</h2><table><tr><th>Tipo de produto</th><th class="n">Vencido</th><th class="n">Avariado</th><th class="n">Total</th><th class="n">% do setor</th><th class="n">Unidades</th><th class="n">Quilos</th><th class="n">R$ por kg</th></tr>';
  for (const [s, a] of items) h += `<tr><td><b>${esc(s)}</b></td><td class="n">${vp(a.ven, a.tot)}</td><td class="n">${vp(a.ava, a.tot)}</td><td class="n"><b>${brl(a.tot)}</b></td><td class="n">${pct(a.tot / tot)}</td><td class="n">${a.un ? num(a.un) : '-'}</td><td class="n">${a.kg ? num(a.kg, 1) : '-'}</td><td class="n">${a.kg ? brl(a.vkg / a.kg) : '-'}</td></tr>`;
  return h + `<tr class="tot"><td>TOTAL</td><td class="n">${brl(ven)}</td><td class="n">${brl(ava)}</td><td class="n">${brl(tot)}</td><td class="n">100%</td><td class="n">${num(un)}</td><td class="n">${num(kg, 1)}</td><td class="n">${brl(kg ? vkg / kg : 0)}</td></tr></table>` +
    ler('<b>O que tem em cada grupo:</b> ' + items.map(([k]) => `<b>${esc(k)}</b> = ${k === 'Outros' ? (mix === 'Açougue e Peixaria' ? 'despesas e equipamentos do açougue' : 'sucos, massas frescas, patês, conservas e culinária japonesa') : SEG_DESC[k] || ''}`).join('; ') + '. <b>% do setor</b> = quanto cada tipo de produto é da perda do setor. <b>Unidades</b> e <b>Quilos</b> = quantidade perdida. <b>R$ por kg</b> = custo médio de cada quilo perdido.');
}

// Top N vencidos e Top N avariados de um setor — ou de um grupo do setor (seg) —, na mesma folha
export function secTopSetor(c, mix, n = 20, seg = null) {
  const cons = consolidate(c.rows.filter(x => x.mix === mix && (!seg || x.seg === seg))), tot = cons.reduce((t, a) => t + a.tot, 0);
  const onde = seg ? 'do grupo' : 'do setor', gcol = !seg;
  const tb = (key, qk) => {
    const lst = cons.filter(a => a[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, n), st = cons.reduce((t, a) => t + a[key], 0), top = lst.reduce((t, a) => t + a[key], 0);
    let h = `<table class="topset"><colgroup><col style="width:4%"><col style="width:${gcol ? 42 : 64}%">${gcol ? '<col style="width:22%">' : ''}<col style="width:12%"><col style="width:11%"><col style="width:9%"></colgroup><tr><th>#</th><th>Produto</th>${gcol ? '<th>Grupo</th>' : ''}<th class="n">Quanto perdeu</th><th class="n">Valor</th><th class="n">% ${onde}</th></tr>`;
    lst.forEach((a, i) => { h += `<tr><td>${i + 1}</td><td>${esc(a.desc)}</td>${gcol ? `<td>${esc(a.seg || '')}</td>` : ''}<td class="n">${num(a[qk], a.unit === 'kg' ? 1 : 0)} ${u(a.unit)}</td><td class="n"><b>${brl(a[key])}</b></td><td class="n">${pct(a[key] / tot)}</td></tr>`; });
    if (!lst.length) return h + `<tr><td colspan="${gcol ? 6 : 5}" class="small">Nenhum produto ${key === 'ven' ? 'vencido' : 'avariado'} ${onde} no período.</td></tr></table>`;
    return h + `<tr class="tot"><td colspan="${gcol ? 4 : 3}">${lst.length === 1 ? 'Este produto é' : `Estes ${lst.length} somam`} ${pct(top / (st || 1))} de todo o ${key === 'ven' ? 'vencido' : 'avariado'} ${onde}</td><td class="n">${brl(top)}</td><td class="n">${pct(top / tot)}</td></tr></table>`;
  };
  const ven = cons.reduce((t, a) => t + a.ven, 0), ava = cons.reduce((t, a) => t + a.ava, 0);
  const kp = seg ? '<div class="kpis">' + kpi(`Perda ${onde}`, brl(tot, 0), `${pct(tot / (c.rows.filter(x => x.mix === mix).reduce((t, x) => t + x.valor, 0) || 1))} de ${esc(mix)}`) +
    kpi('Vencido', brl(ven, 0), pct(ven / (tot || 1)) + ` ${onde}`, 'dark') + kpi('Avariado', brl(ava, 0), pct(ava / (tot || 1)) + ` ${onde}`) + kpi('Produtos com perda', num(cons.length), '', 'dark') + '</div>' +
    (SEG_DESC[seg] && seg !== 'Outros' ? `<div class="note"><b>O que tem neste grupo:</b> ${SEG_DESC[seg]}.</div>` : '') : '';
  return kp + `<h2>Top ${n} que mais <u>venceram</u> (passaram da validade)</h2>${tb('ven', 'qv')}<h2>Top ${n} que mais <u>estragaram</u> (avariados)</h2>${tb('ava', 'qa')}` +
    ler(`os produtos ${onde} que mais deram prejuízo, do maior para o menor.${gcol ? ' <b>Grupo</b> = tipo de produto (o mesmo da página anterior).' : ''} <b>Quanto perdeu</b> = quantidade (${u('kg')} quilos ou ${u('un')} unidades). <b>% ${onde}</b> = quanto o produto é de toda a perda ${onde}. A última linha mostra quanto esses produtos somam do vencido (ou do avariado) ${onde} — é neles que vale agir primeiro.`);
}
// uma folha de Top 20 para cada grupo do setor, do grupo que mais perdeu para o que menos perdeu
export function pagesTopGrupos(c, mix, hdr) {
  return group(c.rows.filter(x => x.mix === mix), 'seg').filter(([, a]) => a.tot > 0).map(([seg]) => hdr(`${mix.split(' e ')[0]} — Top 20 por grupo ¦ ${seg}`) + secTopSetor(c, mix, 20, seg));
}

export function tblItems(items, o = {}) {
  const aj = items.some(a => a.aju > 0);
  let h = `<table><tr><th>#</th><th>Produto</th>${o.mix !== false ? '<th>Setor</th>' : ''}<th class="n">Quanto perdeu</th><th class="n">Vencido</th><th class="n">Avariado</th>${aj ? '<th class="n">Ajuste</th>' : ''}<th class="n">Total</th>${o.total ? '<th class="n">% do total</th>' : ''}<th class="n">Vezes</th></tr>`;
  items.forEach((a, i) => { h += `<tr><td>${(o.start || 1) + i}</td><td>${esc(a.desc)}</td>${o.mix !== false ? `<td>${esc(a.mix)}</td>` : ''}<td class="n">${num(a.q, a.unit === 'kg' ? 1 : 0)} ${u(a.unit)}</td>
    <td class="n">${a.ven ? brl(a.ven) : '-'}</td><td class="n">${a.ava ? brl(a.ava) : '-'}</td>${aj ? `<td class="n">${a.aju ? brl(a.aju) : '-'}</td>` : ''}<td class="n"><b>${brl(a.tot)}</b></td>${o.total ? `<td class="n">${pct(a.tot / o.total)}</td>` : ''}<td class="n">${a.n}</td></tr>`; });
  return h + '</table>';
}

export function tblTipo(cons, key, unit, n = 12) {
  const lst = cons.filter(a => a[key] > 0 && a.unit === unit).sort((a, b) => b[key] - a[key]).slice(0, n);
  let h = '<table><tr><th>#</th><th>Produto</th><th>Setor</th><th class="n">Quanto perdeu</th><th class="n">Valor</th></tr>';
  lst.forEach((a, i) => { const q = key === 'ven' ? a.qv : key === 'aju' ? a.qj : a.qa; h += `<tr><td>${i + 1}</td><td>${esc(a.desc)}</td><td>${esc(a.mix)}</td><td class="n">${num(q, unit === 'kg' ? 1 : 0)} ${u(unit)}</td><td class="n"><b>${brl(a[key])}</b></td></tr>`; });
  if (!lst.length) h += '<tr><td colspan="5" class="small">Nenhum produto neste grupo no mês.</td></tr>';
  return h + '</table>';
}

export function secTop(c) {
  const p = pareto(c.cons);
  return `<div class="big">Poucos produtos causam quase toda a perda: <b>${p.k80}</b> produtos, de ${num(c.cons.length)}, somam <b>80%</b> de tudo o que perdemos. É neles que vale agir primeiro.</div>` +
    p.svg + ler('a linha verde soma a perda dos produtos, começando pelo que mais perdeu. Onde ela cruza a linha tracejada de 80% está a quantidade de produtos que concentra a maior parte da perda.') +
    `<h2>Top 20 produtos do ${c.per || 'mês'}</h2>` + tblItems(c.cons.slice(0, 20), { total: c.tot }) +
    ler(`a tabela mostra os 20 produtos que mais deram prejuízo, somando vencido e avariado. <b>Quanto perdeu</b> = quantidade (${u('kg')} quilos ou ${u('un')} unidades). <b>% do total</b> = quanto o produto é de toda a perda. <b>Vezes</b> = quantas vezes ele foi recolhido no ${c.per || 'mês'}.`);
}

export const lerUnit = unit => ler(unit === 'kg'
  ? 'aqui estão só os produtos <b>de quilo</b> (pesados na balança, como carnes, frios fatiados e queijos). A primeira tabela mostra os que mais <b>venceram</b>; a segunda, os que mais <b>estragaram</b>. <b>Quanto perdeu</b> está em quilos; <b>Valor</b> é o custo em reais.'
  : 'aqui estão só os produtos <b>de unidade</b> (contados um a um, como iogurtes, bebidas e pacotes). A primeira tabela mostra os que mais <b>venceram</b>; a segunda, os que mais <b>estragaram</b>. <b>Quanto perdeu</b> está em unidades; <b>Valor</b> é o custo em reais.');
export const secUnit = (c, unit) => `<h2>Os que mais <u>venceram</u> (passaram da validade)</h2>${tblTipo(c.cons, 'ven', unit)}<h2>Os que mais <u>estragaram</u> (avariados)</h2>${tblTipo(c.cons, 'ava', unit)}${c.cons.some(a => a.aju > 0 && a.unit === unit) ? `<h2>Ajustes de estoque (sobras e perdas da padaria e das flores)</h2>${tblTipo(c.cons, 'aju', unit)}` : ''}${lerUnit(unit)}`;

export function secRepetidos(c) {
  const both = c.cons.filter(a => a.ven > 0 && a.ava > 0).slice(0, 15);
  const freq = c.cons.filter(a => a.n >= 3).sort((a, b) => b.tot - a.tot).slice(0, 15);
  return '<h2>Venceram e também estragaram no mesmo mês</h2>' + (both.length ? tblItems(both) : '<div class="small">Nenhum.</div>') +
    ler('produto que aparece nos dois lados pode estar sendo pedido demais (vence) e também mal armazenado ou manuseado (estraga).') +
    '<h2>Recolhidos 3 vezes ou mais — do que mais perdeu para o que menos perdeu</h2>' + (freq.length ? tblItems(freq) : '<div class="small">Nenhum.</div>') +
    ler('"Vezes" é quantas vezes o produto foi recolhido. Produto que volta sempre é candidato a reduzir pedido ou mudar a exposição.');
}

export function secEvolucao(c) {
  const dias = {}; c.rows.forEach(x => { const d = dias[x.data] ||= { ven: 0, ava: 0, aju: 0 }; d[x.tipo === 'VENCIDO' ? 'ven' : x.tipo === 'AJUSTE' ? 'aju' : 'ava'] += x.valor; });
  const ks = Object.keys(dias).sort();
  if (ks.length < 2) return '';
  const ser = ks.map(k => ({ label: k.slice(8, 10) + '/' + k.slice(5, 7), ...dias[k] }));
  const dow = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], sem = dow.map(l => ({ label: l, ven: 0, ava: 0, aju: 0 }));
  ks.forEach(k => { const d = new Date(k + 'T12:00:00').getDay(); sem[d].ven += dias[k].ven; sem[d].ava += dias[k].ava; sem[d].aju += dias[k].aju; });
  return '<h2>Perda dia a dia</h2>' + columns(ser, { fmt: v => num(v / 1000, 1) + 'k' }) + ler('cada coluna é um dia em que o relatório foi enviado, <b>na ordem do calendário</b> (para ver a evolução). Preto = venceu, verde = estragou. O número em cima é o total do dia, em milhares de reais (k = mil).') +
    '<h2>Por dia da semana — do que mais perdeu para o que menos perdeu</h2>' + columns(sem.filter(d => d.ven + d.ava + d.aju > 0).sort((a, b) => (b.ven + b.ava + b.aju) - (a.ven + a.ava + a.aju)), { height: 190 }) + ler('soma da perda de cada dia da semana no mês, do dia que mais perdeu para o que menos perdeu. Ajuda a ver em que dias a perda costuma ser maior.');
}

export function secVenda(c) {
  if (!c.vendas) return '<div class="note"><b>Aguardando as vendas do mês.</b> Quando as vendas forem enviadas (aba Importar), esta parte mostra, setor por setor, quanto perdemos de cada R$ 100 vendidos, com a meta e um sinal de cor: <span class="sem" style="background:#3BB072"></span>dentro da meta, <span class="sem" style="background:#F2B705"></span>atenção, <span class="sem" style="background:#D64545"></span>acima da meta.</div>';
  const k = kpiVenda(c.rows, c.vendas);
  let h = `<div class="big">${c.vendaNota ? c.vendaNota + ' ' : ''}Em ${c.mesNome.toLowerCase()} vendemos <b>${brl(k.vt, 0)}</b> e perdemos <b>${brl(k.pt, 0)}</b>: de cada <b>R$ 100</b> vendidos, perdemos <b>R$ ${num(k.pt / k.vt * 100, 2)}</b> (meta: até R$ ${num(MEDIA_LOJA * QUEBRA, 2)}). A perda consumiu <b>${pct(k.pt / k.lt)}</b> do lucro bruto da loja (${brl(k.lt, 0)}).</div>`;
  h += '<h2>De cada R$ 100 vendidos, quanto cada setor perdeu</h2>' + metaBars(k.linhas) +
    ler('cada barra mostra quanto o setor perdeu para cada R$ 100 que vendeu. O tracinho preto é a meta. Barra <b>verde</b> = dentro da meta; <b>amarela</b> = um pouco acima; <b>vermelha</b> = acima da meta. Setores sem registro de perda neste controle (ex.: Hortifruti) não aparecem no gráfico.');
  return h;
}

export function secVendaTabela(c) {
  if (!c.vendas) return '';
  const k = kpiVenda(c.rows, c.vendas);
  let h = `<h2>Tabela de perda x venda — ${esc(c.vendas.periodo)}</h2><table><tr><th>Setor</th><th class="n">Vendemos</th><th class="n">Lucro bruto</th><th class="n">Perdemos</th><th class="n">De cada R$ 100<br>vendidos, perdemos</th><th class="n">Meta</th><th>Sinal</th><th class="n">Lucro consumido<br>pela perda<br>do lucro</th></tr>`;
  for (const l of [...k.linhas].sort((a, b) => b.idx - a.idx)) h += `<tr><td><b>${l.nome}</b></td><td class="n">${brl(l.v, 0)}</td><td class="n">${brl(l.lb, 0)}</td><td class="n">${brl(l.p, 0)}</td><td class="n"><b>R$ ${num(l.idx * 100, 2)}</b></td><td class="n">R$ ${num(l.meta * 100, 2)}</td><td><span class="sem" style="background:${l.st[0]}"></span>${l.st[1]}</td><td class="n"><b>${pct(l.lb ? l.p / l.lb : 0)}</b></td></tr>`;
  return h + `<tr class="tot"><td>LOJA (todos os setores)</td><td class="n">${brl(k.vt, 0)}</td><td class="n">${brl(k.lt, 0)}</td><td class="n">${brl(k.pt, 0)}</td><td class="n">R$ ${num(k.pt / k.vt * 100, 2)}</td><td class="n">R$ ${num(MEDIA_LOJA * QUEBRA, 2)}</td><td></td><td class="n">${pct(k.pt / k.lt)}</td></tr></table>` +
    ler('"Lucro bruto" é o que sobra da venda depois de pagar o produto. "Lucro consumido pela perda" mostra quanto desse lucro foi embora com a perda. Vendas e lucro: relatório Rentabilidade de Vendas do sistema; perda a preço de custo.');
}

export function secMetas() {
  let h = '<h2>Metas por setor</h2><table><tr><th>Setor</th><th class="n">Média do mercado (todas as perdas)</th><th class="n">Nossa meta (vencido + avariado)</th><th class="n">Em reais: de cada R$ 100 vendidos, perder no máximo</th></tr>';
  for (const [nome, , media] of [...REF].sort((a, b) => b[2] - a[2])) h += `<tr><td>${nome}</td><td class="n">${num(media, 2)}%</td><td class="n"><b>${num(media * QUEBRA, 2)}%</b></td><td class="n">R$ ${num(media * QUEBRA, 2)}</td></tr>`;
  return h + `<tr class="tot"><td>Loja</td><td class="n">${num(MEDIA_LOJA, 2)}%</td><td class="n">${num(MEDIA_LOJA * QUEBRA, 2)}%</td><td class="n">R$ ${num(MEDIA_LOJA * QUEBRA, 2)}</td></tr></table>` +
    ler('a "média do mercado" é a perda média dos supermercados do Brasil (ABRAS). Ela inclui furtos e erros de estoque; como aqui só contamos vencidos e avariados, a nossa meta é 62% dessa média — a parte das perdas que vem de vencidos e avariados (ABRAS, dados de 2025).');
}

// --------- documento para impressão / PDF ---------
const header = (t, sub, tag) => `<div class="hd"><img src="img/logo.png?v=2"><div><h1>§§${esc(t)}§§</h1><div class="sub">${esc(sub)}</div></div><div class="tag">${tag}</div></div>`;
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const DESC = {
  'Resumo do mês': 'quanto a loja perdeu, quanto venceu e quanto estragou, e o que fazer primeiro',
  'Onde perdemos mais': 'ranking dos 12 setores que mais perderam', 'Onde perdemos mais no ano': 'ranking dos setores que mais perderam no ano',
  'Todos os setores': 'tabela completa, do setor que mais perdeu ao que menos perdeu', 'Todos os setores no ano': 'tabela completa do ano, do setor que mais perdeu ao que menos perdeu',
  'Setores menores': 'os demais setores comparados entre si (sem Açougue, Frios e Pães)',
  'Açougue e Peixaria': 'aberto por tipo de produto, com quilos e R$ por kg', 'Frios e Laticínios': 'aberto por tipo de produto, com quilos e R$ por kg',
  'Açougue e Peixaria — Top 20 produtos': 'os 20 produtos do açougue que mais venceram e os 20 que mais estragaram',
  'Frios e Laticínios — Top 20 produtos': 'os 20 produtos dos frios que mais venceram e os 20 que mais estragaram',
  'Top 20 produtos': 'os 20 produtos do setor que mais venceram e os 20 que mais estragaram',
  'Perda dia a dia': 'a perda de cada dia e os dias da semana que mais perdem',
  'Produtos que mais deram perda': 'os 20 maiores e quantos produtos fazem 80% da perda', 'Produtos que mais deram perda no ano': 'os 20 maiores do ano e quantos fazem 80% da perda',
  'Produtos por quilo (kg)': 'os que mais passaram da validade e os que mais estragaram, pesados na balança', 'Produtos por unidade (un)': 'os que mais passaram da validade e os que mais estragaram, contados um a um',
  'Produtos que se repetem': 'os que venceram e estragaram no mesmo mês e os recolhidos muitas vezes', 'Produtos que se repetem todo mês': 'os que deram perda em quase todos os meses',
  'Perda x Venda': 'de cada R$ 100 vendidos, quanto cada setor perdeu, com o sinal da meta', 'Perda x Venda no ano': 'de cada R$ 100 vendidos no ano, quanto cada setor perdeu',
  'Perda x Venda e metas': 'tabela de venda, lucro, perda e meta de cada setor', 'Metas': 'o máximo de perda aceitável para cada setor',
  'Perdas do ano': 'total do ano, média por mês e o ranking dos meses', 'Mês a mês': 'evolução, tabela de cada mês com total e média, e o que fazer',
  'Setores mês a mês': 'cada setor em cada mês, em mil reais', 'Gerentes e encarregados': 'quanto cada responsável perdeu no ano',
  'O que fazer agora': 'os produtos para atacar primeiro e o tipo de ação',
  'Resumo': 'quanto o setor perdeu, quanto venceu e quanto estragou, e o peso dele na loja',
  'Lista completa — produtos por quilo (kg)': 'todos os produtos pesados na balança com perda no mês, do maior para o menor',
  'Lista completa — produtos por unidade (un)': 'todos os produtos contados um a um com perda no mês, do maior para o menor',
  'Como ler este relatório': 'o significado das cores, dos símbolos e das palavras usadas',
};
function doc(pages, label, title, capa = {}) {
  // numera as partes (páginas seguidas com o mesmo título são a mesma parte) e monta o sumário
  // título "Parte ¦ Subparte": várias folhas viram uma só parte do sumário, numeradas 7.1, 7.2…
  const secs = []; let last = null, k = 0;
  pages = pages.map((p, i) => p.replace(/§§(.*?)§§/, (_, tt) => {
    const [t, sub] = tt.split(' ¦ ');
    if (t !== last) { secs.push({ t, pg: i + 2, subs: [] }); last = t; k = 0; }
    if (sub) { secs.at(-1).subs.push(sub); return `${secs.length}.${++k}. ${sub}<span style="font-weight:600;opacity:.7"> · ${t}</span>`; }
    return `${secs.length}. ${t}`;
  }));
  const sum = `<div class="hd"><img src="img/logo.png?v=2"><div><h1>${esc(capa.titulo || title)}</h1><div class="sub">${esc(capa.sub || label)}</div></div><div class="tag">${capa.tag || ''}</div></div>
    <h2 style="font-size:16px;margin-top:4mm">Sumário</h2><table class="sumario"><tr><th style="width:9%">Nº</th><th>Parte</th><th>O que mostra</th><th class="n" style="width:11%">Página</th></tr>
    ${secs.map((s, i) => `<tr><td><b>${i + 1}</b></td><td><b>${s.t}</b></td><td>${s.subs.length ? `Top 20 vencidos e avariados de cada grupo, uma folha por grupo: ${s.subs.map((x, j) => `${i + 1}.${j + 1} ${x}`).join(' · ')}` : cap(DESC[s.t.replace(/^Perdas do ano \d+$/, 'Perdas do ano')] || DESC[s.t.split(' · ')[0]] || '')}</td><td class="n"><b>${s.pg}</b></td></tr>`).join('')}</table>
    <div class="ler"><b>Como usar:</b> cada parte do relatório tem um número (ele aparece no título de cada página). Em todos os gráficos e tabelas, a ordem é sempre <b>do que mais perdeu para o que menos perdeu</b> — só a evolução no tempo segue a ordem do calendário. Embaixo de cada gráfico e tabela há um quadro <b>"Como ler"</b>, e a última parte explica todas as cores e palavras.</div>
    ${secLegenda()}`;
  pages = [sum, ...pages];
  const body = pages.map((p, i) => `<div class="page">${p}<div class="foot"><span>SuperVille · Controladoria · ${esc(label)}</span><span>Página ${i + 1}</span></div></div>`).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title><base href="${location.href.replace(/[^/]*$/, '')}"><link rel="stylesheet" href="css/report.css"></head>
  <body><div class="toolbar"><button onclick="window.print()">Salvar em PDF / Imprimir</button><span>Na janela de impressão, escolha "Salvar como PDF" e ative "Gráficos de fundo".</span></div>${body}</body></html>`;
}
const today = () => new Date().toLocaleDateString('pt-BR');

export function reportGeral(c) {
  const tag = `FECHAMENTO DE PERDAS<br><span>Gerado em ${today()}</span>`, sub = `${c.label} · ${LOJA.nome}`;
  const P = [];
  P.push(header('Resumo do mês', sub, tag) + secResumo(c) + secAcoes(c));
  P.push(header('Onde perdemos mais', sub, tag) + secRanking(c));
  P.push(header('Todos os setores', sub, tag) + secTabela(c));
  P.push(header('Setores menores', sub, tag) + secDemais(c));
  for (const mix of ['Açougue e Peixaria', 'Frios e Laticínios']) { const i = mixInfo(mix); P.push(header(mix, `${c.label} · Encarregado: ${i.enc} · Gerente: ${i.ger}`, tag) + secSeg(c, mix)); P.push(header(`${mix} — Top 20 produtos`, `${c.label} · Encarregado: ${i.enc} · Gerente: ${i.ger}`, tag) + secTopSetor(c, mix)); P.push(...pagesTopGrupos(c, mix, t => header(t, `${c.label} · Encarregado: ${i.enc} · Gerente: ${i.ger}`, tag))); }
  const ev = secEvolucao(c); if (ev) P.push(header('Perda dia a dia', sub, tag) + ev);
  P.push(header('Produtos que mais deram perda', `${c.label} · todos juntos (quilo e unidade)`, tag) + secTop(c));
  for (const [unit, nome] of [['kg', 'por quilo (kg)'], ['un', 'por unidade (un)']]) {
    const lst = c.cons.filter(a => a.unit === unit), tu = lst.reduce((s, a) => s + a.tot, 0);
    P.push(header(`Produtos ${nome}`, `${c.label} · ${num(lst.length)} produtos · ${brl(tu, 0)} (${pct(tu / c.tot)} da perda)`, tag) + secUnit(c, unit));
  }
  P.push(header('Produtos que se repetem', `${c.label} · sinais de problema no pedido, na exposição ou no manuseio`, tag) + secRepetidos(c));
  if (c.vendas) { P.push(header('Perda x Venda', sub, tag) + secVenda(c)); P.push(header('Perda x Venda e metas', sub, tag) + secVendaTabela(c)); P.push(header('Metas', sub, tag) + secMetas()); }
  else P.push(header('Perda x Venda e metas', sub, tag) + secVenda(c) + secMetas());
  P.push(header('Como ler este relatório', sub, tag) + secLegenda() + secGlossario());
  return doc(P, `Fechamento de Perdas ${c.label}`, `Fechamento de Perdas ${c.label}`, { titulo: 'Fechamento de Perdas', sub, tag });
}

export function reportSetor(c, key, val, titulo) {
  const rr = c.rows.filter(x => x[key] === val), cs = ctxOf(rr, c.mes, null);
  const enc = [...new Set(rr.map(x => x.enc))].join(', '), ger = [...new Set(rr.map(x => x.ger))].join(', ');
  const tag = `RELATÓRIO DO SETOR<br><span>Gerado em ${today()}</span>`, sub = `${c.label} · Loja 1 · Encarregado: ${enc} · Gerente: ${ger}`;
  const P = [];
  let p1 = header(`Resumo · ${titulo}`, sub, tag);
  if (key === 'mix' && (val === 'Açougue e Peixaria' || val === 'Frios e Laticínios')) p1 += secSeg(c, val);
  else {
    p1 += '<div class="kpis">' + kpi('Perda', brl(cs.tot, 0), `${pct(cs.tot / c.tot)} da loja`, 'red') + kpi('Vencido', brl(cs.ven, 0), pct(cs.ven / cs.tot), 'dark') +
      kpi('Avariado', brl(cs.ava, 0), pct(cs.ava / cs.tot)) + kpi('Por quilo', num(cs.kg, 1) + ' kg') + kpi('Por unidade', num(cs.un) + ' un', '', 'dark') + '</div>';
    const g = key === 'mix' ? group(rr.map(x => ({ ...x, sec: x.cod.split('/').slice(0, 2).join('/') || '—' })), 'sec') : group(rr, 'mix');
    p1 += `<h2>${key === 'mix' ? 'Por grupo de produto (departamento/seção do sistema)' : 'Por setor'}</h2>` + hbar(g.slice(0, 12), cs.tot) + ler('preto = venceu, verde = estragou; % dentro da barra = divisão entre os dois; no fim, o valor e a % do total.');
  }
  const seg = key === 'mix' && (val === 'Açougue e Peixaria' || val === 'Frios e Laticínios');
  if (!seg) p1 += `<div class="big">De cada <b>R$ 100</b> perdidos aqui, <b>R$ ${num(cs.ven / cs.tot * 100)}</b> venceram e <b>R$ ${num(cs.ava / cs.tot * 100)}</b> estragaram. Isso responde por <b>${pct(cs.tot / c.tot)}</b> de toda a perda da loja.</div>`;
  P.push(p1);
  if (seg) {   // Açougue e Frios: resumo, Top 20 do setor e Top 20 de cada grupo; no fim, as legendas
    P.push(header(`Top 20 produtos · ${titulo}`, sub, tag) + secTopSetor(c, val));
    P.push(...pagesTopGrupos(c, val, t => header(t, sub, tag)));
    P.push(header('Como ler este relatório', `${c.label} · ${titulo}`, tag) + secLegenda() + secGlossario());
    return { html: doc(P, `${titulo} · ${c.label}`, `${titulo} ${c.label}`, { titulo, sub, tag }), rows: rr, cons: cs.cons };
  }
  P.push(header('O que fazer agora', `${c.label} · ${titulo}`, tag) + secAcoes(c, rr));
  for (const [unit, nome] of [['kg', 'por quilo (kg)'], ['un', 'por unidade (un)']]) {
    if (!cs.cons.some(a => a.unit === unit)) continue;
    P.push(header(`Produtos ${nome}`, `${c.label} · ${titulo}`, tag) + `<h2>Os que mais venceram (passaram da validade) — ${nome}</h2>${tblTipo(cs.cons, 'ven', unit, 10)}<h2>Os que mais estragaram — ${nome}</h2>${tblTipo(cs.cons, 'ava', unit, 10)}${lerUnit(unit)}`);
  }
  const CH = 30;
  for (const [unit, nome] of [['kg', 'por quilo (kg)'], ['un', 'por unidade (un)']]) {
    const lst = cs.cons.filter(a => a.unit === unit), tu = lst.reduce((s, a) => s + a.tot, 0);
    for (let i = 0; i < lst.length; i += CH) {
      let p = header(`Lista completa — produtos ${nome}`, `${c.label} · ${titulo} · ${lst.length} produtos · parte ${i / CH + 1}`, tag) + tblItems(lst.slice(i, i + CH), { mix: key !== 'mix', start: i + 1, total: cs.tot });
      if (i + CH >= lst.length) p += `<table style="margin-top:4px"><tr class="tot"><td>TOTAL — produtos ${nome}</td><td class="n">${brl(tu)} · ${pct(tu / cs.tot)} do total</td></tr></table>`;
      p += ler(`lista de <b>todos</b> os produtos ${nome} com perda no mês, do que mais perdeu para o que menos perdeu. <b>Quanto perdeu</b> = quantidade; <b>Vencido</b> e <b>Avariado</b> = valor de cada tipo; <b>% do total</b> = peso do produto na perda deste relatório; <b>Vezes</b> = quantas vezes foi recolhido.`);
      P.push(p);
    }
  }
  P.push(header('Como ler este relatório', `${c.label} · ${titulo}`, tag) + secLegenda() + secGlossario());
  return { html: doc(P, `${titulo} · ${c.label}`, `${titulo} ${c.label}`, { titulo, sub, tag }), rows: rr, cons: cs.cons };
}


// ================= RELATÓRIO ANUAL =================
// A = { ano, rows, meses: {YYYY-MM: {ven, ava, venda, lucro}}, vendas (somadas dos meses com venda), mesesVenda: [...], fechado }
export function anualCtx(A) {
  const c = ctxOf(A.rows, `${A.ano}-12`, null);
  const ks = Object.keys(A.meses).sort();
  const comV = ks.filter(k => A.meses[k].venda);
  const rowsV = A.rows.filter(x => comV.includes(x.mes));
  Object.assign(c, { per: 'ano', mesNome: String(A.ano), label: String(A.ano), ano: A.ano, ks, comV, A });
  if (comV.length) {
    const dep = {};
    comV.forEach(k => (A.meses[k].deptos || []).forEach(d => { const x = dep[d.depto] ||= { depto: d.depto, nome: d.nome, custo: 0, venda: 0, lucro: 0 }; x.venda += d.venda; x.lucro += d.lucro; x.custo += d.custo || 0; }));
    const per = comV.length === ks.length ? `${MESES[+ks[0].slice(5)]} a ${MESES[+ks.at(-1).slice(5)]}/${A.ano}` : `${comV.map(k => MESES[+k.slice(5)].slice(0, 3)).join(', ')}/${A.ano}`;
    c.vendasAno = { periodo: per, deptos: Object.values(dep) };
    c.rowsV = rowsV;
  }
  return c;
}
const mesCurto = k => MESES[+k.slice(5)].slice(0, 3);
const META = () => MEDIA_LOJA * QUEBRA / 100;

export function secAnoResumo(c) {
  const A = c.A, ks = c.ks, tot = c.tot, med = tot / ks.length;
  const tm = ks.map(k => ({ k, t: (A.meses[k].ven + A.meses[k].ava + (A.meses[k].aju || 0)), v: A.meses[k].venda }));
  const pior = [...tm].sort((a, b) => b.t - a.t)[0], melhor = [...tm].sort((a, b) => a.t - b.t)[0];
  const vt = c.comV.reduce((s, k) => s + A.meses[k].venda, 0), pv = c.comV.reduce((s, k) => s + (A.meses[k].ven + A.meses[k].ava + (A.meses[k].aju || 0)), 0);
  const lt = c.comV.reduce((s, k) => s + (A.meses[k].lucro || 0), 0);
  let h = '<div class="kpis">' + kpi('Perda no ano', brl(tot, 0), `${ks.length} meses · ${num(c.rows.length)} registros`, 'red') +
    kpi('Média por mês', brl(med, 0), 'perda média de cada mês', 'dark') +
    kpi('De cada R$ 100 vendidos', vt ? 'R$ ' + num(pv / vt * 100, 2) : '-', vt ? `meta: até R$ ${num(META() * 100, 2)}` : 'aguardando vendas') +
    kpi('Vencido', brl(c.ven, 0), `${pct(c.ven / tot)} da perda`, 'dark') + kpi('Avariado', brl(c.ava, 0), `${pct(c.ava / tot)} da perda`) + '</div>';
  let frase = `Em ${c.ano} (${MESES[+ks[0].slice(5)].toLowerCase()} a ${MESES[+ks.at(-1).slice(5)].toLowerCase()}) a loja perdeu <b>${brl(tot, 0)}</b> em produtos — em média <b>${brl(med, 0)} por mês</b>. `;
  if (vt) frase += `Nos meses com venda registrada, de cada <b>R$ 100</b> vendidos, <b>R$ ${num(pv / vt * 100, 2)}</b> viraram perda (meta: até R$ ${num(META() * 100, 2)}), e a perda consumiu <b>${pct(pv / lt)}</b> do lucro bruto. `;
  if (!A.fechado && ks.length < 12) frase += `Se a média continuar, o ano fecha em cerca de <b>${brl(med * 12, 0)}</b>.`;
  h += `<div class="big">${frase}</div>`;
  h += `<h2>O mais importante do ano</h2><div class="hl"><ul>
    <li><b>Pior mês:</b> ${MESES[+pior.k.slice(5)]}, com ${brl(pior.t, 0)}${pior.v ? ` (R$ ${num(pior.t / pior.v * 100, 2)} a cada R$ 100 vendidos)` : ''}. <b>Melhor mês:</b> ${MESES[+melhor.k.slice(5)]}, com ${brl(melhor.t, 0)}${melhor.v ? ` (R$ ${num(melhor.t / melhor.v * 100, 2)})` : ''}.</li>
    <li><b>${esc(c.bymix[0][0])}</b> e <b>${esc(c.bymix[1][0])}</b> foram os setores que mais perderam no ano: juntos, <b>${pct((c.bymix[0][1].tot + c.bymix[1][1].tot) / tot, 0)}</b> de toda a perda.</li>
    <li>O produto que mais deu perda no ano foi <b>${esc(c.cons[0].desc)}</b>: ${brl(c.cons[0].tot)}.</li>
    <li>${num(c.cons.length)} produtos diferentes tiveram perda no ano.</li></ul></div>`;
  h += '<h2>Ranking dos meses — do que mais perdeu para o que menos perdeu</h2>' + hbar(ks.map(k => [MESES[+k.slice(5)], { ven: A.meses[k].ven, ava: A.meses[k].ava, aju: A.meses[k].aju || 0, tot: (A.meses[k].ven + A.meses[k].ava + (A.meses[k].aju || 0)), un: 0, kg: 0 }]).sort((a, b) => b[1].tot - a[1].tot), tot, { labelWidth: 110, qty: false, endfmt: t => `${brl(t, 0)} · ${pct(t / tot)} do ano` }) +
    ler('cada barra é um mês, do mês que mais perdeu para o que menos perdeu. A parte <b>preta</b> é o que venceu e a <b>verde</b> é o que estragou; no fim da barra, o valor do mês e quanto ele é do ano.');
  return h;
}

export function secAnoMeses(c) {
  const A = c.A, ks = c.ks, meta = META();
  let h = '<h2>Evolução no calendário</h2>' + columns(ks.map(k => ({ label: mesCurto(k), ven: A.meses[k].ven, ava: A.meses[k].ava, aju: A.meses[k].aju || 0 })), { height: 170 }) +
    ler('aqui os meses ficam <b>na ordem do calendário</b>, para ver se a perda está subindo ou caindo. Preto = venceu, verde = estragou; em cima, o total do mês em mil reais.');
  h += '<h2>Tabela mês a mês (ordem do calendário)</h2><table><tr><th>Mês</th><th class="n">Vencido</th><th class="n">Avariado e<br>ajuste de estoque</th><th class="n">Total</th><th class="n">Venda</th><th class="n">De cada R$ 100<br>vendidos, perdemos</th><th>Sinal</th><th class="n">Comparado ao<br>mês anterior</th></tr>';
  let tv = 0, ta = 0, vv = 0, pv = 0;
  ks.forEach((k, i) => {
    const m = A.meses[k], t = m.ven + m.ava + (m.aju || 0), prev = i ? (A.meses[ks[i - 1]].ven + A.meses[ks[i - 1]].ava + (A.meses[ks[i - 1]].aju || 0)) : 0, idx = m.venda ? t / m.venda : null;
    tv += m.ven; ta += m.ava + (m.aju || 0); if (m.venda) { vv += m.venda; pv += t; }
    const st = idx == null ? ['#BFBFBF', 'Sem venda'] : idx <= meta ? ['#3BB072', 'Dentro da meta'] : idx <= meta * 1.2 ? ['#F2B705', 'Atenção'] : ['#D64545', 'Acima da meta'];
    h += `<tr><td><b>${MESES[+k.slice(5)]}</b></td><td class="n">${brl(m.ven)}</td><td class="n">${brl(m.ava + (m.aju || 0))}</td><td class="n"><b>${brl(t)}</b></td><td class="n">${m.venda ? brl(m.venda, 0) : '-'}</td><td class="n"><b>${idx != null ? 'R$ ' + num(idx * 100, 2) : '-'}</b></td><td><span class="sem" style="background:${st[0]}"></span>${st[1]}</td><td class="n">${prev ? (t > prev ? '<span style="color:#D64545">▲ subiu ' : '<span style="color:#1E7B46">▼ caiu ') + pct(Math.abs(t / prev - 1), 0) + '</span>' : '-'}</td></tr>`;
  });
  const n = ks.length;
  h += `<tr class="tot"><td>TOTAL DO ANO</td><td class="n">${brl(tv)}</td><td class="n">${brl(ta)}</td><td class="n">${brl(tv + ta)}</td><td class="n">${vv ? brl(vv, 0) : '-'}</td><td class="n">${vv ? 'R$ ' + num(pv / vv * 100, 2) : '-'}</td><td></td><td></td></tr>
    <tr class="tot" style="background:#2a2a2a"><td>MÉDIA POR MÊS</td><td class="n">${brl(tv / n)}</td><td class="n">${brl(ta / n)}</td><td class="n">${brl((tv + ta) / n)}</td><td class="n">${vv ? brl(vv / c.comV.length, 0) : '-'}</td><td class="n">${vv ? 'R$ ' + num(pv / vv * 100, 2) : '-'}</td><td></td><td></td></tr></table>`;
  return h + ler(`cada linha é um mês. A coluna <b>De cada R$ 100 vendidos</b> mostra quantos reais viraram perda a cada R$ 100 que a loja vendeu naquele mês (meta da loja: até R$ ${num(meta * 100, 2)}). <b>Sinal</b>: verde = dentro da meta, amarelo = um pouco acima, vermelho = acima. <b>Comparado ao mês anterior</b>: ▲ vermelho = a perda subiu, ▼ verde = a perda caiu. A <b>média por mês</b> é o total do ano dividido pelos meses com dados.`);
}

export function secAnoSetorMes(c) {
  const A = c.A, ks = c.ks, top = c.bymix.slice(0, 16).map(([k]) => k);
  const m = {}; c.rows.forEach(x => { if (!top.includes(x.mix)) return; (m[x.mix] ||= {})[x.mes] = (m[x.mix][x.mes] || 0) + x.valor; });
  const f = v => v ? num(v / 1000, 1) : '-';
  let h = `<h2>Setores mês a mês (em mil reais)</h2><table style="font-size:7.8px"><tr><th>Setor</th>${ks.map(k => `<th class="n">${mesCurto(k)}</th>`).join('')}<th class="n">Total</th><th class="n">Média<br>/mês</th></tr>`;
  for (const k of top) { const r = m[k] || {}, t = ks.reduce((s, x) => s + (r[x] || 0), 0), mx = Math.max(...ks.map(x => r[x] || 0));
    h += `<tr><td><b>${esc(k)}</b></td>${ks.map(x => `<td class="n"${r[x] && r[x] === mx ? ' style="background:#FDECEC;font-weight:700"' : ''}>${f(r[x])}</td>`).join('')}<td class="n"><b>${f(t)}</b></td><td class="n">${f(t / ks.length)}</td></tr>`; }
  h += `<tr class="tot"><td>LOJA</td>${ks.map(k => `<td class="n">${f((A.meses[k].ven + A.meses[k].ava + (A.meses[k].aju || 0)))}</td>`).join('')}<td class="n">${f(c.tot)}</td><td class="n">${f(c.tot / ks.length)}</td></tr></table>`;
  return h + ler('cada linha é um setor e cada coluna um mês. Os valores estão em <b>mil reais</b> (ex.: 12,5 = R$ 12.500). A célula <b>vermelha</b> marca o pior mês de cada setor. <b>Média/mês</b> = total do setor no ano dividido pelos meses com dados.');
}

export function secAnoGerentes(c) {
  return `<h2>Perda do ano por gerente</h2>${hbar(c.byger, c.tot, { labelWidth: 150 })}` + ler('cada barra é um gerente, com todos os setores que ele acompanha. Preto = venceu, verde = estragou; no fim da barra, o valor do ano e quanto é da loja.') +
    `<h2>Perda do ano por encarregado</h2>${hbar(c.byenc, c.tot, { labelWidth: 150 })}` + ler('mesma leitura, agora por encarregado — quem cuida do setor no dia a dia.');
}

export function secAnoProdutosMeses(c) {
  const meses = {}; c.rows.forEach(x => { (meses[x.plu + '|' + x.desc] ||= new Set()).add(x.mes); });
  const lst = c.cons.map(a => ({ ...a, nm: (meses[a.plu + '|' + a.desc] || new Set()).size })).filter(a => a.nm >= Math.max(3, Math.ceil(c.ks.length * 0.6)))
    .sort((a, b) => b.tot - a.tot).slice(0, 20);
  let h = `<h2>Produtos que deram perda em quase todos os meses</h2><table><tr><th>#</th><th>Produto</th><th>Setor</th><th class="n">Meses com perda</th><th class="n">Vencido</th><th class="n">Avariado</th><th class="n">Total no ano</th></tr>`;
  lst.forEach((a, i) => h += `<tr><td>${i + 1}</td><td>${esc(a.desc)} ${u(a.unit)}</td><td>${esc(a.mix)}</td><td class="n"><b>${a.nm} de ${c.ks.length}</b></td><td class="n">${a.ven ? brl(a.ven) : '-'}</td><td class="n">${a.ava ? brl(a.ava) : '-'}</td><td class="n"><b>${brl(a.tot)}</b></td></tr>`);
  if (!lst.length) h += '<tr><td colspan="7" class="small">Nenhum produto se repetiu na maioria dos meses.</td></tr>';
  return h + '</table>' + ler('são produtos que deram perda mês após mês. Não é azar: é sinal de que o pedido, a exposição ou o cuidado com esse produto precisam mudar de vez.');
}

export function reportAnual(A) {
  const c = anualCtx(A);
  const tag = `RELATÓRIO ANUAL${A.fechado ? ' · ANO FECHADO' : ''}<br><span>Gerado em ${today()}</span>`, sub = `${c.ano} · ${c.ks.length} meses · ${LOJA.nome}`;
  const P = [];
  P.push(header('Perdas do ano', sub, tag) + secAnoResumo(c));
  P.push(header('Mês a mês', sub, tag) + secAnoMeses(c) + secAcoes(c));
  P.push(header('Onde perdemos mais no ano', sub, tag) + secRanking(c));
  P.push(header('Setores mês a mês', sub, tag) + secAnoSetorMes(c));
  P.push(header('Todos os setores no ano', sub, tag) + secTabela(c));
  P.push(header('Gerentes e encarregados', sub, tag) + secAnoGerentes(c));
  for (const mix of ['Açougue e Peixaria', 'Frios e Laticínios']) { const i = mixInfo(mix); P.push(header(mix, `${c.ano} · Encarregado: ${i.enc} · Gerente: ${i.ger}`, tag) + secSeg(c, mix)); P.push(header(`${mix} — Top 20 produtos`, `${c.ano} · Encarregado: ${i.enc} · Gerente: ${i.ger}`, tag) + secTopSetor(c, mix)); P.push(...pagesTopGrupos(c, mix, t => header(t, `${c.ano} · Encarregado: ${i.enc} · Gerente: ${i.ger}`, tag))); }
  P.push(header('Produtos que mais deram perda no ano', `${c.ano} · todos juntos (quilo e unidade)`, tag) + secTop(c));
  P.push(header('Produtos que se repetem todo mês', sub, tag) + secAnoProdutosMeses(c));
  for (const [unit, nome] of [['kg', 'por quilo (kg)'], ['un', 'por unidade (un)']]) {
    const lst = c.cons.filter(a => a.unit === unit), tu = lst.reduce((s, a) => s + a.tot, 0);
    P.push(header(`Produtos ${nome}`, `${c.ano} · ${num(lst.length)} produtos · ${brl(tu, 0)} (${pct(tu / c.tot)} da perda)`, tag) + secUnit(c, unit));
  }
  if (c.vendasAno) {
    const cv = ctxOf(c.rowsV, `${c.ano}-12`, c.vendasAno); cv.mesNome = c.vendasAno.periodo; cv.per = 'ano';
    cv.vendaNota = c.comV.length < c.ks.length ? `<span style="color:#F2B705">Considera só os meses com venda importada (${c.comV.map(mesCurto).join(', ')}).</span><br>` : '';
    P.push(header('Perda x Venda no ano', sub, tag) + secVenda(cv)); P.push(header('Perda x Venda e metas', sub, tag) + secVendaTabela(cv) + secMetas());
  } else P.push(header('Metas', sub, tag) + secMetas());
  P.push(header('Como ler este relatório', sub, tag) + secLegenda() + secGlossario());
  return doc(P, `Relatório Anual de Perdas ${c.ano}`, `Relatório Anual de Perdas ${c.ano}`, { titulo: `Relatório Anual de Perdas · ${c.ano}`, sub, tag });
}
