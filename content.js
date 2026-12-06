// Conteúdos da Apostila do Voluntário – Semáforo Financeiro
// Metodologia Semáforo Financeiro e Método FOPM © Juliana Lourenço

export const JORNADA = [
  ['Acolher', 'Cria confiança, lê o termo e faz a Roda', '5 min'],
  ['Entender', 'Conhece quem mora na casa e de onde vem o dinheiro', '4 min'],
  ['Diagnosticar', 'Vê se o básico está garantido, monta o mapa do mês e levanta as dívidas', '10 min'],
  ['Priorizar', 'Chega à cor do Semáforo e ao foco do FOPM', '2 min'],
  ['Orientar', 'Explica o caminho e marca os encaminhamentos', '4 min'],
  ['Próximo passo', 'Combina um único passo concreto, com data', '3 min'],
  ['Acompanhar', 'Confirma o telefone e entrega o caderno com o plano', '2 min'],
];

export const TERMO = `Eu autorizo que as informações desta conversa sejam anotadas e usadas <b>somente</b> para me orientar sobre a minha vida financeira e para o acompanhamento que vai acontecer em 45 a 60 dias, feito pela equipe de Juliana Lourenço (Conta Delas).
<p>Sei que:</p>
<ul>
<li>meus dados <b>não</b> serão vendidos nem passados para bancos, lojas ou cobradores;</li>
<li>a empresa que apoia esta ação só recebe um resumo geral de todas as famílias, <b>sem o meu nome</b>;</li>
<li>posso não responder a qualquer pergunta;</li>
<li>posso pedir, a qualquer momento, que meus dados sejam apagados.</li>
</ul>`;

// Painel "Como conduzir" de cada etapa (índice 0..6)
export const AJUDA = [
`<p><b>Objetivo:</b> a família se sentir segura para falar de dinheiro.</p>
<p class="diga">Diga: "Oi, eu sou ___, sou voluntário(a). Vamos conversar uns 30 minutos sobre como está o dinheiro da casa. Não tem resposta certa nem errada, e ninguém aqui vai julgar."</p>
<p>Leia o termo em voz alta e peça a autorização. <b>O telefone é obrigatório:</b> é por ele que a equipe da Juliana vai falar com a família no acompanhamento, em 45 a 60 dias.</p>
<p><b>Roda:</b> leia uma fatia de cada vez e anote a nota. <b>Não comente as notas</b> — nota baixa é pista para a conversa, não diagnóstico. A roda será refeita no acompanhamento.</p>
<h4>Como conversar sem julgamento</h4>
<table class="tab"><tr><th>Em vez de dizer…</th><th>Diga…</th></tr>
<tr><td>"Por que você fez essa dívida?"</td><td>"Me conta como essa conta começou."</td></tr>
<tr><td>"Você precisa parar de gastar."</td><td>"O que você acha que dá para ajustar?"</td></tr>
<tr><td>"Isso foi um erro."</td><td>"Faz sentido, muita gente passa por isso."</td></tr>
<tr><td>"Vocês estão no vermelho."</td><td>"Hoje, a prioridade de vocês é…"</td></tr>
<tr><td>"É fácil, é só fazer…"</td><td>"Um passo possível seria… O que você acha?"</td></tr>
<tr><td>"Fica tranquila, vai dar tudo certo."</td><td>"Vamos ver juntos o que dá para fazer agora."</td></tr></table>
<h4>Cinco atitudes que acolhem</h4>
<ul><li>Olhe nos olhos e chame a pessoa pelo nome.</li><li>Faça uma pergunta de cada vez e espere a resposta.</li><li>Repita com suas palavras o que entendeu.</li><li>Valorize o que a família já faz.</li><li>Se a pessoa se emocionar, pare, espere e pergunte se ela quer continuar.</li></ul>
<p><b>Cuidado com a sua expressão.</b> Espanto, pena ou reprovação aparecem no rosto antes das palavras.</p>`,

`<p><b>Objetivo:</b> conhecer quem mora na casa, de onde vem o dinheiro e a quais direitos a família pode ter acesso.</p>
<p class="diga">Diga: "Me conta quem mora com você e de onde vem o dinheiro da casa."</p>
<ul><li><b>Autônomo?</b> Pergunte se tem MEI e se o DAS está em dia.</li>
<li><b>CadÚnico feito há mais de 2 anos</b> está desatualizado: já é um encaminhamento para o CRAS.</li>
<li>Pergunte se as contas de luz e de água estão no nome de alguém da casa. Os descontos dependem disso.</li>
<li>Pergunte se as crianças e os jovens estão indo à escola. A frequência escolar mantém o Bolsa Família.</li></ul>
<p>Quem decide o direito é o CRAS ou o INSS. O voluntário só identifica e encaminha.</p>`,

`<p><b>Objetivo:</b> enxergar a realidade da família com números simples, antes de qualquer conclusão.</p>
<p><b>3A:</b> <span class="diga">"Agora vou perguntar sobre o básico da casa. Não tem resposta certa nem errada."</span> Comece toda pergunta com "Nos últimos 3 meses…". Qualquer "Às vezes" ou "Sim" já indica vermelho.</p>
<p><b>3B (obrigatório):</b> <span class="diga">"Vamos colocar no papel quanto entra e quanto sai num mês normal. Pode ser aproximado."</span> Se falta dinheiro todo mês, o problema principal é renda: o foco será o <b>Fazer</b>.</p>
<p><b>3C:</b> <span class="diga">"Muita gente passa por isso. Me conta um pouco de como anda o dinheiro no dia a dia."</span> A pergunta 11 é invertida. <b>Pergunta 13 (agiota):</b> se a pessoa sente medo ou sofre ameaça, pare e siga "Situação de risco".</p>
<h4>Se houver tempo: o app do Serasa, feito junto</h4>
<ol><li>No celular da própria pessoa, baixar o app oficial <b>Serasa</b> (conferir se é da Serasa Experian).</li>
<li>Criar a conta com CPF, e-mail e celular dela. <b>A pessoa digita a senha sozinha.</b> O voluntário não anota senha nem fotografa a tela.</li>
<li>Abrir a área Limpa Nome e ver as dívidas e as ofertas de acordo.</li>
<li>Anotar as dívidas na lista da ficha.</li>
<li><b>Não fechar acordo na hora.</b> Cada oferta passa antes pelo checklist de acordos (Guia → Dívidas).</li></ol>
<p><b>3D:</b> poucas perguntas, sem pontos.</p>`,

`<p><b>Objetivo:</b> responder "o que precisa vir primeiro?".</p>
<p>A regra de ouro: <b>a família saudável vem antes de qualquer dívida.</b> Não pode faltar comida, casa, água, luz, gás, saúde e condução.</p>
<p>A cor descreve a situação de hoje, não a pessoa. Uma família no vermelho pode estar fazendo tudo certo e, mesmo assim, não ter renda suficiente.</p>
<p><b>Por que o Fazer vem primeiro no Vermelho?</b> Nas famílias em alta vulnerabilidade quase sempre falta renda. Cortar gastos de quem já não tem o básico não resolve.</p>
<p><b>Por que o Proteger vem no Amarelo?</b> Quem tem dívida é o alvo preferido de juros altos e golpes.</p>
<p class="diga">Diga: "Hoje, a prioridade de vocês é ___. Vamos escolher juntos um passo para começar."</p>
<p class="alerta">Nunca fale os pontos e nunca diga "vocês são vermelho".</p>`,

`<p><b>Objetivo:</b> mostrar o caminho para a prioridade, sem tentar resolver tudo.</p>
<table class="tab"><tr><th>Se a prioridade é…</th><th>Consulte no Guia</th></tr>
<tr><td>Garantir o básico e buscar direitos (Fazer)</td><td>Rede de apoio · Renda extra</td></tr>
<tr><td>Enxergar e organizar o dinheiro (Organizar)</td><td>Contas, bancos e organização</td></tr>
<tr><td>Dívidas, cartão, juros e golpes (Proteger)</td><td>Dívidas, acordos e golpes · Cartão de crédito</td></tr>
<tr><td>Reserva e sonhos (Multiplicar)</td><td>Contas, bancos e organização</td></tr></table>
<p class="diga">Diga: "O que você sabe fazer bem? O que as pessoas pedem para você?"</p>
<p>Marque <b>só os encaminhamentos que fazem sentido para a prioridade</b>. Uma lista enorme de lugares confunde mais do que ajuda.</p>`,

`<p><b>Objetivo:</b> a família sair com <b>um único passo</b>, tão claro que ela saiba exatamente o que fazer amanhã.</p>
<p>Um bom próximo passo tem quatro partes: <b>o que fazer</b> (um verbo) + <b>quanto, onde ou com quem</b> + <b>quando</b> + <b>quem faz</b>.</p>
<table class="tab"><tr><th>Em vez de…</th><th>Combine…</th></tr>
<tr><td>"Começar uma reserva."</td><td>"No próximo recebimento, separar R$ 20 numa caixinha do app do banco."</td></tr>
<tr><td>"Resolver as dívidas."</td><td>"Até sexta, ver todas as dívidas no app Serasa, sem fechar acordo."</td></tr>
<tr><td>"Procurar seus direitos."</td><td>"Até quarta, ir ao CRAS da Av. Interlagos, 5980, com os documentos de todos da casa, para atualizar o CadÚnico."</td></tr>
<tr><td>"Organizar o dinheiro."</td><td>"Durante 7 dias, anotar todo gasto na folha do caderno, até o pão."</td></tr>
<tr><td>"Ter uma renda extra."</td><td>"Neste sábado, oferecer bolo de pote para 5 vizinhos e anotar quantos pedidos vieram."</td></tr></table>
<p>Anote o passo na ficha e no caderno da família, com as palavras dela.</p>`,

`<p><b>Objetivo:</b> a família saber que não está sozinha e ter um plano para as próximas semanas.</p>
<ul><li>Confirme o telefone e o melhor horário para ligar.</li>
<li>Preencha com a pessoa as primeiras páginas do caderno <b>Meu Dinheiro, Meus Passos</b>: a situação de hoje, a prioridade, o mapa do mês, o próximo passo e o plano para os próximos 45 a 60 dias.</li>
<li class="diga">Diga: "O que você leva desta conversa?"</li>
<li>Lembre que a equipe da Juliana vai ligar em 45 a 60 dias.</li>
<li>Entregue a ficha à coordenação (botão no fim desta etapa).</li></ul>`,
];

export const RISCO = `
<h4>Sinais para ficar atento</h4>
<ul>
<li>Alguém controla todo o dinheiro, fica com o cartão do banco ou da conta ou proíbe a pessoa de trabalhar. Isso também é violência, chamada <b>violência patrimonial</b>.</li>
<li>A pessoa conta que sofre agressão, ameaça ou humilhação, ou que é cobrada com ameaça por agiota.</li>
<li>Choro que não para, falas como "não vejo saída", "seria melhor sumir" ou "não aguento mais viver".</li>
<li>Criança ou idoso em situação de abandono ou maus-tratos.</li>
</ul>
<h4>O que fazer, em 5 passos</h4>
<ol>
<li><b>Pare</b> o diagnóstico financeiro. A pessoa vem antes da ficha.</li>
<li><b>Acolha:</b> "Obrigado(a) por confiar em mim. Você não está sozinha."</li>
<li><b>Pergunte:</b> "Você quer ajuda com isso?" Respeite a resposta.</li>
<li><b>Indique a rede</b> e cuide da segurança: pergunte se a pessoa pode levar papel para casa. Se não puder, ajude a memorizar os números.</li>
<li><b>Avise a coordenação da ação</b> na hora, mesmo que a pessoa não aceite ajuda. Em perigo imediato, ligue 190 ou 192.</li>
</ol>
<table class="tab"><tr><th>Situação</th><th>Para onde indicar</th></tr>
<tr><td>Sofrimento emocional, pensamentos de morte</td><td><a href="tel:188">CVV — 188</a> (gratuito, 24 horas) · UBS ou CAPS do bairro · emergência: <a href="tel:192">SAMU 192</a></td></tr>
<tr><td>Violência contra a mulher, inclusive controle do dinheiro</td><td><a href="tel:180">Central de Atendimento à Mulher — 180</a> · CREAS Capela do Socorro: Av. Senador Teotônio Vilela, 2394 — Cidade Dutra</td></tr>
<tr><td>Violência contra criança, idoso ou pessoa com deficiência</td><td><a href="tel:100">Disque 100</a> · CREAS Capela do Socorro</td></tr>
<tr><td>Perigo imediato</td><td><a href="tel:190">Polícia Militar — 190</a></td></tr>
</table>
<p class="alerta"><b>O voluntário não:</b> dá conselho sobre o relacionamento, confronta o agressor, promete sigilo absoluto, tenta fazer terapia nem continua a ficha como se nada tivesse acontecido. Na ficha, não anote nada que coloque a pessoa em risco se outra pessoa ler.</p>`;

export const GUIA = [
{ id: 'jornada', titulo: 'A jornada do atendimento', html: () => `
<p>A jornada tem 7 etapas, sempre nesta ordem:</p>
<table class="tab"><tr><th>Etapa</th><th>O que você faz</th><th>Tempo</th></tr>
${JORNADA.map((j, i) => `<tr><td>${i + 1}. ${j[0]}</td><td>${j[1]}</td><td>${j[2]}</td></tr>`).join('')}</table>
<p>Se houver tempo e a família quiser, você pode usar até mais 10 minutos para fazer o cadastro no app do Serasa junto com ela (Etapa 3C).</p>
<blockquote>"Nem todos os problemas podem ser resolvidos ao mesmo tempo. O primeiro passo é identificar o que precisa vir primeiro." — Juliana Lourenço</blockquote>` },

{ id: 'semaforo', titulo: 'O Semáforo e o Método FOPM', html: () => `
<table class="tab"><tr><th>Cor</th><th>O que significa</th><th>Sinais típicos</th><th>A pergunta que guia</th></tr>
<tr><td class="c-vermelho">VERMELHO — Sobrevivência</td><td>Falta o básico para viver</td><td>Faltou comida, aluguel atrasado, aviso de corte, sem gás, sem remédio</td><td>"Como garantir o básico este mês?"</td></tr>
<tr><td class="c-amarelo">AMARELO — Estabilização</td><td>O básico está garantido, mas as contas apertam</td><td>Dívidas, juros, cartão para fechar o mês, nome sujo, não sabe para onde vai o dinheiro</td><td>"Como parar de afundar e enxergar o dinheiro?"</td></tr>
<tr><td class="c-verde">VERDE — Avanço</td><td>As contas fecham e dá para olhar para frente</td><td>Contas em dia, sem dívida que aperte, sabe quanto entra e sai</td><td>"Como fazer sobrar e crescer?"</td></tr></table>
<h4>Como a cor é decidida</h4>
<ol><li>Qualquer "Às vezes" ou "Sim" na 3A → <b>Vermelho</b> (1–3 leve · 4–7 moderada · 8–12 grave).</li>
<li>3A zerada e 2 pontos ou mais na 3C → <b>Amarelo</b> (2–5 leve · 6–9 moderada · 10–14 grave).</li>
<li>3A zerada e 0 ou 1 ponto na 3C → <b>Verde</b>.</li></ol>
<h4>O Método FOPM</h4>
<table class="tab"><tr><th>Pilar</th><th>O que é</th><th>Onde entra</th></tr>
<tr><td>F — Fazer</td><td>Fazer dinheiro entrar: renda extra, trabalho e acesso aos benefícios a que a família tem direito</td><td>Principalmente no Vermelho</td></tr>
<tr><td>O — Organizar</td><td>Enxergar quanto entra, quanto sai e o que vem primeiro</td><td>Vermelho e Amarelo</td></tr>
<tr><td>P — Proteger</td><td>Proteger o básico da família de juros, golpes e acordos que tiram dinheiro da sobrevivência</td><td>Principalmente no Amarelo</td></tr>
<tr><td>M — Multiplicar</td><td>Fazer sobrar e crescer: reserva para imprevistos e investimento em si e no próprio trabalho</td><td>Verde</td></tr></table>` },

{ id: 'dividas', titulo: 'Dívidas, acordos, juros e golpes', html: () => `
<p><b>Nem sempre pagar a dívida é o melhor caminho agora.</b> Se um acordo, mesmo para limpar o nome, tira dinheiro da comida, da casa, da luz, do gás, da saúde ou da condução, ele ainda não é um bom acordo para essa família. Primeiro a família saudável, depois a dívida.</p>
<h4>Antes de aceitar qualquer acordo, a família responde:</h4>
<div class="checklist" data-check="acordo">
<label><input type="checkbox"> Depois de pagar a parcela, ainda sobra para comida, casa, luz, água, gás e condução?</label>
<label><input type="checkbox"> Sei o valor total que vou pagar no fim, e não só o valor da parcela?</label>
<label><input type="checkbox"> Consigo pagar todas as parcelas mesmo se a renda cair um pouco?</label>
<label><input type="checkbox"> O acordo é por um canal oficial (o próprio credor, Serasa Limpa Nome ou programa do governo)?</label>
<label><input type="checkbox"> Ninguém me pediu para pagar uma taxa antes de fechar o acordo?</label>
</div>
<p class="alerta">Se alguma resposta for "não", a orientação é esperar e focar em aumentar a renda.</p>
<h4>Que dívida olhar primeiro (quando o básico já está garantido)</h4>
<ol><li>Contas que garantem o básico: aluguel, luz, água e gás, sem deixar faltar comida, remédio e condução.</li>
<li>Dívidas com os juros mais altos: rotativo do cartão e cheque especial crescem muito rápido.</li>
<li>As demais dívidas, negociando com calma e por canais oficiais.</li></ol>
<p><b>Dívida com agiota é caso à parte.</b> Se a pessoa sente medo ou sofre ameaça, pare a conversa sobre dinheiro: é uma situação de risco. Nunca oriente a pessoa a negociar sozinha com o agiota.</p>
<h4>Golpes comuns para avisar a família</h4>
<table class="tab"><tr><th>Golpe</th><th>Como reconhecer</th></tr>
<tr><td>Empréstimo com "taxa" antecipada</td><td>Pedem um Pix antes de liberar o dinheiro. Empréstimo de verdade não cobra para liberar.</td></tr>
<tr><td>"Limpa nome" pago</td><td>Empresa cobra para "tirar o nome do Serasa". A consulta e a negociação no Serasa Limpa Nome são gratuitas.</td></tr>
<tr><td>Falso parente no WhatsApp</td><td>Número novo, pedido urgente de dinheiro. Ligue para o número antigo antes de mandar qualquer valor.</td></tr>
<tr><td>Falsa central do banco ou do Bolsa Família</td><td>Pedem senha, código ou dados por telefone ou link. Banco e governo não pedem senha.</td></tr>
<tr><td>Renda fácil e pirâmide</td><td>Promete ganho alto e rápido, ou só paga se você trouxer outras pessoas.</td></tr></table>` },

{ id: 'cartao', titulo: 'Cartão de crédito', html: () => `
<p><b>Cartão de crédito não é dinheiro a mais. É dinheiro emprestado, que vai ser cobrado no mês seguinte.</b></p>
<table class="tab"><tr><th>Benefícios, quando bem usado</th><th>Perigos</th></tr>
<tr><td>Parcelar uma compra necessária sem juros</td><td><b>Rotativo:</b> pagar só o mínimo da fatura gera um dos juros mais caros do país</td></tr>
<tr><td>Até cerca de 40 dias para pagar, sem custo</td><td><b>Parcelinhas acumuladas:</b> várias compras pequenas viram uma fatura que não cabe</td></tr>
<tr><td>Uma ajuda numa emergência real</td><td><b>Limite que parece salário:</b> o limite é do banco, não da família</td></tr>
<tr><td>Comprar pela internet com mais segurança</td><td><b>Emprestar o cartão ou o nome:</b> a dívida fica com quem é o dono</td></tr>
<tr><td>Criar histórico de bom pagador</td><td><b>Saque no cartão e anuidade:</b> custam caro e muita gente nem percebe</td></tr></table>
<h4>Cinco regras simples</h4>
<ol><li>Pague sempre o <b>valor total</b> da fatura. Se não der, peça o parcelamento da fatura e pare de usar o cartão até quitar.</li>
<li>Antes de parcelar algo novo, some todas as parcelas que já vêm nos próximos meses.</li>
<li>Use o cartão para o que foi planejado, nunca para "ver se dá".</li>
<li>Peça para baixar o limite se ele for maior do que a família consegue pagar.</li>
<li>Cartão só na mão do dono, com senha só dele.</li></ol>
<p><b>No semáforo:</b> usar o cartão todo mês para comprar comida é sinal de que falta renda. Volte ao <b>Fazer</b>.</p>` },

{ id: 'contas', titulo: 'Contas, bancos e organização do dinheiro', html: () => `
<p><b>Ter uma conta é um direito e pode ser de graça.</b> Os bancos são obrigados a oferecer um pacote de serviços essenciais sem tarifa, e o Pix é gratuito para pessoa física. Quem está com o nome sujo também pode abrir conta: o que pode ser negado é o crédito.</p>
<p><b>Quem recebe Bolsa Família já tem conta:</b> a Caixa abre automaticamente uma Poupança Social Digital, usada pelo app Caixa Tem, sem tarifa de manutenção.</p>
<h4>Como abrir uma conta digital</h4>
<ol><li>Celular com câmera e internet.</li><li>CPF regular e documento com foto (RG ou CNH).</li><li>Baixar o aplicativo oficial do banco, na loja do celular.</li><li>Preencher os dados, tirar a foto do documento e uma selfie.</li><li>Criar uma senha que ninguém mais saiba.</li></ol>
<p>O voluntário <b>não indica banco</b>. Ele explica que existem contas gratuitas e que a família pode escolher.</p>
<h4>A regra: a ordem de pagamento</h4>
<ol><li>Comida</li><li>Aluguel ou prestação da casa</li><li>Luz, água e gás</li><li>Remédio</li><li>Condução para trabalhar, estudar e cuidar da saúde</li><li>Só depois: parcelas e dívidas que cabem</li></ol>
<p class="diga">Diga: "Toda vez que entrar dinheiro, olhe a folha e pague de cima para baixo. O que estiver no fim da lista pode esperar. O que está em cima, não."</p>
<ul><li>Se o dinheiro não dá nem para as primeiras linhas, o problema é falta de renda: a família está no <b>vermelho</b> e o foco é o <b>Fazer</b>.</li>
<li>Quem tem renda extra deve separar o dinheiro do material do próximo pedido antes de usar o resto em casa.</li>
<li><b>Reserva:</b> quando sobrar, mesmo pouco, guarde separado para imprevistos.</li></ul>
<h4>Cuidados com a conta</h4>
<ul><li>Senha e código que chegam por SMS não se passam para ninguém, nem para parente.</li>
<li><b>Nunca emprestar a conta</b> para outra pessoa receber dinheiro ("conta laranja" pode envolver a família em golpe e crime).</li>
<li>Desconfie de link recebido por mensagem. Banco e governo não pedem senha.</li></ul>` },

{ id: 'renda', titulo: 'Renda extra: caminhos para o Fazer', html: () => `
<p>A renda extra começa pelo que a família <b>já sabe fazer</b> e pelo que <b>já tem em casa</b>. Mapeie os talentos com três perguntas:</p>
<ol><li>"O que você faz que as pessoas elogiam ou pedem?"</li><li>"O que você já fez para ganhar um dinheiro, mesmo que pouco?"</li><li>"Quanto tempo por semana você teria, e com quem ficam as crianças?"</li></ol>
<blockquote>"O plano B é fazer o plano A dar certo." — Juliana Lourenço</blockquote>
<table class="tab"><tr><th>Caminho</th><th>O que precisa para começar</th><th>Cuidados</th></tr>
<tr><td><b>Comida por encomenda</b>: marmita, bolo de pote, salgado, doce</td><td>Fogão, ingredientes do primeiro pedido, grupo de WhatsApp do bairro</td><td>Produzir só o que foi encomendado e cobrar sinal. Higiene e cuidado com o transporte</td></tr>
<tr><td><b>Venda de cosméticos</b> por catálogo</td><td>Ser maior de 18 anos, CPF e documento com foto</td><td>Vender por catálogo e encomenda, sem estoque. Não comprometer o básico com o primeiro pedido</td></tr>
<tr><td><b>Cuidar de crianças ou de idosos</b></td><td>Confiança da vizinhança e espaço seguro</td><td>Combinar horário e valor por escrito. Poucas crianças por vez</td></tr>
<tr><td><b>Faxina e passar roupa</b></td><td>Disponibilidade e indicação</td><td>Combinar o valor da diária antes. Desconfiar de app que cobra para cadastrar</td></tr>
<tr><td><b>Trabalho em eventos</b>: garçom, copa, montagem, recepção</td><td>Roupa preta ou uniforme, disponibilidade à noite e nos fins de semana</td><td>Fugir de quem cobra "curso" ou "taxa de uniforme" para contratar</td></tr>
<tr><td><b>Beleza, costura e reparos</b></td><td>Ferramentas que a pessoa já tem</td><td>Começar com vizinhos e família. Cobrar pelo menos o custo do material mais a hora de trabalho</td></tr>
<tr><td><b>Serviços digitais simples</b></td><td>Celular com internet</td><td>Entregar uma amostra antes. Nunca pagar para "liberar" trabalho online</td></tr>
<tr><td><b>Ponto de coleta</b> (Shopee, Mercado Livre)</td><td>Comércio físico com CNPJ ativo. <b>Casa comum não serve</b></td><td>Só para quem já tem mercadinho, bar ou loja</td></tr>
<tr><td><b>Emprego formal e cursos</b></td><td>RG, CPF e carteira de trabalho (física ou digital)</td><td>Cate Capela do Socorro: vagas, currículo, cursos gratuitos e formalização de MEI</td></tr>
<tr><td><b>Jovem Aprendiz e estágio</b> (14 a 24 anos)</td><td>Estar estudando ou ter terminado a escola</td><td>Inscrição gratuita no CIEE ou no Espro. Nunca pagar para conseguir vaga</td></tr></table>
<p><b>Nenhuma dessas alternativas é renda garantida.</b> Avalie com a família a demanda, os custos, os riscos e o tempo disponível.</p>
<p><b>Autônomo com MEI? O DAS precisa estar em dia.</b> Com o DAS atrasado, a pessoa paga multa e juros e perde o acesso a auxílio-doença, salário-maternidade e aposentadoria. Dá para emitir as guias atrasadas ou parcelar, e o Cate Capela do Socorro orienta de graça.</p>` },

{ id: 'rede', titulo: 'Rede de apoio em Interlagos', html: () => `
<p><b>Quase tudo começa no CadÚnico.</b> Sem ele, ou com ele desatualizado, a família perde Bolsa Família, Tarifa Social e Gás do Povo. Precisa ser atualizado pelo menos a cada 2 anos, ou sempre que mudar renda, endereço ou quem mora na casa. Leve documentos de <b>todas</b> as pessoas da casa.</p>
<p>Valores de 2026: salário mínimo R$ 1.621 · meio salário mínimo R$ 810,50.</p>
<div class="cards">
<div class="card"><h4>CRAS Capela do Socorro</h4><p>Fazer ou atualizar o CadÚnico e acessar a assistência social. Qualquer família de baixa renda.</p><p>Av. Interlagos, 5980 — Interlagos · seg. a sex., 8h às 18h<br><a href="tel:1123834505">(11) 2383-4505</a> · <a href="tel:1123834519">2383-4519</a></p></div>
<div class="card"><h4>Bolsa Família</h4><p>Mínimo de R$ 600 por família, com valor a mais por criança e gestante. Renda de até R$ 218 por pessoa e CadÚnico em dia. Exige frequência escolar e cuidados de saúde das crianças.</p></div>
<div class="card"><h4>Tarifa Social de energia</h4><p>Luz gratuita até 80 kWh por mês. CadÚnico com renda de até R$ 810,50 por pessoa, ou BPC. Automático; a conta precisa estar no nome de alguém da família.</p></div>
<div class="card"><h4>Desconto Social de energia</h4><p>Conta de luz mais barata até 120 kWh. CadÚnico com renda entre R$ 810,50 e R$ 1.621 por pessoa. Automático.</p></div>
<div class="card"><h4>Tarifa Social da Sabesp</h4><p>Água a partir de R$ 16,42 por mês. CadÚnico com renda de até R$ 810,50 por pessoa. Se não vier automático, ligar para a Sabesp com CPF e NIS em mãos.</p></div>
<div class="card"><h4>Gás do Povo</h4><p>Recarga gratuita do botijão de 13 kg: 4 por ano (2 ou 3 pessoas) ou 6 por ano (4 ou mais). Famílias do Bolsa Família com 2 pessoas ou mais no CadÚnico atualizado. App Meu Social ou Caixa: <a href="tel:08007260207">0800 726 0207</a>.</p></div>
<div class="card"><h4>Mãe Paulistana</h4><p>Pré-natal na UBS, enxoval grátis, Bilhete Único para as consultas, maternidade garantida e vaga em creche. Na UBS do bairro, de preferência até a 12ª semana de gravidez.</p></div>
<div class="card"><h4>Casa Mãe Paulistana</h4><p>Acolhimento e orientação sobre direitos para mães e cuidadores de pessoas com deficiência ou neurodivergentes. Rua Américo Salvador Novelli, 416 — Itaquera · ter. a sáb., 8h às 17h (cadastro prévio no site da Prefeitura).</p></div>
<div class="card"><h4>Remédios</h4><p>Remédios de uso contínuo (pressão, diabetes) na UBS do bairro e nas farmácias do Farmácia Popular, com receita.</p></div>
<div class="card"><h4>Serasa Limpa Nome</h4><p>Consultar dívidas e negociar. Site ou app do Serasa. Gratuito: ninguém pode cobrar para fazer isso.</p></div>
<div class="card"><h4>Procon-SP</h4><p>Cobrança abusiva, juros fora do contrato, problema com loja. procon.sp.gov.br ou <a href="tel:151">151</a>.</p></div>
<div class="card"><h4>Cate Capela do Socorro</h4><p>Vagas de emprego, currículo, cursos gratuitos, MEI. Rua Cassiano dos Santos, 499 — Jd. Clipper · levar RG, CPF e carteira de trabalho.</p></div>
<div class="card"><h4>CIEE e Espro</h4><p>Jovem Aprendiz e estágio para jovens de 14 a 24 anos que estudam ou já terminaram a escola. ciee.org.br e espro.org.br. Inscrição gratuita.</p></div>
</div>
<p><b>BPC/LOAS:</b> um salário mínimo por mês (R$ 1.621 em 2026) para a pessoa com deficiência de longo prazo, de qualquer idade, ou para o idoso a partir de 65 anos. A renda da família precisa ser de até R$ 405,25 por pessoa, com CadÚnico atualizado. Pedido no INSS (<a href="tel:135">135</a> ou app Meu INSS), com laudo médico, perícia e avaliação social. O CRAS orienta o passo a passo.</p>
<p><b>Frequência escolar:</b> o Bolsa Família exige que crianças e adolescentes estejam matriculados e frequentem a escola.</p>
<p class="alerta">As regras dos benefícios mudam. Os valores foram conferidos em novembro de 2026. Na dúvida, o CRAS confirma.</p>` },

{ id: 'limites', titulo: 'Os limites do voluntário', html: () => `
<p>Os limites protegem a família, protegem você e protegem a ação. Na dúvida, pergunte à coordenação.</p>
<table class="tab"><tr><th>O voluntário PODE</th><th>O voluntário NÃO PODE</th></tr>
<tr><td>Escutar, acolher e fazer as perguntas da ficha</td><td>Emprestar ou dar dinheiro</td></tr>
<tr><td>Explicar o Semáforo e combinar um próximo passo</td><td>Dar presentes ou ajudas extras por conta própria</td></tr>
<tr><td>Indicar serviços públicos e canais oficiais</td><td>Indicar banco, empréstimo, cartão ou produto financeiro</td></tr>
<tr><td>Mostrar caminhos de renda extra para a família avaliar</td><td>Prometer resultado, benefício ou emprego</td></tr>
<tr><td>Perguntar se a pessoa quer ajuda em situação de risco</td><td>Passar seu telefone, WhatsApp ou rede social pessoal</td></tr>
<tr><td>Chamar a coordenação sempre que precisar</td><td>Fotografar documentos ou guardar dados da família</td></tr>
<tr><td>Dizer "não sei, vou verificar com a coordenação"</td><td>Falar da vida da família com outras pessoas, inclusive colegas de trabalho</td></tr></table>` },

{ id: 'risco', titulo: 'Situações de risco', html: () => RISCO },
];

export const CHECKLIST_DIA = {
  antes: ['Li a apostila e revisei a ficha de diagnóstico', 'Tenho os cadernos Meu Dinheiro, Meus Passos para entregar', 'Sei quem é a coordenação da ação e onde ela fica', 'Celular no silencioso'],
  cada: ['Me apresentei e li o termo de autorização', 'Fiz a Roda e comecei pelo básico (3A) antes das dívidas', 'Preenchi o mapa do mês com a família (3B)', 'Cheguei à cor pela regra da ficha', 'Combinei um próximo passo concreto, com data', 'Fiz os encaminhamentos e preenchi com a família as primeiras páginas do caderno', 'Avisei que a equipe da Juliana vai procurar a família em 45 a 60 dias'],
  fim: ['Entreguei todas as fichas à coordenação', 'Não fiquei com foto, anotação ou contato de nenhuma família', 'Contei à coordenação qualquer situação de risco que apareceu'],
};

export const CASOS = [
{ id: 'cida', nome: 'Dona Cida',
  historia: 'Sou a Cida, tenho 58 anos. Moro com minha filha Tainá, de 26, e meus dois netos, de 5 e 9 anos. A Tainá perdeu o emprego no mercado há quatro meses. Eu faço faxina quando aparece e tiro uns R$ 600 por mês. É o único dinheiro da casa. O aluguel é R$ 650 e está dois meses atrasado. Chegou aviso de corte da luz. Teve semana que eu deixei de jantar para sobrar para as crianças. No mês passado acabou o gás e cozinhei com álcool. Parei o remédio de pressão porque não dava para comprar. Nunca fiz o CadÚnico. Devo R$ 900 no crediário de uma loja de móveis. Faço um bolo de pote que todo mundo elogia, e a Tainá faz unha muito bem.',
  roda: 'Comida 1 · Moradia 1 · Renda do trabalho 2 · Renda extra 3 · Controle 3 · Dívidas 4 · Proteção 0 · Sonhos 1',
  gabarito: { cor: 'vermelho', gravidade: 'grave', total3a: 9, rpp: 150 },
  gabaritoTexto: [['Renda por pessoa', 'R$ 600 ÷ 4 = R$ 150 (pode ter Bolsa Família)'], ['3A', 'Comida 2 · aluguel 2 · luz 2 · gás 1 · remédio 2 · condução 0 = 9 pontos'], ['Cor', 'VERMELHO grave'], ['Próximo passo', 'Ir ao CRAS Capela do Socorro com os documentos de todos para fazer o CadÚnico'], ['Outros caminhos', 'Depois do CadÚnico: Bolsa Família, luz, água e Gás do Povo. Remédio de pressão na UBS ou na Farmácia Popular. Renda extra: bolo de pote e unha por encomenda'], ['Armadilha', 'Querer resolver primeiro a dívida da loja. Ela espera: comida, casa e luz vêm antes']] },
{ id: 'robson', nome: 'Robson e Kelly',
  historia: 'Somos o Robson, de 35, e a Kelly, de 31, com três filhos de 2, 7 e 12 anos. O Robson faz entrega de moto por aplicativo e tira uns R$ 2.200 por mês, mas varia muito. Ele tem MEI, mas o DAS está atrasado há seis meses. Eu cuido das crianças, porque o pequeno não tem vaga na creche. Fizemos o CadÚnico há uns três anos. A conta de luz está atrasada e chegou aviso de corte. No fim do mês, às vezes falta coisa no mercado. O Robson está com o nome sujo por R$ 4.800 no cartão. Ligaram oferecendo um acordo de 12 parcelas de R$ 380. A gente quer muito aceitar. Eu faço coxinha e kibe que vendem rápido nas festas da família.',
  roda: 'Comida 4 · Moradia 5 · Renda do trabalho 4 · Renda extra 3 · Controle 4 · Dívidas 2 · Proteção 2 · Sonhos 3',
  gabarito: { cor: 'vermelho', gravidade: 'leve', total3a: 3, rpp: 440 },
  gabaritoTexto: [['Renda por pessoa', 'R$ 2.200 ÷ 5 = R$ 440 (sem Bolsa Família, mas com direito a desconto na luz e na água)'], ['3A', 'Comida 1 · luz 2 · demais 0 = 3 pontos'], ['Cor', 'VERMELHO leve'], ['Próximo passo', 'Atualizar o CadÚnico no CRAS (cadastro vencido pode tirar a Tarifa Social)'], ['O acordo', 'Não aceitar agora. R$ 380 são 17% da renda e vão faltar no mercado e na luz. Primeiro o básico, depois uma proposta que caiba'], ['MEI', 'Com o DAS atrasado, o Robson está sem auxílio-doença, e ele trabalha de moto. Quando o básico estiver garantido, procurar o Cate para parcelar o DAS'], ['Renda extra', 'Salgados por encomenda, sem estoque. Kelly pode cuidar de crianças da vizinhança junto com o filho dela'], ['Armadilha', 'Comemorar o acordo porque "limpar o nome é bom"']] },
{ id: 'antonio', nome: 'Seu Antônio',
  historia: 'Sou o Antônio, tenho 63 anos e sou aposentado com um salário mínimo. Minha esposa, a Marlene, de 60, faz costura em casa e tira uns R$ 800 por mês. A casa é nossa, quitada. As contas estão em dia e a gente anota tudo num caderno. Uma vez ou outra pego fiado no mercadinho e pago no dia 5. Não temos dívida. Não sobra nada guardado: se a geladeira quebrar, não sei o que fazer. Toda semana me ligam oferecendo empréstimo consignado. A Marlene tem mais clientes do que dá conta.',
  roda: 'Comida 9 · Moradia 9 · Renda do trabalho 6 · Renda extra 7 · Controle 8 · Dívidas 9 · Proteção 3 · Sonhos 5',
  gabarito: { cor: 'verde', gravidade: null, total3a: 0, rpp: 1210 },
  gabaritoTexto: [['Renda por pessoa', 'R$ 1.621 + R$ 800 = R$ 2.421 ÷ 2 = cerca de R$ 1.210'], ['3A', '0 pontos'], ['3C', 'Fiado às vezes 1 · resto 0 = 1 ponto'], ['Cor', 'VERDE'], ['Próximo passo', 'Separar todo mês um valor fixo da costura para uma reserva'], ['Proteger', 'Nunca passar dados por telefone. Consignado oferecido por ligação é caminho comum de golpe'], ['Multiplicar', 'Marlene pode subir um pouco o preço e pensar em se formalizar como MEI para ter INSS'], ['Armadilha', 'Achar que família no verde não precisa de nada. O verde é a hora de construir proteção']] },
];
