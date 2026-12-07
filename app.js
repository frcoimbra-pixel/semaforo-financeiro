import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import * as L from './logic.js';
import { AJUDA, TERMO, RISCO, GUIA, CHECKLIST_DIA, CASOS, JORNADA } from './content.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const $app = document.getElementById('app');
const $topo = document.getElementById('topo');

const S = { session: null, perfil: null, admin: false, ref: { ...L.REFERENCIAS_PADRAO } };

// ---------- utilidades ----------
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const get = (o, path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
const set = (o, path, v) => { const ks = path.split('.'); let a = o; ks.slice(0, -1).forEach((k) => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }); a[ks.at(-1)] = v; };
const dataBR = (iso) => iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—';
const hoje = () => new Date().toISOString().slice(0, 10);
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
function erro(e) { console.error(e); toast('Erro: ' + (e?.message || e)); }
const pil = (cor, grav) => cor ? `<span class="pilula ${cor}">${esc(L.CORES[cor]?.nome || cor)}${grav ? ' ' + esc(grav) : ''}</span>` : '<span class="pilula cinza">sem cor</span>';

const nomeEnc = (id) => { if (String(id).startsWith('srv:')) { const s = (S.servicos || []).find((x) => 'srv:' + x.id === id); return s ? s.nome : 'Serviço removido'; } return L.ENCAMINHAMENTOS.find((e) => e.id === id)?.label || id; };

function modal(html, onMount) {
  const f = document.createElement('div');
  f.className = 'modal-fundo';
  f.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  f.addEventListener('click', (e) => { if (e.target === f) f.remove(); });
  document.body.appendChild(f);
  f.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', () => f.remove()));
  onMount && onMount(f);
  return f;
}
function confirmar(msg, ok = 'Confirmar') {
  return new Promise((res) => {
    const f = modal(`<p>${msg}</p><div class="acoes"><button class="btn perigo" data-ok>${esc(ok)}</button><button class="btn sec" data-fechar>Cancelar</button></div>`);
    f.querySelector('[data-ok]').onclick = () => { f.remove(); res(true); };
    f.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', () => res(false)));
  });
}

function radarSVG(vals = {}, comp = null) {
  const n = L.RODA.length, R = 120, cx = 170, cy = 160;
  const pt = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
  let g = '';
  for (const lv of [2, 4, 6, 8, 10]) g += `<polygon points="${L.RODA.map((_, i) => pt(i, lv).join(',')).join(' ')}" fill="none" stroke="#E4D8C6"/>`;
  L.RODA.forEach((r, i) => { const [x, y] = pt(i, 10); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#E4D8C6"/>`; const [lx, ly] = pt(i, 12.4); g += `<text x="${lx}" y="${ly}" font-size="10" text-anchor="middle" dominant-baseline="middle" fill="#6E635B">${esc(r.label.split(':')[0])}</text>`; });
  const poly = (v, cor, op) => `<polygon points="${L.RODA.map((r, i) => pt(i, Number(v?.[r.id] ?? 0)).join(',')).join(' ')}" fill="${cor}" fill-opacity="${op}" stroke="${cor}" stroke-width="2"/>`;
  if (comp) g += poly(comp, '#E9B949', 0.25);
  g += poly(vals, '#C8553D', 0.3);
  return `<div class="radar"><svg viewBox="-40 0 420 320" role="img" aria-label="Roda Financeira">${g}</svg>${comp ? '<p class="muted" style="text-align:center"><span style="color:#E9B949">■</span> antes · <span style="color:#C8553D">■</span> agora</p>' : ''}</div>`;
}

function semaforoHTML(cor, grav) {
  const c = L.CORES[cor];
  return `<div class="semaforo"><div class="poste">${['vermelho', 'amarelo', 'verde'].map((x) => `<div class="luz ${x} ${x === cor ? 'on' : ''}"></div>`).join('')}</div>
  <div class="desc"><h2 class="c-${cor}">${esc(c.nome.toUpperCase())} — ${esc(c.subtitulo)}</h2>${grav ? `<p><b>Gravidade:</b> ${esc(grav)}</p>` : ''}<p>${esc(c.significa)}</p><p class="diga">Pergunta que guia: "${esc(c.pergunta)}"</p></div></div>`;
}

// ---------- topo ----------
const ICONES = {
  inicio: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/>',
  guia: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M8 7h7"/>',
  painel: '<path d="M5 20V11"/><path d="M12 20V5"/><path d="M19 20v-6"/><path d="M3 20h18"/>',
  fichas: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/>',
  voluntarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2A5 5 0 0 1 21.5 19"/>',
  acomp: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  relatorio: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/>',
  servicos: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  mais: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
};
const ico = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[n]}</svg>`;
function itensMenu() {
  const inicio = { h: '#/', t: 'Início', i: 'inicio', m: (r) => r === '#/' || r === '' || /^#\/(ficha|treino|nova-senha)/.test(r) };
  const guia = { h: '#/guia', t: 'Guia', i: 'guia', m: (r) => r.startsWith('#/guia') };
  const sair = { h: '#/sair', t: 'Sair', i: 'sair', m: () => false };
  if (!S.admin) return { abas: [inicio, guia, sair], mais: [] };
  const painel = { h: '#/admin', t: 'Painel', i: 'painel', m: (r) => r === '#/admin' || r.startsWith('#/admin/config') };
  const fichas = { h: '#/admin/atendimentos', t: 'Fichas', i: 'fichas', m: (r) => r.startsWith('#/admin/atendimento') };
  const vol = { h: '#/admin/voluntarios', t: 'Voluntários', i: 'voluntarios', m: (r) => r.startsWith('#/admin/voluntarios') };
  const acomp = { h: '#/admin/acompanhamento', t: 'Acompanhamento', i: 'acomp', m: (r) => r.startsWith('#/admin/acompanhamento') };
  const rel = { h: '#/admin/relatorio', t: 'Relatório', i: 'relatorio', m: (r) => r.startsWith('#/admin/relatorio') };
  const srv = { h: '#/admin/servicos', t: 'Serviços', i: 'servicos', m: (r) => r.startsWith('#/admin/servicos') };
  return { abas: [inicio, painel, fichas, vol], mais: [acomp, rel, srv, guia, sair], todos: [inicio, painel, fichas, vol, acomp, rel, srv, guia, sair] };
}
function renderTopo() {
  document.getElementById('abas')?.remove();
  const logo = '<a class="logo" href="#/"><img src="icon.svg" alt="" width="34" height="34"><span>Semáforo Financeiro</span></a>';
  if (!S.session) { $topo.innerHTML = logo; return; }
  const r = location.hash || '#/';
  const menu = itensMenu();
  const todos = menu.todos || menu.abas;
  $topo.innerHTML = `${logo}<nav class="navtop">${todos.map((x) => `<a href="${x.h}" class="${x.m(r) ? 'ativo' : ''}">${ico(x.i)}<span>${x.t}</span></a>`).join('')}</nav>`;
  const maisAtivo = menu.mais.some((x) => x.m(r));
  const abas = document.createElement('nav');
  abas.id = 'abas'; abas.className = 'abas'; abas.setAttribute('aria-label', 'Menu');
  abas.innerHTML = menu.abas.map((x) => `<a href="${x.h}" class="${x.m(r) ? 'ativo' : ''}"><span class="ico">${ico(x.i)}</span>${x.t}</a>`).join('')
    + (menu.mais.length ? `<button type="button" class="${maisAtivo ? 'ativo' : ''}" id="btnmais"><span class="ico">${ico('mais')}</span>Mais</button>` : '');
  document.body.appendChild(abas);
  const bm = document.getElementById('btnmais');
  if (bm) bm.onclick = () => {
    const f = modal(`<h2>Mais opções</h2><div class="mais-lista">${menu.mais.map((x) => `<a href="${x.h}" class="${x.m(r) ? 'ativo' : ''}">${ico(x.i)}<span>${x.t}</span></a>`).join('')}</div><div class="acoes"><button class="btn sec" data-fechar>Fechar</button></div>`);
    f.querySelectorAll('.mais-lista a').forEach((a) => a.addEventListener('click', () => f.remove()));
  };
}


// ---------- autenticação ----------
async function carregarPerfil() {
  const uid = S.session.user.id;
  const [{ data: p }, { data: roles }] = await Promise.all([
    sb.from('profiles').select('*').eq('id', uid).maybeSingle(),
    sb.from('user_roles').select('role').eq('user_id', uid),
  ]);
  S.perfil = p;
  S.admin = (roles || []).some((r) => r.role === 'admin');
  const { data: cfg } = await sb.from('configuracoes').select('valor').eq('chave', 'referencias').maybeSingle();
  if (cfg?.valor) S.ref = { ...L.REFERENCIAS_PADRAO, ...cfg.valor };
  const { data: srv } = await sb.from('servicos').select('*').order('ordem').order('nome');
  S.servicos = srv || [];
}

function viewLogin(modo = 'entrar') {
  $app.innerHTML = `<div class="card" style="max-width:460px;margin:30px auto">
    <h1>${modo === 'entrar' ? 'Entrar' : 'Criar conta de voluntário(a)'}</h1>
    <p class="muted">Ficha de Diagnóstico Financeiro · Conta Delas</p>
    <form id="f">
      ${modo === 'criar' ? `<label class="campo"><span>Seu nome</span><input type="text" name="nome" required></label>
      <label class="campo"><span>Seu telefone</span><input type="tel" name="telefone"></label>` : ''}
      <label class="campo"><span>E-mail</span><input type="email" name="email" required autocomplete="email"></label>
      <label class="campo"><span>Senha</span><input type="password" name="senha" required minlength="6" autocomplete="${modo === 'entrar' ? 'current-password' : 'new-password'}"></label>
      <div class="acoes"><button class="btn" type="submit">${modo === 'entrar' ? 'Entrar' : 'Criar conta'}</button>
      <a class="btn sec" href="#/${modo === 'entrar' ? 'criar-conta' : 'login'}">${modo === 'entrar' ? 'Criar conta' : 'Já tenho conta'}</a></div>
      ${modo === 'entrar' ? '<p><a href="#/esqueci">Esqueci minha senha</a></p>' : '<p class="muted">Depois de criar a conta, a coordenação precisa liberar o seu acesso.</p>'}
    </form><div id="msg"></div></div>`;
  sb.rpc('existe_admin').then(({ data: temAdmin }) => {
    if (!temAdmin) return;
    if (modo === 'criar') { $app.innerHTML = '<div class="card" style="max-width:460px;margin:30px auto"><h1>Cadastro pela coordenação</h1><p>A conta de voluntário(a) é criada pela coordenação da ação. Peça o seu acesso a ela.</p><a class="btn" href="#/login">Voltar para entrar</a></div>'; return; }
    document.querySelector('a[href="#/criar-conta"]')?.remove();
    document.getElementById('f')?.insertAdjacentHTML('beforeend', '<p class="muted">Não tem acesso? A conta é criada pela coordenação da ação.</p>');
  });
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target));
    const msg = document.getElementById('msg');
    if (modo === 'entrar') {
      const { error } = await sb.auth.signInWithPassword({ email: fd.email, password: fd.senha });
      if (error) msg.innerHTML = `<p class="alerta">${esc(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message === 'Email not confirmed' ? 'Confirme o seu e-mail pelo link que enviamos antes de entrar.' : error.message)}</p>`;
    } else {
      const { data, error } = await sb.auth.signUp({ email: fd.email, password: fd.senha, options: { data: { nome: fd.nome, telefone: fd.telefone }, emailRedirectTo: location.origin + location.pathname } });
      if (error) msg.innerHTML = `<p class="alerta">${esc(error.message)}</p>`;
      else if (!data.session) msg.innerHTML = `<p class="info">Conta criada! Enviamos um link de confirmação para <b>${esc(fd.email)}</b>. Clique nele e depois entre aqui.</p>`;
    }
  };
}

function viewEsqueci() {
  $app.innerHTML = `<div class="card" style="max-width:460px;margin:30px auto"><h1>Recuperar senha</h1><p class="aviso"><b>Voluntário(a):</b> peça uma senha nova à coordenação da ação. Ela troca na hora, pelo app.</p><p class="muted">Coordenação: informe o seu e-mail para receber um link de troca de senha. O e-mail vem do Supabase, o serviço de login usado pelo app.</p>
  <form id="f"><label class="campo"><span>E-mail</span><input type="email" name="email" required></label>
  <div class="acoes"><button class="btn">Enviar link</button><a class="btn sec" href="#/login">Voltar</a></div></form><div id="msg"></div></div>`;
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get('email');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname + '#/nova-senha' });
    document.getElementById('msg').innerHTML = error ? `<p class="alerta">${esc(error.message)}</p>` : '<p class="info">Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.</p>';
  };
}

function viewNovaSenha() {
  $app.innerHTML = `<div class="card" style="max-width:460px;margin:30px auto"><h1>Nova senha</h1>
  <form id="f"><label class="campo"><span>Nova senha</span><input type="password" name="senha" minlength="6" required></label>
  <div class="acoes"><button class="btn">Salvar</button></div></form></div>`;
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password: new FormData(e.target).get('senha') });
    if (error) erro(error); else { toast('Senha alterada.'); location.hash = '#/'; }
  };
}

function viewPendente() {
  $app.innerHTML = `<div class="card" style="max-width:560px;margin:30px auto"><h1>Quase lá, ${esc(S.perfil?.nome || '')}!</h1>
  <p>Sua conta foi criada. A <b>coordenação da ação</b> precisa liberar o seu acesso antes do primeiro atendimento.</p>
  <p class="muted">Enquanto isso, você já pode ler o Guia do voluntário.</p>
  <div class="acoes"><a class="btn" href="#/guia">Abrir o Guia</a><button class="btn sec" id="rec">Já fui liberado(a)</button></div></div>`;
  document.getElementById('rec').onclick = async () => { await carregarPerfil(); rota(); };
}

// ---------- início do voluntário ----------
function chaveChecklist() { return 'checklist-' + (S.session?.user.id || '') + '-' + hoje(); }
async function viewInicio() {
  let marcados = {}; try { marcados = JSON.parse(localStorage.getItem(chaveChecklist()) || '{}'); } catch (e) { void e; }
  const bloco = (k, t, itens) => `<h4>${t}</h4>${itens.map((x, i) => `<label class="chk"><input type="checkbox" data-ck="${k}${i}" ${marcados[k + i] ? 'checked' : ''}> ${esc(x)}</label>`).join('')}`;
  $app.innerHTML = `<h1>Olá, ${esc(S.perfil?.nome?.split(' ')[0] || 'voluntário(a)')}!</h1>
  <div class="acoes" style="margin-bottom:16px"><button class="btn" id="novo">+ Novo atendimento</button><a class="btn sec" href="#/treino">Treinar em dupla</a><a class="btn sec" href="#/guia">Guia do voluntário</a><a class="btn sec" href="#/nova-senha">Trocar minha senha</a></div>
  <div class="grid2"><div class="card"><h2>Meus atendimentos</h2><div id="rasc" class="lista"><p class="muted">Carregando…</p></div></div>
  <div class="card"><h2>Checklist do dia</h2>${bloco('a', 'Antes de começar', CHECKLIST_DIA.antes)}${bloco('c', 'Em cada atendimento', CHECKLIST_DIA.cada)}${bloco('f', 'Ao final do dia', CHECKLIST_DIA.fim)}</div></div>
  <div class="card"><h2>A jornada</h2><table class="tab"><tr><th>Etapa</th><th>O que você faz</th><th>Tempo</th></tr>${JORNADA.map((j, i) => `<tr><td>${i + 1}. ${j[0]}</td><td>${j[1]}</td><td>${j[2]}</td></tr>`).join('')}</table>
  <blockquote>"Nem todos os problemas podem ser resolvidos ao mesmo tempo. O primeiro passo é identificar o que precisa vir primeiro." — Juliana Lourenço</blockquote></div>`;
  $app.querySelectorAll('[data-ck]').forEach((c) => c.onchange = () => { marcados[c.dataset.ck] = c.checked; localStorage.setItem(chaveChecklist(), JSON.stringify(marcados)); });
  document.getElementById('novo').onclick = () => novoAtendimento();
  const { data, error } = await sb.rpc('meus_atendimentos');
  const el = document.getElementById('rasc');
  if (error) { el.innerHTML = `<p class="alerta">${esc(error.message)}</p>`; return; }
  if (!data.length) { el.innerHTML = '<p class="muted">Nenhum atendimento ainda.</p>'; return; }
  el.innerHTML = data.slice(0, 40).map((a) => `<div class="item"><div class="grow"><b>Ficha nº ${a.numero}</b>${a.treino ? ' <span class="tag">treino</span>' : ''}<br><span class="muted">${dataBR(a.data)} · ${a.status === 'rascunho' ? 'em andamento' : 'entregue à coordenação'}</span></div>${pil(a.cor, a.gravidade)}
  ${a.status === 'rascunho' ? `<a class="btn peq" href="#/ficha/${a.id}/0">Continuar</a>` : ''}</div>`).join('');
}

async function novoAtendimento(caso = null) {
  if (!S.perfil?.ativo) { toast('Seu acesso ainda não foi liberado pela coordenação.'); return; }
  const linha = { voluntario_id: S.session.user.id, dados: {}, treino: !!caso, caso_treino: caso };
  const { data, error } = await sb.from('atendimentos').insert(linha).select('id').single();
  if (error) return erro(error);
  location.hash = `#/ficha/${data.id}/0`;
}

// ---------- ficha (wizard) ----------
const ETAPAS = ['Acolher', 'Entender', 'Diagnosticar', 'Priorizar', 'Orientar', 'Próximo passo', 'Acompanhar'];
let F = null; // { id, row, d, etapa }

async function viewFicha(id, etapa) {
  etapa = Math.max(0, Math.min(6, Number(etapa) || 0));
  if (!F || F.id !== id) {
    const { data, error } = await sb.from('atendimentos').select('*').eq('id', id).maybeSingle();
    if (error) return erro(error);
    if (!data) { $app.innerHTML = '<div class="card"><p>Esta ficha não está disponível (já foi entregue à coordenação ou não existe).</p><a class="btn" href="#/">Voltar</a></div>'; return; }
    F = { id, row: data, d: data.dados || {} };
    F.d._ref = undefined;
  }
  F.etapa = etapa;
  const caso = F.row.caso_treino ? CASOS.find((c) => c.id === F.row.caso_treino) : null;
  $app.innerHTML = `
  <div class="progresso">${ETAPAS.map((e, i) => `<a href="#/ficha/${id}/${i}" class="${i === etapa ? 'atual' : i < etapa ? 'feito' : ''}">${i + 1}. ${e}</a>`).join('')}</div>
  <p class="muted">Ficha nº ${F.row.numero} · ${dataBR(F.row.data)}${F.row.treino ? ' · <b>TREINO</b> (não entra nos relatórios)' : ''}</p>
  ${F.row.status !== 'rascunho' ? '<p class="aviso"><b>Ajuste da coordenação:</b> esta ficha já foi entregue. As mudanças são salvas ao trocar de etapa e no botão "Salvar alterações", na última etapa.</p>' : ''}
  ${caso ? `<details class="caso" ${etapa === 0 ? 'open' : ''}><summary><b>Cartão do caso: ${esc(caso.nome)}</b></summary><p>${esc(caso.historia)}</p><p><b>Notas da Roda:</b> ${esc(caso.roda)}</p></details>` : ''}
  <details class="ajuda"><summary>Como conduzir esta etapa</summary><div class="corpo">${AJUDA[etapa]}</div></details>
  <div id="etapa"></div>
  <div class="navpassos">${etapa > 0 ? `<button class="btn sec" id="ant">← Voltar</button>` : `<a class="btn sec" href="${F.row.status !== 'rascunho' ? '#/admin/atendimento/' + id : '#/'}">Sair</a>`}
  ${etapa < 6 ? `<button class="btn" id="prox">Próximo →</button>` : ''}</div>
  <button class="fab ${F.d.risco?.marcado ? 'marcado' : ''}" id="fab">Situação de risco</button>`;
  const cont = document.getElementById('etapa');
  [etapa1, etapa2, etapa3, etapa4, etapa5, etapa6, etapa7][etapa](cont);
  ligarCampos(cont);
  document.getElementById('fab').onclick = () => abrirRisco();
  const ant = document.getElementById('ant');
  if (ant) ant.onclick = async () => { await salvarFicha(); location.hash = `#/ficha/${id}/${etapa - 1}`; };
  const prox = document.getElementById('prox');
  if (prox) prox.onclick = async () => {
    if (etapa === 0) {
      const a = F.d.acolher || {};
      if (!a.nome || !a.telefone || !a.autorizou) { toast('Preencha nome, telefone e a autorização do termo para continuar.'); return; }
    }
    await salvarFicha(); location.hash = `#/ficha/${id}/${etapa + 1}`; window.scrollTo(0, 0);
  };
}

async function salvarFicha(extra = {}) {
  const r = L.resumoCalculado(F.d, S.ref);
  const upd = {
    dados: F.d, ...r,
    nome: F.d.acolher?.nome || null, telefone: F.d.acolher?.telefone || null,
    risco: !!F.d.risco?.marcado, risco_coord_avisada: !!F.d.risco?.coordenacao || F.d.acompanhar?.coordenacao === 'sim',
    ...extra,
  };
  const { error } = await sb.from('atendimentos').update(upd).eq('id', F.id);
  if (error) { erro(error); return false; }
  Object.assign(F.row, upd);
  return true;
}

// liga inputs com data-k ao objeto F.d
function ligarCampos(root) {
  root.querySelectorAll('[data-k]').forEach((el) => {
    const k = el.dataset.k;
    if (el.classList.contains('seg')) {
      const v = get(F.d, k);
      el.querySelectorAll('button[data-v]').forEach((b) => {
        b.type = 'button';
        b.classList.toggle('on', b.dataset.v === v);
        b.onclick = () => {
          const novo = get(F.d, k) === b.dataset.v ? undefined : b.dataset.v;
          set(F.d, k, novo);
          el.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === novo));
          if (el.dataset.onchange) ONCHANGE[el.dataset.onchange]?.(novo);
          atualizarVivos();
        };
      });
    } else if (el.type === 'checkbox') {
      el.checked = !!get(F.d, k);
      el.onchange = () => { set(F.d, k, el.checked); atualizarVivos(); };
    } else if (el.type === 'range') {
      const v = get(F.d, k); el.value = v ?? 5; if (v === undefined) set(F.d, k, 5);
      el.oninput = () => { set(F.d, k, Number(el.value)); const out = el.parentElement.querySelector('.v'); if (out) out.textContent = el.value; atualizarVivos(); };
    } else {
      const v = get(F.d, k); if (v !== undefined) el.value = v;
      el.oninput = () => { set(F.d, k, el.value); atualizarVivos(); };
    }
  });
  root.querySelectorAll('[data-arr]').forEach((el) => {
    const k = el.dataset.arr; const arr = get(F.d, k) || [];
    el.checked = arr.includes(el.value);
    el.onchange = () => { let a = get(F.d, k) || []; a = el.checked ? [...new Set([...a, el.value])] : a.filter((x) => x !== el.value); set(F.d, k, a); atualizarVivos(); };
  });
  atualizarVivos();
}
const VIVOS = {};
function atualizarVivos() { document.querySelectorAll('[data-vivo]').forEach((el) => { const f = VIVOS[el.dataset.vivo]; if (f) el.innerHTML = f(); }); }
const ONCHANGE = {
  agiota: (v) => { if (v === 'sim' || v === 'asvezes') abrirRisco('A pessoa sente medo ou sofre ameaça por causa da dívida? Se sim, pare a conversa sobre dinheiro e siga os passos abaixo.'); },
};

const seg = (k, opcoes, extra = '') => `<div class="seg" data-k="${k}" ${extra}>${opcoes.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>`;
const SNA = [['nao', 'Não'], ['asvezes', 'Às vezes'], ['sim', 'Sim']];
const SN = [['sim', 'Sim'], ['nao', 'Não']];
const chk = (k, t, cls = '') => `<label class="chk ${cls}"><input type="checkbox" data-k="${k}"> <span>${t}</span></label>`;
const arrchk = (k, v, t, cls = '') => `<label class="chk ${cls}"><input type="checkbox" data-arr="${k}" value="${v}"> <span>${t}</span></label>`;
const campo = (k, t, tipo = 'text', ph = '') => `<label class="campo"><span>${t}</span>${tipo === 'textarea' ? `<textarea data-k="${k}" placeholder="${esc(ph)}"></textarea>` : `<input type="${tipo}" data-k="${k}" placeholder="${esc(ph)}" ${tipo === 'number' ? 'inputmode="numeric" min="0"' : ''}>`}</label>`;
const dinheiro = (k) => `<input type="text" inputmode="decimal" data-k="${k}" placeholder="0,00">`;

function etapa1(c) {
  c.innerHTML = `<div class="card"><h2>Etapa 1 — Acolher</h2><h3>Termo de autorização</h3><div class="aviso">${TERMO}</div>
  ${campo('acolher.nome', 'Nome *')}${campo('acolher.telefone', 'Telefone para acompanhamento *', 'tel', '(11) 99999-9999')}
  ${chk('acolher.autorizou', '<b>A pessoa ouviu o termo e autorizou *</b>')}
  <label class="campo"><span>Assinatura (opcional — com o dedo)</span><canvas class="assinatura" id="ass"></canvas></label>
  <button class="btn sec peq" type="button" id="limpaass">Limpar assinatura</button></div>
  <div class="card"><h3>Roda Financeira da Família</h3><p>De 0 a 10, quanto você se sente tranquila com cada parte da vida financeira hoje? <b>0 = muito preocupada · 10 = totalmente tranquila</b></p>
  <div class="grid2"><div>${L.RODA.map((r, i) => `<div class="slider"><div><b>${i + 1}. ${esc(r.label)}</b> <small>(${r.pilar})</small><input type="range" min="0" max="10" step="1" data-k="roda.${r.id}"></div><div class="v">${F.d.roda?.[r.id] ?? 5}</div></div>`).join('')}</div>
  <div data-vivo="radar"></div></div><p class="muted">Não comente as notas.</p>
  ${campo('acolher.sono', 'Quando você pensa em dinheiro, o que mais tira o seu sono? (nas palavras da pessoa)', 'textarea')}</div>`;
  VIVOS.radar = () => radarSVG(F.d.roda);
  const tel = c.querySelector('[data-k="acolher.telefone"]');
  tel.addEventListener('input', () => {
    const d = tel.value.replace(/\D/g, '').slice(0, 11);
    tel.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    set(F.d, 'acolher.telefone', tel.value);
  });
  assinatura(c.querySelector('#ass'), c.querySelector('#limpaass'));
}

function assinatura(cv, limpar) {
  const ctx = cv.getContext('2d');
  const ajustar = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; ctx.scale(2, 2); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.strokeStyle = '#2B2420';
    if (F.d.acolher?.assinatura) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, r.width, r.height); im.src = F.d.acolher.assinatura; } };
  setTimeout(ajustar, 0);
  let des = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = (e) => { des = true; cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); };
  cv.onpointermove = (e) => { if (!des) return; ctx.lineTo(...pos(e)); ctx.stroke(); };
  cv.onpointerup = () => { des = false; set(F.d, 'acolher.assinatura', cv.toDataURL('image/png', 0.5)); };
  limpar.onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); set(F.d, 'acolher.assinatura', null); };
}

function etapa2(c) {
  c.innerHTML = `<div class="card"><h2>Etapa 2 — Entender: conhecer a família</h2>
  <div class="pergunta"><div class="txt">Quantas pessoas moram na casa?</div><div class="grid4">
  ${campo('familia.adultos', 'Adultos', 'number')}${campo('familia.criancas06', 'Crianças até 6 anos', 'number')}${campo('familia.jovens717', 'De 7 a 17 anos', 'number')}${campo('familia.idosos', 'Idosos', 'number')}</div>
  <p data-vivo="pessoas"></p></div>
  <div class="pergunta"><div class="txt">Tem gestante, pessoa com deficiência, pessoa neurodivergente ou doença grave em casa? <span class="muted">(pode dar direito ao BPC ou a valor a mais no Bolsa Família)</span></div>
  ${chk('familia.gestante', 'Gestante')}${chk('familia.pcd', 'Pessoa com deficiência')}${chk('familia.neuro', 'Pessoa neurodivergente')}${chk('familia.doenca', 'Doença grave')}${chk('familia.idoso65', 'Idoso com 65 anos ou mais')}</div>
  <div class="pergunta">${campo('familia.trabalham', 'Quantas pessoas trabalham?', 'number')}</div>
  <div class="pergunta"><div class="txt">É mãe ou pai solo?</div>${seg('familia.solo', SN)}</div>
  <div class="pergunta"><div class="txt">De onde vem o dinheiro da casa?</div>
  ${[['carteira', 'Carteira assinada'], ['autonomo', 'Autônomo, bico ou por conta própria'], ['aposentadoria', 'Aposentadoria'], ['bpc', 'BPC/LOAS'], ['bolsa', 'Bolsa Família'], ['pensao', 'Pensão'], ['parentes', 'Ajuda de parentes'], ['outro', 'Outro']].map(([v, t]) => arrchk('familia.fontes', v, t)).join('')}
  ${campo('familia.fonteOutro', 'Outro: qual?')}</div>
  <div class="pergunta"><div class="txt">Se alguém é autônomo: tem MEI?</div>${seg('familia.mei', [['nao_tem', 'Não tem MEI'], ['em_dia', 'Tem MEI e DAS em dia'], ['atrasado', 'Tem MEI e DAS atrasado']])}</div>
  <div class="pergunta"><div class="txt">A família está no CadÚnico?</div>${seg('familia.cadunico', [['atualizado', 'Sim, atualizado nos últimos 2 anos'], ['desatualizado', 'Sim, desatualizado'], ['nao', 'Não'], ['nao_sabe', 'Não sabe']])}<div data-vivo="cad"></div></div>
  <div class="pergunta"><div class="txt">Recebe Bolsa Família?</div>${seg('familia.bolsa', [['sim', 'Sim'], ['nao', 'Não'], ['cortado', 'Foi cortado']])}</div>
  <div class="pergunta"><div class="txt">Moradia</div>${seg('familia.moradia', [['propria', 'Própria'], ['alugada', 'Alugada'], ['cedida', 'Cedida'], ['ocupacao', 'Ocupação']])}</div>
  <div class="pergunta"><div class="txt">A conta de luz está no nome de alguém da casa?</div>${seg('familia.luzNome', SN)}<div class="txt" style="margin-top:10px">E a conta de água?</div>${seg('familia.aguaNome', SN)}</div>
  <div class="pergunta"><div class="txt">As crianças e os jovens estão indo à escola?</div>${seg('familia.escola', [['sim', 'Sim'], ['nao', 'Não'], ['nao_tem', 'Não tem criança ou jovem']])}</div></div>`;
  VIVOS.pessoas = () => `<b>Total: ${L.totalPessoas(F.d.familia)} pessoa(s)</b>`;
  VIVOS.cad = () => ['desatualizado', 'nao', 'nao_sabe'].includes(F.d.familia?.cadunico) ? '<p class="aviso">Isso já é um encaminhamento para o CRAS.</p>' : '';
}

function etapa3(c) {
  const dividas = F.d.dividas || (F.d.dividas = []);
  c.innerHTML = `<div class="card"><h2>Etapa 3 — Diagnosticar</h2><h3>3A — O básico está garantido?</h3>
  <p class="muted">Regra do Vermelho · Não = 0 · Às vezes = 1 · Sim = 2</p><p class="diga">Comece toda pergunta com "Nos últimos 3 meses…"</p>
  ${L.PERGUNTAS_3A.map((p, i) => `<div class="pergunta"><div class="txt"><span class="num">${i + 1}</span>${esc(p.texto)}</div>${seg('diag3a.' + p.id, SNA)}</div>`).join('')}
  <p data-vivo="t3a"></p></div>
  <div class="card mapa"><h3>3B — O mapa do mês</h3><p class="muted">Quanto entra e quanto sai num mês normal. Valores aproximados estão ótimos.</p>
  <div class="grid2"><table class="tab"><tr><th>Entra por mês</th><th>R$</th></tr>${L.ENTRADAS.map((e) => `<tr><td>${esc(e.label)}</td><td>${dinheiro('mapa.entra.' + e.id)}</td></tr>`).join('')}</table>
  <table class="tab"><tr><th>Sai por mês</th><th>R$</th></tr>${L.SAIDAS.map((e) => `<tr><td>${esc(e.label)}</td><td>${dinheiro('mapa.sai.' + e.id)}</td></tr>`).join('')}</table></div>
  <div data-vivo="mapa"></div></div>
  <div class="card"><h3>3C — Dívidas e outras fragilidades</h3><p class="muted">Regra do Amarelo · Não = 0 · Às vezes = 1 · Sim = 2 · a pergunta 11 é invertida</p>
  ${L.PERGUNTAS_3C.map((p) => `<div class="pergunta"><div class="txt"><span class="num">${p.id.slice(1)}</span>${esc(p.texto)}${p.invertida ? ' <span class="tag">invertida</span>' : ''}</div>${seg('diag3c.' + p.id, SNA, p.alertaRisco ? 'data-onchange="agiota"' : '')}</div>`).join('')}
  <p data-vivo="t3c"></p>
  <h4>Lista das dívidas</h4><div id="dividas"></div><button class="btn sec peq" type="button" id="adddiv">+ Adicionar dívida</button>
  <p data-vivo="totdiv"></p>
  <div class="pergunta"><div class="txt">App do Serasa</div>${seg('serasa', [['feito', 'Cadastro feito junto hoje'], ['proximo', 'Ficou como próximo passo'], ['nao_quis', 'A pessoa não quis'], ['nao_precisa', 'Não precisa']])}</div></div>
  <div class="card"><h3>3D — Proteção e reserva</h3>
  <div class="pergunta"><div class="txt">Tem algum dinheiro guardado para um imprevisto?</div>${seg('protecao.reserva', [['nada', 'Nada'], ['pouco', 'Um pouco, menos de um mês de gastos'], ['mes', 'Um mês ou mais']])}</div>
  <div class="pergunta"><div class="txt">Quando sobra dinheiro, onde guarda?</div>${seg('protecao.onde', [['nao_sobra', 'Não sobra'], ['casa', 'Em casa'], ['poupanca', 'Poupança'], ['caixinha', '"Caixinha" de banco digital'], ['outro', 'Outro']])}</div>
  <div class="pergunta"><div class="txt">Paga algum seguro na conta, no cartão ou numa compra parcelada sem saber direito o que é?</div>${seg('protecao.seguro', [['sim', 'Sim'], ['nao', 'Não'], ['nao_sabe', 'Não sabe: olhar a fatura depois']])}</div>
  <div class="pergunta"><div class="txt">Já caiu em golpe, teve cartão clonado ou mandou Pix errado?</div>${seg('protecao.golpe', SN)}</div>
  ${campo('protecao.sonho', 'Tem um sonho ou plano para o dinheiro da família? (nas palavras dela)', 'textarea')}</div>`;
  VIVOS.t3a = () => { const t = L.total3A(F.d.diag3a); return `<b>Total da 3A: ${t}</b> de 12 ${t > 0 ? '<span class="pilula vermelho">indica vermelho</span>' : ''}`; };
  VIVOS.t3c = () => `<b>Total da 3C: ${L.total3C(F.d.diag3c)}</b> de 14`;
  VIVOS.mapa = () => {
    const m = L.mapaDoMes(F.d.mapa, F.d.familia);
    const dir = L.possiveisDireitos(m.rendaPorPessoa, F.d.familia, S.ref);
    return `<div class="totais"><div class="t">Total que entra<b>${L.brl(m.entra)}</b></div><div class="t">Total que sai<b>${L.brl(m.sai)}</b></div>
    <div class="t">${m.saldo >= 0 ? 'Sobra' : 'Falta'} no mês<b class="${m.saldo >= 0 ? 'c-verde' : 'c-vermelho'}">${L.brl(Math.abs(m.saldo))}</b></div>
    <div class="t">Renda por pessoa<b>${m.pessoas ? L.brl(m.rendaPorPessoa) : '— (preencha as pessoas na Etapa 2)'}</b></div></div>
    ${m.saldo < 0 ? '<p class="aviso">Se falta dinheiro todo mês, o problema principal é renda: o foco será o <b>Fazer</b>.</p>' : ''}
    ${dir.length ? `<div class="info"><b>Possíveis direitos:</b><ul>${dir.map((x) => `<li>${esc(x.texto)}</li>`).join('')}</ul><small>Quem decide o direito é o CRAS ou o INSS. O voluntário só identifica e encaminha.</small></div>` : ''}`;
  };
  VIVOS.totdiv = () => { const t = (F.d.dividas || []).reduce((s, x) => s + L.num(x.valor), 0); return (F.d.dividas || []).length ? `<b>Total das dívidas: ${L.brl(t)}</b>` : ''; };
  const desenhar = () => {
    const box = c.querySelector('#dividas');
    box.innerHTML = dividas.map((dv, i) => `<div class="card" style="background:#FDFAF5"><div class="grid3">
      ${campo(`dividas.${i}.credor`, 'Com quem é a dívida')}
      <label class="campo"><span>Tipo</span><select data-k="dividas.${i}.tipo"><option value="">—</option>${['cartão', 'banco', 'loja', 'conta', 'agiota', 'outro'].map((t) => `<option>${t}</option>`).join('')}</select></label>
      <label class="campo"><span>Valor R$</span>${dinheiro(`dividas.${i}.valor`)}</label>
      ${campo(`dividas.${i}.desde`, 'Atrasada desde (mês/ano)')}
      <div class="campo"><span><b>Aparece no Serasa?</b></span>${seg(`dividas.${i}.serasa`, SN)}</div>
      ${campo(`dividas.${i}.acordo`, 'Oferta de acordo')}</div>
      <button class="btn perigo peq" type="button" data-rm="${i}">Remover</button></div>`).join('');
    ligarCampos(box);
    box.querySelectorAll('[data-rm]').forEach((b) => b.onclick = () => { dividas.splice(Number(b.dataset.rm), 1); desenhar(); });
  };
  desenhar();
  c.querySelector('#adddiv').onclick = () => { dividas.push({}); desenhar(); };
}

function etapa4(c) {
  const t3a = L.total3A(F.d.diag3a), t3c = L.total3C(F.d.diag3c);
  const s = L.semaforo(t3a, t3c);
  const m = L.mapaDoMes(F.d.mapa, F.d.familia);
  if (!F.d.priorizar) F.d.priorizar = {};
  if (!F.d.priorizar.foco) F.d.priorizar.foco = L.focoSugerido(s.cor, m.saldo);
  const sug = L.focoSugerido(s.cor, m.saldo);
  const caso = F.row.caso_treino ? CASOS.find((x) => x.id === F.row.caso_treino) : null;
  c.innerHTML = `<div class="card"><h2>Etapa 4 — Priorizar: o Semáforo</h2>
  <p class="muted">Total 3A: <b>${t3a}</b> · Total 3C: <b>${t3c}</b> (não fale os pontos para a família)</p>
  ${semaforoHTML(s.cor, s.gravidade)}
  ${caso ? `<p class="${caso.gabarito.cor === s.cor && caso.gabarito.gravidade === s.gravidade ? 'info' : 'alerta'}"><b>Treino:</b> o gabarito é ${esc(caso.gabarito.cor.toUpperCase())}${caso.gabarito.gravidade ? ' ' + esc(caso.gabarito.gravidade) : ''}. ${caso.gabarito.cor === s.cor && caso.gabarito.gravidade === s.gravidade ? 'Você acertou!' : 'Confira as respostas da 3A e da 3C.'}</p>` : ''}</div>
  <div class="card"><h3>Foco do Método FOPM</h3>${L.FOPM.map((f) => arrchk('priorizar.foco', f.id, esc(f.label) + (sug.includes(f.id) ? '<span class="tag">sugerido</span>' : ''), sug.includes(f.id) ? 'sug' : '')).join('')}
  ${campo('priorizar.primeiro', 'O que vem primeiro para esta família', 'textarea')}
  <p class="diga">Diga: "Hoje, a prioridade de vocês é ___. Vamos escolher juntos um passo para começar."</p>
  <p class="alerta">Nunca fale os pontos e nunca diga "vocês são vermelho".</p></div>`;
}

function etapa5(c) {
  if (!F.d.orientar) F.d.orientar = {};
  const sug = L.encaminhamentosSugeridos({ ...F.d, _ref: S.ref });
  c.innerHTML = `<div class="card"><h2>Etapa 5 — Orientar</h2><h3>Encaminhamentos</h3><p class="aviso">Marque só os que fazem sentido para a prioridade.</p>
  ${L.ENCAMINHAMENTOS.map((e) => `<div class="${sug.includes(e.id) ? 'chk sug' : ''}" style="padding:4px 0">${arrchk('orientar.enc', e.id, esc(e.label) + (sug.includes(e.id) ? '<span class="tag">sugerido</span>' : ''))}
  ${e.opcoes ? `<div style="margin-left:32px">${seg('orientar.encOpc.' + e.id, e.opcoes.map((o) => [o, o]))}</div>` : ''}</div>`).join('')}
  ${(S.servicos || []).filter((s) => s.ativo).length ? `<h4>Outros serviços da rede</h4>${(S.servicos || []).filter((s) => s.ativo).map((s) => arrchk('orientar.enc', 'srv:' + s.id, `<b>${esc(s.nome)}</b>${s.contato ? ' · ' + esc(s.contato) : ''}${s.descricao ? `<br><small class="muted">${esc(s.descricao)}</small>` : ''}`)).join('')}` : ''}
  ${campo('orientar.outro', 'Outro encaminhamento (nome, endereço ou telefone)')}</div>
  <div class="card"><h3>Renda extra: o que vocês sabem fazer bem? O que as pessoas pedem?</h3>
  <table class="tab"><tr><th>Talento ou recurso</th><th>Quem da casa</th></tr>${L.TALENTOS.map((t) => `<tr><td>${chk('orientar.talentos.' + t.id + '.marcado', esc(t.label))}</td><td><input type="text" data-k="orientar.talentos.${t.id}.quem"></td></tr>`).join('')}</table>
  <h4>Recursos que a família já tem</h4>${L.RECURSOS.map((r) => arrchk('orientar.recursos', r.id, esc(r.label))).join('')}</div>`;
}

function etapa6(c) {
  const s = L.semaforo(L.total3A(F.d.diag3a), L.total3C(F.d.diag3c));
  c.innerHTML = `<div class="card"><h2>Etapa 6 — Definir um próximo passo</h2>
  <p class="aviso"><b>Um só passo, concreto e com data.</b> Em vez de "começar uma reserva": "no próximo recebimento, separar R$ 20". Em vez de "resolver as dívidas": "até sexta, ver todas as dívidas no app Serasa".</p>
  <h4>Banco de próximos passos — ${pil(s.cor)}</h4><p class="muted">Toque para usar e depois adapte à família.</p>
  <div class="lista">${L.BANCO_PASSOS[s.cor].map((p, i) => `<div class="item"><div class="grow">${esc(p)}</div><button class="btn sec peq" type="button" data-usar="${i}">Usar</button></div>`).join('')}</div></div>
  <div class="card">${campo('passo.oque', 'O que exatamente vai fazer', 'textarea')}${campo('passo.quanto', 'Quanto, onde ou com quem')}
  ${campo('passo.ate', 'Até quando', 'date')}${campo('passo.quem', 'Quem vai fazer')}${campo('passo.levar', 'O que precisa levar ou ter em mãos')}${campo('passo.atrapalhar', 'O que pode atrapalhar, e como resolver', 'textarea')}
  ${chk('passo.caderno', 'Próximo passo anotado também no caderno Meu Dinheiro, Meus Passos, junto com o plano para os próximos 45 a 60 dias')}</div>`;
  c.querySelectorAll('[data-usar]').forEach((b) => b.onclick = () => { const t = L.BANCO_PASSOS[s.cor][Number(b.dataset.usar)]; set(F.d, 'passo.oque', t); c.querySelector('[data-k="passo.oque"]').value = t; toast('Passo copiado. Agora adapte à família.'); });
}

function etapa7(c) {
  const s = L.semaforo(L.total3A(F.d.diag3a), L.total3C(F.d.diag3c));
  const j = L.janelaAcompanhamento(F.row.data);
  const caso = F.row.caso_treino ? CASOS.find((x) => x.id === F.row.caso_treino) : null;
  c.innerHTML = `<div class="card"><h2>Etapa 7 — Acompanhar</h2>
  <div class="pergunta"><div class="txt">Telefone confirmado?</div>${seg('acompanhar.telConfirmado', [['sim', 'Sim']])}${campo('acompanhar.melhorHorario', 'Melhor horário para ligar')}</div>
  <div class="pergunta"><div class="txt">A família sabe que receberá contato em 45 a 60 dias?</div>${seg('acompanhar.sabe', [['sim', 'Sim']])}</div>
  <div class="pergunta"><div class="txt">Avisada a coordenação da ação? <span class="muted">(obrigatório em situação de risco)</span></div>${seg('acompanhar.coordenacao', [['sim', 'Sim'], ['nao_precisou', 'Não foi preciso']])}</div>
  ${campo('acompanhar.observacoes', 'Observações', 'textarea', 'Não anote nada que coloque a pessoa em risco se outra pessoa ler')}
  <p class="info"><b>Acompanhamento:</b> entre ${dataBR(j.de)} e ${dataBR(j.ate)}.</p>
  <h4>Caminho para os próximos 45 a 60 dias ${pil(s.cor)}</h4><p>${esc(L.CAMINHO_45_60[s.cor])}</p></div>
  <div class="card"><h3>Resumo antes de entregar</h3><div data-vivo="resumo"></div>
  ${caso ? `<h4>Gabarito do treino — ${esc(caso.nome)}</h4><table class="tab">${caso.gabaritoTexto.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}</table>` : ''}
  ${F.row.status !== 'rascunho' ? '<div class="acoes"><button class="btn" type="button" id="salvaradm">Salvar alterações</button></div>' : `<div class="acoes"><button class="btn" type="button" id="entregar">Entregar à coordenação</button></div>
  <p class="muted">Depois de entregue, os dados da família ficam visíveis só para a coordenação.</p>`}</div>`;
  VIVOS.resumo = () => {
    const m = L.mapaDoMes(F.d.mapa, F.d.familia);
    const faltas = [];
    if (!F.d.acolher?.nome || !F.d.acolher?.telefone || !F.d.acolher?.autorizou) faltas.push('Etapa 1: nome, telefone e autorização');
    if (!m.entra && !m.sai) faltas.push('Etapa 3B: mapa do mês (obrigatório)');
    if (!F.d.passo?.oque) faltas.push('Etapa 6: próximo passo');
    if (F.d.risco?.marcado && F.d.acompanhar?.coordenacao !== 'sim') faltas.push('Situação de risco: avisar a coordenação');
    return `<table class="tab"><tr><td>Família</td><td>${esc(F.d.acolher?.nome || '—')} · ${esc(F.d.acolher?.telefone || '—')}</td></tr>
    <tr><td>Semáforo</td><td>${pil(s.cor, s.gravidade)}</td></tr>
    <tr><td>Mapa do mês</td><td>Entra ${L.brl(m.entra)} · Sai ${L.brl(m.sai)} · ${m.saldo >= 0 ? 'Sobra' : 'Falta'} ${L.brl(Math.abs(m.saldo))} · Por pessoa ${m.pessoas ? L.brl(m.rendaPorPessoa) : '—'}</td></tr>
    <tr><td>Próximo passo</td><td>${esc(F.d.passo?.oque || '—')}${F.d.passo?.ate ? ' · até ' + dataBR(F.d.passo.ate) : ''}</td></tr>
    <tr><td>Encaminhamentos</td><td>${[...(F.d.orientar?.enc || []).map((id) => esc(nomeEnc(id).split(':')[0])), ...(F.d.orientar?.outro ? [esc(F.d.orientar.outro)] : [])].join(' · ') || '—'}</td></tr></table>
    ${faltas.length ? `<p class="aviso"><b>Falta preencher:</b> ${faltas.map(esc).join(' · ')}</p>` : '<p class="info">Tudo pronto para entregar.</p>'}`;
  };
  const sa = c.querySelector('#salvaradm');
  if (sa) sa.onclick = async () => { if (await salvarFicha()) { const fid = F.id; F = null; toast('Ficha atualizada.'); location.hash = '#/admin/atendimento/' + fid; } };
  const be = c.querySelector('#entregar');
  if (be) be.onclick = async () => {
    const a = F.d.acolher || {};
    if (!a.nome || !a.telefone || !a.autorizou) { toast('Volte à Etapa 1: faltam nome, telefone ou autorização.'); return; }
    if (F.d.risco?.marcado && F.d.acompanhar?.coordenacao !== 'sim') { toast('Houve situação de risco: avise a coordenação e marque "Sim".'); return; }
    if (!(await confirmar('Entregar esta ficha à coordenação? Depois disso você não verá mais os dados pessoais da família.', 'Entregar'))) return;
    const ok = await salvarFicha({ status: 'entregue', entregue_at: new Date().toISOString() });
    if (ok) { F = null; toast('Ficha entregue à coordenação. Obrigado!'); location.hash = '#/'; }
  };
}

function abrirRisco(aviso = '') {
  if (!F) return;
  if (!F.d.risco) F.d.risco = {};
  const f = modal(`<h2 class="c-vermelho">Situação de risco</h2>${aviso ? `<p class="alerta">${esc(aviso)}</p>` : ''}
  <div class="card" style="background:#FDFAF5">
  <label class="chk"><input type="checkbox" id="rk-m"> <b>Apareceu uma situação de risco neste atendimento</b></label>
  <div class="seg" id="rk-a"><button data-v="aceitou">A pessoa aceitou ajuda</button><button data-v="nao_aceitou">Não aceitou ajuda</button></div>
  <label class="chk"><input type="checkbox" id="rk-c"> Coordenação da ação avisada</label>
  <p class="muted">Não há campo de texto aqui de propósito: não anote nada que coloque a pessoa em risco se outra pessoa ler.</p></div>
  ${RISCO}<div class="acoes"><button class="btn" data-salvar>Salvar e fechar</button></div>`);
  const r = F.d.risco;
  f.querySelector('#rk-m').checked = !!r.marcado; f.querySelector('#rk-c').checked = !!r.coordenacao;
  f.querySelectorAll('#rk-a button').forEach((b) => { b.type = 'button'; b.classList.toggle('on', r.ajuda === b.dataset.v); b.onclick = () => { r.ajuda = b.dataset.v; r.marcado = true; f.querySelector('#rk-m').checked = true; f.querySelectorAll('#rk-a button').forEach((x) => x.classList.toggle('on', x === b)); }; });
  f.querySelector('[data-salvar]').onclick = async () => {
    r.marcado = f.querySelector('#rk-m').checked; r.coordenacao = f.querySelector('#rk-c').checked;
    if (r.marcado) {
      const enc = new Set(F.d.orientar?.enc || []); enc.add('risco'); set(F.d, 'orientar.enc', [...enc]);
      if (r.ajuda) set(F.d, 'orientar.encOpc.risco', r.ajuda === 'aceitou' ? 'A pessoa aceitou ajuda' : 'Não aceitou ajuda');
      if (r.coordenacao) set(F.d, 'acompanhar.coordenacao', 'sim');
    }
    await salvarFicha(); f.remove();
    document.getElementById('fab')?.classList.toggle('marcado', !!r.marcado);
    if (r.marcado && !r.coordenacao) toast('Lembre: avise a coordenação na hora, mesmo que a pessoa não aceite ajuda.');
  };
}

// ---------- treino ----------
function viewTreino() {
  $app.innerHTML = `<h1>Treinar em dupla</h1><p>Uma pessoa lê o cartão e faz a família; a outra preenche a ficha. No fim, confiram juntas com o gabarito. Fichas de treino <b>não entram</b> no painel nem nos relatórios.</p>
  <div class="cards">${CASOS.map((c) => `<div class="card"><h3>${esc(c.nome)}</h3><p class="muted">${esc(c.historia.slice(0, 150))}…</p><button class="btn" data-caso="${c.id}">Começar treino</button></div>`).join('')}</div>`;
  $app.querySelectorAll('[data-caso]').forEach((b) => b.onclick = () => novoAtendimento(b.dataset.caso));
}

// ---------- guia ----------
function viewGuia(id) {
  if (!id) {
    $app.innerHTML = `<h1>Guia do voluntário</h1><input type="text" id="busca" placeholder="Buscar no guia (ex.: CRAS, golpe, MEI)…" style="margin-bottom:14px">
    <div class="cards" id="lst">${GUIA.map((g) => `<a class="card" style="text-decoration:none;color:inherit" href="#/guia/${g.id}" data-txt="${esc((g.titulo + ' ' + g.html().replace(/<[^>]+>/g, ' ')).toLowerCase())}"><h3>${esc(g.titulo)}</h3></a>`).join('')}</div>`;
    document.getElementById('busca').oninput = (e) => { const q = e.target.value.toLowerCase().trim(); $app.querySelectorAll('#lst a').forEach((a) => a.style.display = !q || a.dataset.txt.includes(q) ? '' : 'none'); };
    return;
  }
  const g = GUIA.find((x) => x.id === id);
  if (!g) { location.hash = '#/guia'; return; }
  $app.innerHTML = `<p><a href="#/guia">← Guia</a></p><div class="card"><h1>${esc(g.titulo)}</h1>${g.html()}</div>`;
  if (id === 'rede') {
    const ativos = (S.servicos || []).filter((s) => s.ativo);
    if (ativos.length) $app.querySelector('.card').insertAdjacentHTML('beforeend', `<h2>Outros serviços cadastrados pela coordenação</h2><div class="cards">${ativos.map((s) => `<div class="card"><h4>${esc(s.nome)}</h4>${s.descricao ? `<p>${esc(s.descricao)}</p>` : ''}${s.contato ? `<p>${esc(s.contato)}</p>` : ''}</div>`).join('')}</div>`);
  }
}

// ---------- admin ----------
async function carregarTodos() {
  const { data, error } = await sb.from('atendimentos').select('*').order('numero', { ascending: false });
  if (error) { erro(error); return []; }
  return data;
}
async function carregarPerfis() {
  const [{ data: ps }, { data: rs }] = await Promise.all([sb.from('profiles').select('*').order('nome'), sb.from('user_roles').select('*')]);
  const map = {};
  (ps || []).forEach((p) => map[p.id] = { ...p, roles: (rs || []).filter((r) => r.user_id === p.id).map((r) => r.role) });
  return map;
}

async function viewPainel() {
  $app.innerHTML = '<div class="carregando">Carregando painel…</div>';
  const [todos, perfis] = await Promise.all([carregarTodos(), carregarPerfis()]);
  const reais = todos.filter((a) => !a.treino && a.status !== 'rascunho');
  const n = reais.length;
  const cont = (f) => reais.filter(f).length;
  const porCor = { vermelho: cont((a) => a.cor === 'vermelho'), amarelo: cont((a) => a.cor === 'amarelo'), verde: cont((a) => a.cor === 'verde') };
  const grav = {}; reais.forEach((a) => { if (a.cor) { const k = a.cor + ' ' + (a.gravidade || ''); grav[k] = (grav[k] || 0) + 1; } });
  const mediaRoda = {}; L.RODA.forEach((r) => { const v = reais.map((a) => a.dados?.roda?.[r.id]).filter((x) => x !== undefined); mediaRoda[r.id] = v.length ? v.reduce((s, x) => s + Number(x), 0) / v.length : 0; });
  const comFalta = cont((a) => Number(a.total_entra || 0) - Number(a.total_sai || 0) < 0);
  const rpps = reais.map((a) => a.renda_por_pessoa).filter((x) => x !== null && x !== undefined).map(Number);
  const encs = {}; reais.forEach((a) => (a.dados?.orientar?.enc || []).forEach((e) => encs[e] = (encs[e] || 0) + 1));
  const riscos = todos.filter((a) => a.risco && !a.treino);
  const hj = hoje();
  const acomp = reais.filter((a) => a.status === 'entregue').map((a) => ({ a, j: L.janelaAcompanhamento(a.data) }));
  const naJanela = acomp.filter((x) => x.j.de <= hj && hj <= x.j.ate);
  const atrasados = acomp.filter((x) => hj > x.j.ate);
  const rascunhos = todos.filter((a) => a.status === 'rascunho' && !a.treino).length;
  const barra = (v, max, cor) => `<div class="barra"><div style="width:${max ? (v / max) * 100 : 0}%;background:${cor}"></div></div>`;
  $app.innerHTML = `<h1>Painel da coordenação</h1><p class="noprint"><a href="#/admin/config">Valores de referência (Bolsa Família, BPC, tarifas)</a></p>
  ${riscos.length ? `<div class="card" style="border-color:var(--vermelho)"><h2 class="c-vermelho">Situações de risco (${riscos.length})</h2><div class="lista">${riscos.map((a) => `<div class="item"><div class="grow"><b>Ficha nº ${a.numero}</b> · ${dataBR(a.data)} · voluntário(a): ${esc(perfis[a.voluntario_id]?.nome || '—')}<br>${a.risco_coord_avisada ? '<span class="c-verde">coordenação avisada</span>' : '<span class="c-vermelho">coordenação NÃO marcada como avisada</span>'} · ${esc(a.dados?.risco?.ajuda === 'aceitou' ? 'aceitou ajuda' : a.dados?.risco?.ajuda === 'nao_aceitou' ? 'não aceitou ajuda' : '')}</div><a class="btn peq" href="#/admin/atendimento/${a.id}">Abrir</a></div>`).join('')}</div></div>` : ''}
  <div class="grid4"><div class="card"><div class="muted">Atendimentos entregues</div><div class="kpi">${n}</div></div>
  <div class="card"><div class="muted">Em andamento</div><div class="kpi">${rascunhos}</div></div>
  <div class="card"><div class="muted">Com falta no mês</div><div class="kpi">${n ? Math.round(comFalta / n * 100) : 0}%</div></div>
  <div class="card"><div class="muted">Renda por pessoa (média)</div><div class="kpi" style="font-size:1.3rem">${rpps.length ? L.brl(rpps.reduce((s, x) => s + x, 0) / rpps.length) : '—'}</div></div></div>
  <div class="grid2"><div class="card"><h3>Semáforo</h3>${['vermelho', 'amarelo', 'verde'].map((c) => `<p>${pil(c)} <b>${porCor[c]}</b></p>${barra(porCor[c], n, `var(--${c})`)}`).join('')}
  <h4>Por gravidade</h4>${Object.entries(grav).sort().map(([k, v]) => `<p class="muted">${esc(k)}: <b>${v}</b></p>`).join('') || '<p class="muted">—</p>'}</div>
  <div class="card"><h3>Roda Financeira (média)</h3>${radarSVG(mediaRoda)}</div></div>
  <div class="grid2"><div class="card"><h3>Encaminhamentos mais indicados</h3>${Object.entries(encs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<p>${esc(nomeEnc(k).split(':')[0])} <b>${v}</b></p>${barra(v, n, 'var(--terra)')}`).join('') || '<p class="muted">—</p>'}</div>
  <div class="card"><h3>Acompanhamento (45–60 dias)</h3><p>Na janela agora: <b>${naJanela.length}</b> · Atrasados: <b class="c-vermelho">${atrasados.length}</b></p><a class="btn sec peq" href="#/admin/acompanhamento">Ver lista</a></div></div>
  <div class="card"><h3>Por voluntário</h3><table class="tab"><tr><th>Voluntário(a)</th><th>Entregues</th><th>Vermelho</th><th>Amarelo</th><th>Verde</th></tr>
  ${Object.values(perfis).map((p) => { const meus = reais.filter((a) => a.voluntario_id === p.id); return `<tr><td><a href="#/admin/atendimentos?v=${p.id}">${esc(p.nome || p.email)}</a></td><td>${meus.length}</td><td>${meus.filter((a) => a.cor === 'vermelho').length}</td><td>${meus.filter((a) => a.cor === 'amarelo').length}</td><td>${meus.filter((a) => a.cor === 'verde').length}</td></tr>`; }).join('')}</table></div>`;
}

async function viewAdminAtendimentos(params) {
  $app.innerHTML = '<div class="carregando">Carregando…</div>';
  const [todos, perfis] = await Promise.all([carregarTodos(), carregarPerfis()]);
  const filtro = { v: params.get('v') || '', cor: '', status: '', treino: 'nao', q: '' };
  const desenhar = () => {
    const lst = todos.filter((a) => (!filtro.v || a.voluntario_id === filtro.v) && (!filtro.cor || a.cor === filtro.cor) && (!filtro.status || a.status === filtro.status) && (filtro.treino === 'todos' || (filtro.treino === 'sim') === a.treino)
      && (!filtro.q || (String(a.numero) + ' ' + (a.nome || '')).toLowerCase().includes(filtro.q)));
    document.getElementById('tab').innerHTML = `<tr><th>Nº</th><th>Data</th><th>Família</th><th>Voluntário(a)</th><th>Semáforo</th><th>Status</th><th></th></tr>` +
      lst.map((a) => `<tr><td>${a.numero}</td><td>${dataBR(a.data)}</td><td>${a.anonimizado ? '<i>dados apagados</i>' : esc(a.nome || '—')}${a.risco ? ' <span class="pilula vermelho">risco</span>' : ''}${a.treino ? ' <span class="tag">treino</span>' : ''}</td><td>${esc(perfis[a.voluntario_id]?.nome || '—')}</td><td>${pil(a.cor, a.gravidade)}</td><td>${esc(a.status)}</td><td style="white-space:nowrap"><a class="btn peq" href="#/admin/atendimento/${a.id}">Abrir</a> <a class="btn sec peq" href="#/ficha/${a.id}/0">Editar</a> <button class="btn perigo peq" data-excluir="${a.id}" data-num="${a.numero}">Excluir</button></td></tr>`).join('');
    document.getElementById('qtd').textContent = `${lst.length} atendimento(s)`;
    document.querySelectorAll('[data-excluir]').forEach((b) => b.onclick = async () => {
      if (!(await confirmar(`Excluir a ficha nº ${esc(b.dataset.num)} inteira, com o acompanhamento? Isso não pode ser desfeito.`, 'Excluir'))) return;
      const { error } = await sb.from('atendimentos').delete().eq('id', b.dataset.excluir);
      if (error) return erro(error);
      todos.splice(todos.findIndex((x) => x.id === b.dataset.excluir), 1); toast('Ficha excluída.'); desenhar();
    });
  };
  $app.innerHTML = `<h1>Atendimentos</h1><div class="card noprint"><div class="grid4">
  <label class="campo"><span>Voluntário(a)</span><select id="fv"><option value="">Todos</option>${Object.values(perfis).map((p) => `<option value="${p.id}" ${filtro.v === p.id ? 'selected' : ''}>${esc(p.nome || p.email)}</option>`).join('')}</select></label>
  <label class="campo"><span>Cor</span><select id="fc"><option value="">Todas</option><option value="vermelho">Vermelho</option><option value="amarelo">Amarelo</option><option value="verde">Verde</option></select></label>
  <label class="campo"><span>Status</span><select id="fs"><option value="">Todos</option><option value="rascunho">Em andamento</option><option value="entregue">Entregue</option><option value="acompanhado">Acompanhado</option></select></label>
  <label class="campo"><span>Treino</span><select id="ft"><option value="nao">Sem treino</option><option value="sim">Só treino</option><option value="todos">Todos</option></select></label></div>
  <input type="text" id="fq" placeholder="Buscar por nº ou nome">
  <div class="acoes"><button class="btn sec peq" id="csv">Exportar CSV</button></div></div>
  <p class="muted" id="qtd"></p><div class="card" style="overflow-x:auto"><table class="tab" id="tab"></table></div>`;
  const on = (id, k) => document.getElementById(id).oninput = (e) => { filtro[k] = k === 'q' ? e.target.value.toLowerCase() : e.target.value; desenhar(); };
  on('fv', 'v'); on('fc', 'cor'); on('fs', 'status'); on('ft', 'treino'); on('fq', 'q');
  document.getElementById('csv').onclick = () => exportarCSV(todos.filter((a) => !a.treino), perfis);
  desenhar();
}

function baixar(nome, texto, tipo = 'text/csv;charset=utf-8') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + texto], { type: tipo })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const csvLinha = (arr) => arr.map((v) => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';');
function exportarCSV(lista, perfis) {
  const cab = ['numero', 'data', 'status', 'voluntario', 'nome', 'telefone', 'cor', 'gravidade', 'total_3a', 'total_3c', 'entra', 'sai', 'saldo', 'renda_por_pessoa', 'pessoas', 'risco', 'coordenacao_avisada', 'encaminhamentos', 'proximo_passo', 'passo_ate', ...L.RODA.map((r) => 'roda_' + r.id)];
  const linhas = lista.map((a) => { const d = a.dados || {}; return csvLinha([a.numero, a.data, a.status, perfis[a.voluntario_id]?.nome || '', a.nome || '', a.telefone || '', a.cor || '', a.gravidade || '', a.total_3a, a.total_3c, a.total_entra, a.total_sai, (a.total_entra ?? 0) - (a.total_sai ?? 0), a.renda_por_pessoa, L.totalPessoas(d.familia), a.risco ? 'sim' : 'não', a.risco_coord_avisada ? 'sim' : 'não', [...(d.orientar?.enc || []).map((e) => nomeEnc(e).split(':')[0]), ...(d.orientar?.outro ? ['Outro: ' + d.orientar.outro] : [])].join(', '), d.passo?.oque || '', d.passo?.ate || '', ...L.RODA.map((r) => d.roda?.[r.id] ?? '')]); });
  baixar(`atendimentos-${hoje()}.csv`, [csvLinha(cab), ...linhas].join('\n'));
}

async function viewAdminAtendimento(id) {
  $app.innerHTML = '<div class="carregando">Carregando…</div>';
  const [{ data: a, error }, perfis, { data: acs }] = await Promise.all([
    sb.from('atendimentos').select('*').eq('id', id).maybeSingle(), carregarPerfis(),
    sb.from('acompanhamentos').select('*').eq('atendimento_id', id).order('data'),
  ]);
  if (error || !a) { $app.innerHTML = '<div class="card">Atendimento não encontrado.</div>'; return; }
  const d = a.dados || {};
  const m = L.mapaDoMes(d.mapa, d.familia);
  const j = L.janelaAcompanhamento(a.data);
  const lbl = (lista, id) => lista.find((x) => x.id === id)?.label || id;
  const sim = (v) => ({ sim: 'Sim', nao: 'Não', asvezes: 'Às vezes' }[v] || v || '—');
  const ultimaRoda = acs?.length ? acs[acs.length - 1].roda : null;
  $app.innerHTML = `<p class="noprint"><a href="#/admin/atendimentos">← Atendimentos</a></p>
  <div class="card"><h1>Ficha nº ${a.numero} ${a.treino ? '<span class="tag">treino</span>' : ''}</h1>
  <p>${dataBR(a.data)} · Voluntário(a): <b>${esc(perfis[a.voluntario_id]?.nome || '—')}</b> · Status: <b>${esc(a.status)}</b></p>
  ${a.anonimizado ? '<p class="aviso">Os dados pessoais desta família foram apagados a pedido dela. Ficaram só os números para estatística.</p>' : `<p><b>${esc(a.nome || '—')}</b> · ${a.telefone ? `<a href="tel:${esc(a.telefone.replace(/\D/g, ''))}">${esc(a.telefone)}</a>` : '—'} ${d.acompanhar?.melhorHorario ? '· melhor horário: ' + esc(d.acompanhar.melhorHorario) : ''}</p>`}
  ${a.risco ? `<p class="alerta"><b>Situação de risco</b> · ${a.risco_coord_avisada ? 'coordenação avisada' : 'coordenação não marcada como avisada'} · ${esc(d.risco?.ajuda === 'aceitou' ? 'aceitou ajuda' : d.risco?.ajuda === 'nao_aceitou' ? 'não aceitou ajuda' : '')}</p>` : ''}
  ${a.cor ? semaforoHTML(a.cor, a.gravidade) : ''}<p class="muted">3A: ${a.total_3a ?? '—'} · 3C: ${a.total_3c ?? '—'}</p></div>
  <div class="grid2"><div class="card"><h3>Roda Financeira</h3>${radarSVG(ultimaRoda || d.roda, ultimaRoda ? d.roda : null)}${d.acolher?.sono ? `<p><b>O que tira o sono:</b> ${esc(d.acolher.sono)}</p>` : ''}</div>
  <div class="card"><h3>Mapa do mês</h3><table class="tab">${L.ENTRADAS.map((e) => `<tr><td>${esc(e.label)}</td><td>${L.brl(L.num(d.mapa?.entra?.[e.id]))}</td></tr>`).join('')}<tr><td><b>Total que entra</b></td><td><b>${L.brl(m.entra)}</b></td></tr>
  ${L.SAIDAS.map((e) => `<tr><td>${esc(e.label)}</td><td>${L.brl(L.num(d.mapa?.sai?.[e.id]))}</td></tr>`).join('')}<tr><td><b>Total que sai</b></td><td><b>${L.brl(m.sai)}</b></td></tr>
  <tr><td><b>${m.saldo >= 0 ? 'Sobra' : 'Falta'}</b></td><td><b>${L.brl(Math.abs(m.saldo))}</b></td></tr><tr><td>Renda por pessoa (${m.pessoas} pessoas)</td><td>${m.pessoas ? L.brl(m.rendaPorPessoa) : '—'}</td></tr></table></div></div>
  <div class="card"><h3>Família</h3><table class="tab">
  <tr><td>Moram na casa</td><td>${L.num(d.familia?.adultos)} adultos · ${L.num(d.familia?.criancas06)} até 6 · ${L.num(d.familia?.jovens717)} de 7 a 17 · ${L.num(d.familia?.idosos)} idosos</td></tr>
  <tr><td>Situações</td><td>${['gestante', 'pcd', 'neuro', 'doenca', 'idoso65'].filter((k) => d.familia?.[k]).map((k) => ({ gestante: 'gestante', pcd: 'pessoa com deficiência', neuro: 'neurodivergente', doenca: 'doença grave', idoso65: 'idoso 65+' }[k])).join(', ') || '—'}</td></tr>
  <tr><td>Trabalham · mãe/pai solo</td><td>${esc(d.familia?.trabalham || '—')} · ${sim(d.familia?.solo)}</td></tr>
  <tr><td>De onde vem o dinheiro</td><td>${esc((d.familia?.fontes || []).join(', ') || '—')} ${esc(d.familia?.fonteOutro || '')}</td></tr>
  <tr><td>MEI · CadÚnico · Bolsa Família</td><td>${esc(d.familia?.mei || '—')} · ${esc(d.familia?.cadunico || '—')} · ${esc(d.familia?.bolsa || '—')}</td></tr>
  <tr><td>Moradia · luz/água no nome</td><td>${esc(d.familia?.moradia || '—')} · luz ${sim(d.familia?.luzNome)} / água ${sim(d.familia?.aguaNome)}</td></tr>
  <tr><td>Escola</td><td>${esc(d.familia?.escola || '—')}</td></tr></table></div>
  <div class="grid2"><div class="card"><h3>3A — O básico</h3><table class="tab">${L.PERGUNTAS_3A.map((p) => `<tr><td>${esc(p.texto)}</td><td>${sim(d.diag3a?.[p.id])}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>3C — Dívidas e fragilidades</h3><table class="tab">${L.PERGUNTAS_3C.map((p) => `<tr><td>${esc(p.texto)}</td><td>${sim(d.diag3c?.[p.id])}</td></tr>`).join('')}</table></div></div>
  <div class="card"><h3>Dívidas</h3>${(d.dividas || []).length ? `<table class="tab"><tr><th>Com quem</th><th>Tipo</th><th>Valor</th><th>Desde</th><th>Serasa</th><th>Oferta</th></tr>${d.dividas.map((x) => `<tr><td>${esc(x.credor || '—')}</td><td>${esc(x.tipo || '')}</td><td>${L.brl(L.num(x.valor))}</td><td>${esc(x.desde || '')}</td><td>${sim(x.serasa)}</td><td>${esc(x.acordo || '')}</td></tr>`).join('')}</table>` : '<p class="muted">Nenhuma dívida listada.</p>'}<p>App do Serasa: ${esc(d.serasa || '—')}</p></div>
  <div class="card"><h3>Proteção e reserva</h3><p>Reserva: ${esc(d.protecao?.reserva || '—')} · Onde guarda: ${esc(d.protecao?.onde || '—')} · Seguro sem saber: ${sim(d.protecao?.seguro)} · Golpe: ${sim(d.protecao?.golpe)}</p>${d.protecao?.sonho ? `<p><b>Sonho:</b> ${esc(d.protecao.sonho)}</p>` : ''}</div>
  <div class="card"><h3>Prioridade e orientação</h3><p><b>Foco FOPM:</b> ${(d.priorizar?.foco || []).map((f) => esc(lbl(L.FOPM, f))).join(' · ') || '—'}</p>${d.priorizar?.primeiro ? `<p><b>O que vem primeiro:</b> ${esc(d.priorizar.primeiro)}</p>` : ''}
  <p><b>Encaminhamentos:</b></p><ul>${(d.orientar?.enc || []).map((e) => `<li>${esc(nomeEnc(e))}${d.orientar?.encOpc?.[e] ? ' — ' + esc(d.orientar.encOpc[e]) : ''}</li>`).join('')}${d.orientar?.outro ? `<li>Outro: ${esc(d.orientar.outro)}</li>` : ''}${!(d.orientar?.enc || []).length && !d.orientar?.outro ? '<li>—</li>' : ''}</ul>
  <p><b>Talentos:</b> ${L.TALENTOS.filter((t) => d.orientar?.talentos?.[t.id]?.marcado).map((t) => esc(t.label.split(':')[0]) + (d.orientar.talentos[t.id].quem ? ` (${esc(d.orientar.talentos[t.id].quem)})` : '')).join(' · ') || '—'}</p>
  <p><b>Recursos:</b> ${(d.orientar?.recursos || []).map((r) => esc(lbl(L.RECURSOS, r))).join(' · ') || '—'}</p></div>
  <div class="card"><h3>Próximo passo</h3><table class="tab"><tr><td>O que vai fazer</td><td>${esc(d.passo?.oque || '—')}</td></tr><tr><td>Quanto, onde ou com quem</td><td>${esc(d.passo?.quanto || '—')}</td></tr><tr><td>Até quando</td><td>${dataBR(d.passo?.ate)}</td></tr><tr><td>Quem vai fazer</td><td>${esc(d.passo?.quem || '—')}</td></tr><tr><td>Levar</td><td>${esc(d.passo?.levar || '—')}</td></tr><tr><td>O que pode atrapalhar</td><td>${esc(d.passo?.atrapalhar || '—')}</td></tr></table>
  ${d.acompanhar?.observacoes ? `<p><b>Observações:</b> ${esc(d.acompanhar.observacoes)}</p>` : ''}${d.acolher?.assinatura ? `<p><b>Assinatura:</b><br><img src="${d.acolher.assinatura.startsWith('data:image/png') ? d.acolher.assinatura : ''}" alt="assinatura" style="max-width:260px;border:1px solid var(--linha);border-radius:8px"></p>` : ''}</div>
  <div class="card"><h2>Acompanhamento (${dataBR(j.de)} a ${dataBR(j.ate)})</h2>
  ${(acs || []).map((x) => `<div class="card" style="background:#FDFAF5"><b>${dataBR(x.data)}</b> · conseguiu falar: ${x.conseguiu_falar ? 'sim' : 'não'} · passo feito: ${esc({ sim: 'sim', em_parte: 'em parte', nao: 'não' }[x.passo_feito] || '—')}${x.observacoes ? `<p>${esc(x.observacoes)}</p>` : ''}</div>`).join('')}
  <details class="noprint" ${acs?.length ? '' : 'open'}><summary><b>Registrar ligação de acompanhamento</b></summary><form id="facomp">
  <label class="campo"><span>Data</span><input type="date" name="data" value="${hoje()}"></label>
  <label class="chk"><input type="checkbox" name="falou" checked> Conseguiu falar com a família</label>
  <label class="campo"><span>O próximo passo foi feito?</span><select name="passo"><option value="sim">Sim</option><option value="em_parte">Em parte</option><option value="nao">Não</option></select></label>
  <h4>Roda no acompanhamento</h4>${L.RODA.map((r) => `<div class="slider"><div><b>${esc(r.label)}</b> <small>antes: ${d.roda?.[r.id] ?? '—'}</small><input type="range" min="0" max="10" name="roda_${r.id}" value="${d.roda?.[r.id] ?? 5}" oninput="this.parentElement.nextElementSibling.textContent=this.value"></div><div class="v">${d.roda?.[r.id] ?? 5}</div></div>`).join('')}
  <label class="campo"><span>Observações</span><textarea name="obs"></textarea></label>
  <div class="acoes"><button class="btn">Salvar acompanhamento</button></div></form></details></div>
  <div class="acoes noprint"><a class="btn" href="#/ficha/${a.id}/0">Editar ficha</a><button class="btn sec" onclick="window.print()">Imprimir / PDF</button>
  ${a.status === 'rascunho' ? '<button class="btn sec" id="forcar">Marcar como entregue</button>' : ''}
  ${!a.anonimizado ? '<button class="btn perigo" id="apagar">Apagar dados desta família</button>' : ''}<button class="btn perigo" id="excluir">Excluir ficha</button></div>`;
  const fa = document.getElementById('facomp');
  if (fa) fa.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(fa);
    const roda = {}; L.RODA.forEach((r) => roda[r.id] = Number(fd.get('roda_' + r.id)));
    const { error: e1 } = await sb.from('acompanhamentos').insert({ atendimento_id: id, data: fd.get('data'), conseguiu_falar: fd.get('falou') === 'on', passo_feito: fd.get('passo'), roda, observacoes: fd.get('obs') || null });
    if (e1) return erro(e1);
    if (fd.get('falou') === 'on') await sb.from('atendimentos').update({ status: 'acompanhado' }).eq('id', id);
    toast('Acompanhamento salvo.'); viewAdminAtendimento(id);
  };
  const ap = document.getElementById('apagar');
  if (ap) ap.onclick = async () => {
    if (!(await confirmar('Apagar os dados pessoais desta família (nome, telefone, assinatura, textos)? Ficam só os números anônimos para estatística. Isso não pode ser desfeito.', 'Apagar dados'))) return;
    const { error: e2 } = await sb.from('atendimentos').update({ nome: null, telefone: null, anonimizado: true, dados: L.anonimizarDados(d) }).eq('id', id);
    if (e2) return erro(e2);
    await sb.from('acompanhamentos').update({ observacoes: null }).eq('atendimento_id', id);
    toast('Dados apagados.'); viewAdminAtendimento(id);
  };
  document.getElementById('excluir').onclick = async () => {
    if (!(await confirmar('Excluir esta ficha inteira (inclusive os números)? Use só para fichas de teste ou duplicadas. Isso não pode ser desfeito.', 'Excluir'))) return;
    const { error: e3 } = await sb.from('atendimentos').delete().eq('id', id);
    if (e3) return erro(e3);
    toast('Ficha excluída.'); location.hash = '#/admin/atendimentos';
  };
  const fz = document.getElementById('forcar');
  if (fz) fz.onclick = async () => { await sb.from('atendimentos').update({ status: 'entregue', entregue_at: new Date().toISOString() }).eq('id', id); viewAdminAtendimento(id); };
}

function senhaProvisoria() { const c = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (const x of crypto.getRandomValues(new Uint32Array(8))) s += c[x % c.length]; return s; }
async function viewVoluntarios() {
  $app.innerHTML = '<div class="carregando">Carregando…</div>';
  const [perfis, todos] = await Promise.all([carregarPerfis(), carregarTodos()]);
  const lst = Object.values(perfis).sort((a, b) => (a.ativo === b.ativo ? (a.nome || '').localeCompare(b.nome || '') : a.ativo ? 1 : -1));
  $app.innerHTML = `<h1>Voluntários</h1><div class="card noprint"><h2>Cadastrar voluntário(a)</h2>
  <form id="fnovo"><div class="grid2">
  <label class="campo"><span>Nome *</span><input type="text" name="nome" required></label>
  <label class="campo"><span>Telefone</span><input type="tel" name="telefone"></label>
  <label class="campo"><span>E-mail (será o login) *</span><input type="email" name="email" required></label>
  <label class="campo"><span>Senha provisória *</span><input type="text" name="senha" minlength="6" required value="${senhaProvisoria()}"></label></div>
  <label class="chk"><input type="checkbox" name="admin"> Também é da coordenação (administrador)</label>
  <div class="acoes"><button class="btn">Cadastrar</button></div></form></div>
  <p class="muted">Quem você cadastra aqui já entra liberado. Contas marcadas como "pendente" só fazem atendimentos depois de liberadas.</p>
  <div class="card lista">${lst.map((p) => { const meus = todos.filter((a) => a.voluntario_id === p.id && !a.treino); const adm = p.roles.includes('admin'); return `<div class="item"><div class="grow"><b>${esc(p.nome || '(sem nome)')}</b> ${adm ? '<span class="tag">admin</span>' : ''} ${p.ativo ? '' : '<span class="pilula vermelho">pendente</span>'}<br><span class="muted">${esc(p.email || '')} ${p.telefone ? '· ' + esc(p.telefone) : ''} · ${meus.length} atendimento(s): ${['vermelho', 'amarelo', 'verde'].map((c) => meus.filter((a) => a.cor === c).length + ' ' + c).join(', ')}</span></div>
  <a class="btn sec peq" href="#/admin/atendimentos?v=${p.id}">Atendimentos</a>
  ${p.id === S.session.user.id ? '' : `<button class="btn peq ${p.ativo ? 'sec' : ''}" data-ativo="${p.id}" data-v="${!p.ativo}">${p.ativo ? 'Desativar' : 'Liberar acesso'}</button>
  <button class="btn sec peq" data-admin="${p.id}" data-v="${!adm}">${adm ? 'Tirar admin' : 'Tornar admin'}</button>
  <button class="btn sec peq" data-senha="${p.id}" data-nome="${esc(p.nome || p.email || '')}" data-email="${esc(p.email || '')}">Nova senha</button>`}</div>`; }).join('')}</div>`;
  document.getElementById('fnovo').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const nome = String(fd.get('nome')).trim(), email = String(fd.get('email')).trim().toLowerCase(), senha = String(fd.get('senha')), telefone = String(fd.get('telefone') || '').trim() || null, admin = fd.get('admin') === 'on';
    const btn = e.target.querySelector('button'); btn.disabled = true; btn.textContent = 'Cadastrando…';
    try {
      const tmp = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'sb-cadastro-' + Date.now() } });
      const { data, error } = await tmp.auth.signUp({ email, password: senha, options: { data: { nome, telefone } } });
      if (error) throw new Error(/registered|already/i.test(error.message) ? 'Este e-mail já tem cadastro.' : error.message);
      if (!data.user || (data.user.identities && !data.user.identities.length)) throw new Error('Este e-mail já tem cadastro.');
      await tmp.auth.signOut().catch(() => {});
      const { error: e1 } = await sb.from('profiles').update({ ativo: true, nome, telefone }).eq('id', data.user.id);
      if (e1) throw e1;
      if (admin) { const { error: e2 } = await sb.from('user_roles').insert({ user_id: data.user.id, role: 'admin' }); if (e2) throw e2; }
      const link = location.origin + location.pathname;
      const msg = `Olá, ${nome}! Seu acesso ao app Semáforo Financeiro está pronto.\nEndereço: ${link}\nE-mail: ${email}\nSenha provisória: ${senha}\nDepois de entrar, toque em "Trocar minha senha".`;
      await viewVoluntarios();
      modal(`<h2>Cadastro feito!</h2><p>Envie estes dados para ${esc(nome)}:</p><textarea id="msgcad" style="min-height:160px">${esc(msg)}</textarea><div class="acoes"><button class="btn" id="copiar">Copiar mensagem</button><button class="btn sec" data-fechar>Fechar</button></div>`, (f) => { f.querySelector('#copiar').onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Mensagem copiada.'); } catch (x) { f.querySelector('#msgcad').select(); } }; });
    } catch (err) { erro(err); btn.disabled = false; btn.textContent = 'Cadastrar'; }
  };
  $app.querySelectorAll('[data-senha]').forEach((b) => b.onclick = () => {
    const uid = b.dataset.senha, nome = b.dataset.nome, email = b.dataset.email;
    const f = modal(`<h2>Nova senha para ${esc(nome)}</h2><p class="muted">A senha atual deixa de valer. Mande a nova para a pessoa e peça para ela trocar depois de entrar.</p><label class="campo"><span>Nova senha provisória</span><input type="text" id="ns" minlength="6" value="${senhaProvisoria()}"></label><div class="acoes"><button class="btn" id="okns">Definir senha</button><button class="btn sec" data-fechar>Cancelar</button></div>`);
    f.querySelector('#okns').onclick = async () => {
      const senha = f.querySelector('#ns').value.trim();
      if (senha.length < 6) { toast('A senha precisa ter pelo menos 6 caracteres.'); return; }
      const { error } = await sb.rpc('admin_definir_senha', { _uid: uid, _senha: senha });
      if (error) return erro(error);
      const msg = `Olá, ${nome}! Sua senha do app Semáforo Financeiro foi trocada.\nEndereço: ${location.origin + location.pathname}\nE-mail: ${email}\nNova senha: ${senha}\nDepois de entrar, toque em "Trocar minha senha".`;
      f.querySelector('.modal').innerHTML = `<h2>Senha trocada!</h2><p>Envie para ${esc(nome)}:</p><textarea id="msgns" style="min-height:160px">${esc(msg)}</textarea><div class="acoes"><button class="btn" id="cpns">Copiar mensagem</button><button class="btn sec" id="fchns">Fechar</button></div>`;
      f.querySelector('#cpns').onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Mensagem copiada.'); } catch (x) { f.querySelector('#msgns').select(); } };
      f.querySelector('#fchns').onclick = () => f.remove();
    };
  });
  $app.querySelectorAll('[data-ativo]').forEach((b) => b.onclick = async () => { const { error } = await sb.from('profiles').update({ ativo: b.dataset.v === 'true' }).eq('id', b.dataset.ativo); if (error) return erro(error); viewVoluntarios(); });
  $app.querySelectorAll('[data-admin]').forEach((b) => b.onclick = async () => {
    const uid = b.dataset.admin; const tornar = b.dataset.v === 'true';
    if (!(await confirmar(tornar ? 'Tornar esta pessoa administradora? Ela passa a ver todos os atendimentos e dados das famílias.' : 'Tirar o acesso de administrador desta pessoa?', tornar ? 'Tornar admin' : 'Tirar admin'))) return;
    const { error } = tornar ? await sb.from('user_roles').insert({ user_id: uid, role: 'admin' }) : await sb.from('user_roles').delete().eq('user_id', uid).eq('role', 'admin');
    if (error) return erro(error); viewVoluntarios();
  });
}

async function viewAcompanhamento() {
  $app.innerHTML = '<div class="carregando">Carregando…</div>';
  const [todos, perfis] = await Promise.all([carregarTodos(), carregarPerfis()]);
  const hj = hoje();
  const lst = todos.filter((a) => !a.treino && a.status === 'entregue' && !a.anonimizado).map((a) => ({ a, j: L.janelaAcompanhamento(a.data) }))
    .map((x) => ({ ...x, sit: hj > x.j.ate ? 'atrasado' : hj >= x.j.de ? 'agora' : 'futuro' })).sort((x, y) => x.j.de.localeCompare(y.j.de));
  const grupo = (sit, tit) => { const g = lst.filter((x) => x.sit === sit); return `<div class="card"><h2>${tit} (${g.length})</h2><div class="lista">${g.map(({ a, j }) => `<div class="item"><div class="grow"><b>${esc(a.nome || '—')}</b> · ficha nº ${a.numero} ${pil(a.cor, a.gravidade)}<br><span class="muted">${a.telefone ? `<a href="tel:${esc(a.telefone.replace(/\D/g, ''))}">${esc(a.telefone)}</a>` : ''} · ligar de ${dataBR(j.de)} a ${dataBR(j.ate)} · ${esc(a.dados?.acompanhar?.melhorHorario || '')} · voluntário(a): ${esc(perfis[a.voluntario_id]?.nome || '—')}</span><br><span class="muted">Passo: ${esc(a.dados?.passo?.oque || '—')}</span></div><a class="btn peq" href="#/admin/atendimento/${a.id}">Registrar</a></div>`).join('') || '<p class="muted">Nenhum.</p>'}</div></div>`; };
  $app.innerHTML = `<h1>Acompanhamento — 45 a 60 dias</h1>${grupo('atrasado', 'Atrasados')}${grupo('agora', 'Ligar agora')}${grupo('futuro', 'Próximos')}`;
}

async function viewRelatorio() {
  $app.innerHTML = '<div class="carregando">Carregando…</div>';
  const todos = await carregarTodos();
  const [{ data: acs }] = await Promise.all([sb.from('acompanhamentos').select('*')]);
  const reais = todos.filter((a) => !a.treino && a.status !== 'rascunho');
  const n = reais.length;
  const cont = (f) => reais.filter(f).length;
  const linhas = [];
  const add = (k, v) => linhas.push([k, v]);
  add('Famílias atendidas', n);
  ['vermelho', 'amarelo', 'verde'].forEach((c) => add(`Semáforo ${c}`, cont((a) => a.cor === c)));
  ['vermelho', 'amarelo'].forEach((c) => ['leve', 'moderada', 'grave'].forEach((g) => add(`${c} ${g}`, cont((a) => a.cor === c && a.gravidade === g))));
  add('Com falta de dinheiro no mês', cont((a) => Number(a.total_entra || 0) < Number(a.total_sai || 0)));
  const rpps = reais.map((a) => a.renda_por_pessoa).filter((x) => x != null).map(Number);
  add('Renda por pessoa média (R$)', rpps.length ? (rpps.reduce((s, x) => s + x, 0) / rpps.length).toFixed(2) : '');
  L.ENCAMINHAMENTOS.forEach((e) => add('Encaminhamento: ' + e.label.split(':')[0], cont((a) => (a.dados?.orientar?.enc || []).includes(e.id))));
  (S.servicos || []).forEach((s) => add('Encaminhamento: ' + s.nome, cont((a) => (a.dados?.orientar?.enc || []).includes('srv:' + s.id))));
  add('Encaminhamento: outro (escrito na ficha)', cont((a) => !!a.dados?.orientar?.outro));
  const ultimo = {}; (acs || []).forEach((x) => { if (!ultimo[x.atendimento_id] || ultimo[x.atendimento_id].data < x.data) ultimo[x.atendimento_id] = x; });
  const ac = Object.values(ultimo);
  add('Famílias acompanhadas (45–60 dias)', ac.filter((x) => x.conseguiu_falar).length);
  add('Próximo passo cumprido (sim)', ac.filter((x) => x.passo_feito === 'sim').length);
  add('Próximo passo cumprido (em parte)', ac.filter((x) => x.passo_feito === 'em_parte').length);
  const mediaAntes = {}, mediaDepois = {};
  L.RODA.forEach((r) => {
    const pares = ac.filter((x) => x.roda).map((x) => [reais.find((a) => a.id === x.atendimento_id)?.dados?.roda?.[r.id], x.roda[r.id]]).filter(([b]) => b != null);
    mediaAntes[r.id] = pares.length ? pares.reduce((s, p) => s + Number(p[0]), 0) / pares.length : 0;
    mediaDepois[r.id] = pares.length ? pares.reduce((s, p) => s + Number(p[1]), 0) / pares.length : 0;
    add(`Roda média — ${r.label} (antes → depois)`, pares.length ? `${mediaAntes[r.id].toFixed(1)} → ${mediaDepois[r.id].toFixed(1)}` : '');
  });
  $app.innerHTML = `<h1>Relatório para a empresa apoiadora</h1><p class="info">Visão agregada e <b>anônima</b>: sem nome, telefone ou número de ficha.</p>
  <div class="acoes noprint"><button class="btn" id="csvr">Exportar CSV</button><button class="btn sec" onclick="window.print()">Imprimir / PDF</button></div>
  <div class="grid2"><div class="card"><table class="tab">${linhas.map(([k, v]) => `<tr><td>${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('')}</table></div>
  <div class="card"><h3>Evolução média da Roda</h3>${ac.length ? radarSVG(mediaDepois, mediaAntes) : '<p class="muted">Ainda não há acompanhamentos registrados.</p>'}</div></div>`;
  document.getElementById('csvr').onclick = () => baixar(`relatorio-anonimo-${hoje()}.csv`, [csvLinha(['indicador', 'valor']), ...linhas.map(csvLinha)].join('\n'));
}

async function viewConfig() {
  const r = S.ref;
  $app.innerHTML = `<h1>Valores de referência</h1><div class="card"><p class="muted">Usados para mostrar "Possíveis direitos" na Etapa 3B. Atualize quando as regras mudarem.</p>
  <form id="f"><div class="grid2">
  <label class="campo"><span>Salário mínimo (R$)</span><input type="number" step="0.01" name="salario_minimo" value="${r.salario_minimo}"></label>
  <label class="campo"><span>Bolsa Família: renda por pessoa até (R$)</span><input type="number" step="0.01" name="bolsa_familia" value="${r.bolsa_familia}"></label>
  <label class="campo"><span>BPC: renda por pessoa até (R$)</span><input type="number" step="0.01" name="bpc" value="${r.bpc}"></label>
  <label class="campo"><span>Tarifa Social (luz e Sabesp): até (R$)</span><input type="number" step="0.01" name="tarifa_social" value="${r.tarifa_social}"></label>
  <label class="campo"><span>Desconto Social na luz: até (R$)</span><input type="number" step="0.01" name="desconto_social" value="${r.desconto_social}"></label></div>
  <div class="acoes"><button class="btn">Salvar</button></div></form></div>`;
  document.getElementById('f').onsubmit = async (e) => {
    e.preventDefault();
    const v = {}; for (const [k, x] of new FormData(e.target)) v[k] = Number(x);
    const { error } = await sb.from('configuracoes').upsert({ chave: 'referencias', valor: v, updated_at: new Date().toISOString() });
    if (error) return erro(error); S.ref = { ...L.REFERENCIAS_PADRAO, ...v }; toast('Valores salvos.');
  };
}

async function viewServicos() {
  const { data, error } = await sb.from('servicos').select('*').order('ordem').order('nome');
  if (error) return erro(error);
  S.servicos = data;
  $app.innerHTML = `<h1>Serviços da rede</h1><p class="muted">Serviços além dos que já vêm na ficha. Os ativos aparecem para os voluntários na Etapa 5 (Orientar) e no Guia, em "Rede de apoio em Interlagos".</p>
  <div class="card"><h2 id="tform">Novo serviço</h2><form id="fsrv"><input type="hidden" name="srvid">
  <label class="campo"><span>Nome do serviço *</span><input type="text" name="nome" required placeholder="Ex.: Supletivo gratuito — Escola Santa Maria"></label>
  <label class="campo"><span>Contato (telefone, endereço, site)</span><input type="text" name="contato" placeholder="Ex.: (11) 2198-0659"></label>
  <label class="campo"><span>Para quem é / observações</span><textarea name="descricao"></textarea></label>
  <div class="acoes"><button class="btn">Salvar serviço</button><button class="btn sec" type="button" id="limpar">Limpar</button></div></form></div>
  <div class="card lista">${data.map((s) => `<div class="item"><div class="grow"><b>${esc(s.nome)}</b> ${s.ativo ? '' : '<span class="pilula cinza">inativo</span>'}<br><span class="muted">${esc(s.contato || '')}${s.descricao ? ' · ' + esc(s.descricao) : ''}</span></div>
  <button class="btn sec peq" data-editar="${s.id}">Editar</button><button class="btn sec peq" data-ativar="${s.id}" data-v="${!s.ativo}">${s.ativo ? 'Desativar' : 'Ativar'}</button><button class="btn perigo peq" data-apagar="${s.id}">Excluir</button></div>`).join('') || '<p class="muted">Nenhum serviço cadastrado ainda.</p>'}</div>`;
  const f = document.getElementById('fsrv'); const el = f.elements;
  document.getElementById('limpar').onclick = () => { f.reset(); el.srvid.value = ''; document.getElementById('tform').textContent = 'Novo serviço'; };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const linha = { nome: el.nome.value.trim(), contato: el.contato.value.trim() || null, descricao: el.descricao.value.trim() || null };
    const id = el.srvid.value;
    const { error: e1 } = id ? await sb.from('servicos').update(linha).eq('id', id) : await sb.from('servicos').insert(linha);
    if (e1) return erro(e1);
    toast('Serviço salvo.'); viewServicos();
  };
  $app.querySelectorAll('[data-editar]').forEach((b) => b.onclick = () => { const s = data.find((x) => x.id === b.dataset.editar); el.srvid.value = s.id; el.nome.value = s.nome; el.contato.value = s.contato || ''; el.descricao.value = s.descricao || ''; document.getElementById('tform').textContent = 'Editar serviço'; f.scrollIntoView({ behavior: 'smooth' }); });
  $app.querySelectorAll('[data-ativar]').forEach((b) => b.onclick = async () => { const { error: e2 } = await sb.from('servicos').update({ ativo: b.dataset.v === 'true' }).eq('id', b.dataset.ativar); if (e2) return erro(e2); viewServicos(); });
  $app.querySelectorAll('[data-apagar]').forEach((b) => b.onclick = async () => { if (!(await confirmar('Excluir este serviço? As fichas que já indicaram esse serviço vão mostrar "Serviço removido". Para só esconder dos voluntários, use Desativar.', 'Excluir'))) return; const { error: e3 } = await sb.from('servicos').delete().eq('id', b.dataset.apagar); if (e3) return erro(e3); viewServicos(); });
}

// ---------- roteador ----------
async function rota() {
  const h = location.hash || '#/';
  const [path, qs] = h.slice(1).split('?');
  const params = new URLSearchParams(qs || '');
  const p = path.split('/').filter(Boolean);
  if (p[0] !== 'ficha') { F = null; document.getElementById('fab')?.remove(); }
  renderTopo();
  document.body.classList.toggle('em-ficha', p[0] === 'ficha');
  window.scrollTo(0, 0);
  if (p[0] === 'nova-senha') return viewNovaSenha();
  if (!S.session) {
    if (p[0] === 'criar-conta') return viewLogin('criar');
    if (p[0] === 'esqueci') return viewEsqueci();
    return viewLogin('entrar');
  }
  if (p[0] === 'sair') { await sb.auth.signOut(); location.hash = '#/login'; return; }
  if (p[0] === 'guia') return viewGuia(p[1]);
  if (!S.perfil?.ativo) return viewPendente();
  if (p[0] === 'ficha') return viewFicha(p[1], p[2]);
  if (p[0] === 'treino') return viewTreino();
  if (p[0] === 'admin') {
    if (!S.admin) { location.hash = '#/'; return; }
    if (!p[1]) return viewPainel();
    if (p[1] === 'atendimentos') return viewAdminAtendimentos(params);
    if (p[1] === 'atendimento') return viewAdminAtendimento(p[2]);
    if (p[1] === 'voluntarios') return viewVoluntarios();
    if (p[1] === 'acompanhamento') return viewAcompanhamento();
    if (p[1] === 'relatorio') return viewRelatorio();
    if (p[1] === 'config') return viewConfig();
    if (p[1] === 'servicos') return viewServicos();
  }
  return viewInicio();
}

// botão de olho (mostrar/ocultar) em todo campo de senha
const OLHO_ABERTO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const OLHO_FECHADO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
function olhoSenha(root = document) {
  root.querySelectorAll('input[type=password]:not([data-olho])').forEach((inp) => {
    inp.dataset.olho = '1';
    const w = document.createElement('div'); w.className = 'senha-wrap';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'olho'; b.innerHTML = OLHO_ABERTO; b.title = 'Mostrar senha'; b.setAttribute('aria-label', 'Mostrar senha');
    b.onclick = () => { const ver = inp.type === 'password'; inp.type = ver ? 'text' : 'password'; b.innerHTML = ver ? OLHO_FECHADO : OLHO_ABERTO; b.title = ver ? 'Ocultar senha' : 'Mostrar senha'; b.setAttribute('aria-label', b.title); };
    w.appendChild(b);
  });
}
new MutationObserver(() => olhoSenha()).observe(document.body, { childList: true, subtree: true });

// atualização automática: se o site tiver versão nova, recarrega sem usar a cópia antiga guardada no aparelho
const VERSAO = '12';
fetch('versao.txt?' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then((v) => {
  v = (v || '').trim();
  if (!v || v === VERSAO) return;
  try { if (sessionStorage.getItem('atualizou-' + v)) return; sessionStorage.setItem('atualizou-' + v, '1'); } catch (e) { void e; }
  const u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.toString());
}).catch(() => {});

window.addEventListener('hashchange', rota);
let iniciado = false;
sb.auth.onAuthStateChange((ev, session) => {
  // não chamar o Supabase dentro do callback (evita travamento): adia
  setTimeout(async () => {
    if (ev === 'PASSWORD_RECOVERY') { S.session = session; location.hash = '#/nova-senha'; return; }
    const mudou = !iniciado || (S.session?.user?.id || null) !== (session?.user?.id || null);
    S.session = session;
    if (!mudou) return;
    iniciado = true;
    if (session) { await carregarPerfil(); if (['#/login', '#/criar-conta', '', '#/sair'].includes(location.hash)) location.hash = '#/'; }
    else { S.perfil = null; S.admin = false; }
    rota();
  }, 0);
});
