// Regras da metodologia Semáforo Financeiro (funções puras, testáveis)

export const PONTOS = { nao: 0, asvezes: 1, sim: 2 };
export const PONTOS_INVERTIDOS = { nao: 2, asvezes: 1, sim: 0 };

export const PERGUNTAS_3A = [
  { id: 'q1', texto: 'Faltou comida em casa ou alguém deixou de comer para outro comer?' },
  { id: 'q2', texto: 'O aluguel atrasou ou a família corre risco de perder a casa?' },
  { id: 'q3', texto: 'A luz ou a água foi cortada, ou chegou aviso de corte?' },
  { id: 'q4', texto: 'Faltou gás, ou precisou cozinhar com lenha ou álcool?' },
  { id: 'q5', texto: 'Alguém deixou de comprar remédio ou de ir ao médico por falta de dinheiro?' },
  { id: 'q6', texto: 'Alguém deixou de ir ao trabalho, à escola ou ao posto por falta de dinheiro da condução?' },
];

export const PERGUNTAS_3C = [
  { id: 'q7', texto: 'Tem conta atrasada (luz, água, boleto, loja, crediário)?' },
  { id: 'q8', texto: 'Usa cartão, cheque especial, empréstimo ou fiado para fechar o mês?' },
  { id: 'q9', texto: 'Alguém da casa está com o nome negativado ("nome sujo")?' },
  { id: 'q10', texto: 'Alguma parcela aperta o dinheiro da comida ou das contas da casa?' },
  { id: 'q11', texto: 'A família sabe quanto entra e quanto sai por mês?', invertida: true },
  { id: 'q12', texto: 'Alguém da casa gasta com apostas (bets, jogo do bicho, raspadinha)?' },
  { id: 'q13', texto: 'Tem dívida com agiota ou empréstimo "por fora"?', alertaRisco: true },
];

export function total3A(resp = {}) {
  return PERGUNTAS_3A.reduce((s, p) => s + (PONTOS[resp[p.id]] ?? 0), 0);
}

export function total3C(resp = {}) {
  return PERGUNTAS_3C.reduce((s, p) => {
    const tabela = p.invertida ? PONTOS_INVERTIDOS : PONTOS;
    return s + (resp[p.id] ? tabela[resp[p.id]] : 0);
  }, 0);
}

// Regra da cor (Etapa 4)
export function semaforo(t3a, t3c) {
  if (t3a >= 1) {
    const gravidade = t3a <= 3 ? 'leve' : t3a <= 7 ? 'moderada' : 'grave';
    return { cor: 'vermelho', gravidade };
  }
  if (t3c >= 2) {
    const gravidade = t3c <= 5 ? 'leve' : t3c <= 9 ? 'moderada' : 'grave';
    return { cor: 'amarelo', gravidade };
  }
  return { cor: 'verde', gravidade: null };
}

export const CORES = {
  vermelho: { nome: 'Vermelho', subtitulo: 'Sobrevivência', pergunta: 'Como garantir o básico este mês?', significa: 'Falta o básico para viver' },
  amarelo: { nome: 'Amarelo', subtitulo: 'Estabilização', pergunta: 'Como parar de afundar e enxergar o dinheiro?', significa: 'O básico está garantido, mas as contas apertam' },
  verde: { nome: 'Verde', subtitulo: 'Avanço', pergunta: 'Como fazer sobrar e crescer?', significa: 'As contas fecham e dá para olhar para frente' },
};

export const ENTRADAS = [
  { id: 'trabalho', label: 'Trabalho, bico ou vendas' },
  { id: 'bolsa', label: 'Bolsa Família' },
  { id: 'bpc', label: 'BPC, aposentadoria ou pensão' },
  { id: 'ajuda', label: 'Ajuda de parentes ou outro' },
];
export const SAIDAS = [
  { id: 'aluguel', label: 'Aluguel ou prestação da casa' },
  { id: 'contas', label: 'Luz, água e gás' },
  { id: 'mercado', label: 'Mercado e feira' },
  { id: 'conducao', label: 'Condução e remédios' },
  { id: 'celular', label: 'Celular e internet' },
  { id: 'parcelas', label: 'Parcelas, cartão e dívidas' },
  { id: 'outros', label: 'Outros (inclusive apostas)' },
];

const num = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
export { num };

export function totalPessoas(fam = {}) {
  return num(fam.adultos) + num(fam.criancas06) + num(fam.jovens717) + num(fam.idosos);
}

export function mapaDoMes(mapa = {}, fam = {}) {
  const entra = ENTRADAS.reduce((s, e) => s + num(mapa.entra?.[e.id]), 0);
  const sai = SAIDAS.reduce((s, e) => s + num(mapa.sai?.[e.id]), 0);
  const pessoas = totalPessoas(fam);
  return {
    entra, sai,
    saldo: entra - sai,
    pessoas,
    rendaPorPessoa: pessoas > 0 ? entra / pessoas : null,
  };
}

export const REFERENCIAS_PADRAO = { salario_minimo: 1621, bolsa_familia: 218, bpc: 405.25, tarifa_social: 810.5, desconto_social: 1621 };

// Possíveis direitos pela renda por pessoa (quem decide é o CRAS/INSS)
export function possiveisDireitos(rpp, fam = {}, ref = REFERENCIAS_PADRAO) {
  const out = [];
  if (rpp === null || rpp === undefined) return out;
  const r = { ...REFERENCIAS_PADRAO, ...ref };
  if (rpp <= r.bolsa_familia) out.push({ id: 'bolsa', texto: 'Bolsa Família' });
  const temBPC = fam.pcd || fam.neuro || fam.idoso65 || num(fam.idosos) > 0;
  if (rpp <= r.bpc && temBPC) out.push({ id: 'bpc', texto: 'BPC/LOAS (pessoa com deficiência, neurodivergente ou idoso 65+)' });
  if (rpp <= r.tarifa_social) {
    out.push({ id: 'tarifa_luz', texto: 'Tarifa Social de energia (luz grátis até 80 kWh)' });
    out.push({ id: 'sabesp', texto: 'Tarifa Social da Sabesp (água)' });
  } else if (rpp <= r.desconto_social) {
    out.push({ id: 'desconto_luz', texto: 'Desconto Social na luz (até 120 kWh)' });
  }
  const recebeBolsa = fam.bolsa === 'sim' || (fam.fontes || []).includes('bolsa');
  if (recebeBolsa && totalPessoas(fam) >= 2) out.push({ id: 'gas', texto: 'Gás do Povo' });
  return out;
}

export const FOPM = [
  { id: 'fazer', label: 'Fazer: trazer renda' },
  { id: 'organizar', label: 'Organizar: enxergar o dinheiro' },
  { id: 'proteger', label: 'Proteger: juros e golpes' },
  { id: 'multiplicar', label: 'Multiplicar: reserva e sonhos' },
];

export function focoSugerido(cor, saldo) {
  const s = new Set();
  if (cor === 'vermelho') { s.add('fazer'); s.add('organizar'); }
  if (cor === 'amarelo') { s.add('organizar'); s.add('proteger'); }
  if (cor === 'verde') s.add('multiplicar');
  if (saldo !== null && saldo !== undefined && saldo < 0) s.add('fazer');
  return [...s];
}

export const ENCAMINHAMENTOS = [
  { id: 'cras', label: 'CRAS Capela do Socorro: fazer ou atualizar o CadÚnico' },
  { id: 'bolsa', label: 'Bolsa Família' },
  { id: 'bpc', label: 'BPC: pessoa com deficiência, pessoa neurodivergente ou idoso com 65 anos ou mais' },
  { id: 'tarifa_luz', label: 'Tarifa Social de energia (luz)' },
  { id: 'sabesp', label: 'Tarifa Social da Sabesp (água)' },
  { id: 'gas', label: 'Gás do Povo' },
  { id: 'creche', label: 'Vaga em creche (CEI da Prefeitura)' },
  { id: 'mae_paulistana', label: 'Gestante: Mãe Paulistana (pré-natal na UBS, enxoval, transporte e vaga em creche)' },
  { id: 'serasa', label: 'App Serasa: ver e negociar dívidas', opcoes: ['Feito', 'Próximo passo'] },
  { id: 'credor', label: 'Negociação de dívida com o próprio credor' },
  { id: 'procon', label: 'Procon-SP' },
  { id: 'cate', label: 'Emprego, cursos, abrir MEI ou regularizar DAS atrasado: Cate Capela do Socorro' },
  { id: 'jovem', label: 'Jovem Aprendiz ou estágio: CIEE, Espro, Senac ou Senai' },
  { id: 'risco', label: 'Situação de risco: CREAS, Disque 180, CVV 188, UBS ou CAPS', opcoes: ['A pessoa aceitou ajuda', 'Não aceitou ajuda'] },
];

export function encaminhamentosSugeridos(d = {}) {
  const fam = d.familia || {};
  const s = new Set();
  const cad = fam.cadunico;
  if (cad && cad !== 'atualizado') s.add('cras');
  const m = mapaDoMes(d.mapa, fam);
  for (const dir of possiveisDireitos(m.rendaPorPessoa, fam, d._ref)) {
    if (dir.id === 'desconto_luz') s.add('tarifa_luz'); else s.add(dir.id);
    s.add('cras');
  }
  if (fam.gestante) s.add('mae_paulistana');
  if (fam.mei === 'atrasado') s.add('cate');
  const t3c = total3C(d.diag3c);
  const t3a = total3A(d.diag3a);
  const { cor } = semaforo(t3a, t3c);
  if (cor === 'amarelo' && (d.diag3c?.q9 === 'sim' || d.diag3c?.q9 === 'asvezes' || (d.dividas || []).length)) s.add('serasa');
  if (cor === 'vermelho' && m.saldo < 0) s.add('cate');
  if (d.risco?.marcado) s.add('risco');
  return [...s];
}

export const TALENTOS = [
  { id: 'cozinhar', label: 'Cozinhar: marmita, bolo, salgado, doce' },
  { id: 'costura', label: 'Costura, conserto de roupa, artesanato' },
  { id: 'beleza', label: 'Cabelo, unha, trança, sobrancelha, maquiagem' },
  { id: 'faxina', label: 'Faxina, passar roupa' },
  { id: 'cuidar', label: 'Cuidar de criança ou de idoso' },
  { id: 'reparos', label: 'Pequenos reparos' },
  { id: 'vender', label: 'Vender' },
  { id: 'evento', label: 'Trabalho em evento' },
  { id: 'digital', label: 'Celular e internet' },
  { id: 'jovem', label: 'Jovem de 14 a 24 anos' },
  { id: 'outro', label: 'Outro' },
];
export const RECURSOS = [
  { id: 'celular', label: 'Celular com internet' },
  { id: 'espaco', label: 'Espaço em casa' },
  { id: 'fogao', label: 'Forno ou fogão bom' },
  { id: 'maquina', label: 'Máquina de costura' },
  { id: 'ferramentas', label: 'Ferramentas' },
  { id: 'bike', label: 'Bicicleta ou moto' },
];

export const BANCO_PASSOS = {
  vermelho: [
    'Até ___, ir ao CRAS Capela do Socorro com os documentos de todos para fazer ou atualizar o CadÚnico.',
    'Amanhã, olhar a conta de luz e ver se aparece a Tarifa Social. Se não aparecer, levar a conta ao CRAS.',
    'Até ___, ir à UBS com a receita para pegar o remédio de graça.',
    'Gestante: na próxima semana, ir à UBS começar o pré-natal e entrar no Mãe Paulistana.',
    'Neste fim de semana, oferecer ___ (o talento da família) para 5 pessoas e anotar os pedidos.',
    'Até ___, ir ao Cate Capela do Socorro levar RG, CPF e carteira de trabalho para ver vagas.',
  ],
  amarelo: [
    'Durante 7 dias, anotar todo gasto na folha do caderno.',
    'Até sexta, ver todas as dívidas no app Serasa e anotar no caderno, sem fechar acordo.',
    'Antes do próximo pagamento, preencher a folha "Minhas contas do mês", na ordem de pagamento.',
    'Até ___, ligar para o banco e pedir o cancelamento do seguro que aparece na fatura.',
    'Neste mês, não usar o cartão de crédito: deixar o cartão guardado em casa.',
  ],
  verde: [
    'No próximo recebimento, separar R$ ___ numa caixinha do app do banco ou num envelope só para imprevistos.',
    'Até ___, escolher um sonho e anotar no caderno quanto custa e quanto guardar por mês.',
    'Na próxima semana, procurar o Cate para formalizar o MEI e ter direito ao INSS.',
  ],
};

export const CAMINHO_45_60 = {
  vermelho: 'Fazer ou atualizar o CadÚnico · conferir se a conta de luz e de água tem a Tarifa Social · começar uma renda extra com o que a família já sabe fazer',
  amarelo: 'Anotar por 7 dias tudo o que entra e sai · listar as dívidas e marcar as que têm juros mais altos · não fazer nenhum acordo novo antes de saber quanto sobra',
  verde: 'Separar todo mês um valor fixo para imprevistos · pensar em como aumentar a renda do que já funciona · proteger-se de golpes e de empréstimos desnecessários',
};

export const RODA = [
  { id: 'comida', label: 'Comida na mesa', pilar: 'Básico' },
  { id: 'moradia', label: 'Moradia e contas da casa', pilar: 'Básico' },
  { id: 'renda_trabalho', label: 'Renda do trabalho', pilar: 'Fazer' },
  { id: 'renda_extra', label: 'Renda extra', pilar: 'Fazer' },
  { id: 'controle', label: 'Controle do dinheiro', pilar: 'Organizar' },
  { id: 'dividas', label: 'Dívidas', pilar: 'Organizar' },
  { id: 'protecao', label: 'Proteção: reserva, seguros e golpes', pilar: 'Proteger' },
  { id: 'sonhos', label: 'Sonhos e planos', pilar: 'Multiplicar' },
];

export function janelaAcompanhamento(dataISO) {
  const d = new Date(dataISO + 'T12:00:00');
  const add = (n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  return { de: add(45), ate: add(60) };
}

// Resumo calculado para gravar nas colunas do atendimento
export function resumoCalculado(d = {}, ref) {
  const t3a = total3A(d.diag3a);
  const t3c = total3C(d.diag3c);
  const s = semaforo(t3a, t3c);
  const m = mapaDoMes(d.mapa, d.familia);
  return {
    total_3a: t3a, total_3c: t3c, cor: s.cor, gravidade: s.gravidade,
    total_entra: m.entra, total_sai: m.sai,
    renda_por_pessoa: m.rendaPorPessoa === null ? null : Math.round(m.rendaPorPessoa * 100) / 100,
  };
}

// Remove dados que identificam a família (pedido de exclusão)
export function anonimizarDados(d = {}) {
  const c = JSON.parse(JSON.stringify(d || {}));
  if (c.acolher) { delete c.acolher.assinatura; delete c.acolher.sono; }
  if (c.protecao) delete c.protecao.sonho;
  if (c.acompanhar) { delete c.acompanhar.observacoes; delete c.acompanhar.melhorHorario; }
  if (c.priorizar) delete c.priorizar.primeiro;
  if (c.passo) c.passo = { feito: !!c.passo.oque };
  if (Array.isArray(c.dividas)) c.dividas = c.dividas.map((x) => ({ tipo: x.tipo, valor: x.valor, serasa: x.serasa }));
  if (c.orientar?.talentos) for (const k of Object.keys(c.orientar.talentos)) c.orientar.talentos[k] = { marcado: !!c.orientar.talentos[k]?.marcado };
  return c;
}

export const brl = (v) => (v === null || v === undefined || Number.isNaN(v)) ? '—' :
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
