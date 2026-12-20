/* Dray Eventos Esportivos · dados de DEMONSTRAÇÃO
   Times, jogadores e resultados são fictícios. As datas são montadas a partir
   do dia de hoje (fuso de São Paulo), então a prévia nunca fica vencida. */
(function () {
  'use strict';
  var TZ = 'America/Sao_Paulo';

  function hojeSP() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  function addDias(iso, n) {
    var d = new Date(iso + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function proximoSabado(iso) {
    var dow = new Date(iso + 'T12:00:00Z').getUTCDay();
    return addDias(iso, (6 - dow + 7) % 7);
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }

  /* Tabela em turno único (método do círculo) */
  function roundRobin(ids) {
    var t = ids.slice();
    if (t.length % 2) t.push(null);
    var n = t.length, rodadas = [];
    for (var r = 0; r < n - 1; r++) {
      var jogos = [];
      for (var i = 0; i < n / 2; i++) {
        var a = t[i], b = t[n - 1 - i];
        if (a && b) jogos.push(r % 2 ? [b, a] : [a, b]);
      }
      rodadas.push(jogos);
      t.splice(1, 0, t.pop());
    }
    return rodadas;
  }

  var HORARIOS = ['08:00', '09:15', '10:30', '11:45', '13:00', '14:15'];

  /* Monta os jogos de um campeonato a partir de uma data inicial (sábados) */
  function gerarJogos(camp, inicioISO) {
    var rodadas = roundRobin(camp.times.map(function (t) { return t.id; }));
    var jogos = [];
    rodadas.forEach(function (lista, ri) {
      var data = addDias(inicioISO, ri * 7);
      lista.forEach(function (par, gi) {
        jogos.push({
          id: camp.id + '-r' + (ri + 1) + 'j' + (gi + 1),
          rodada: ri + 1,
          data: data,
          hora: HORARIOS[Math.floor(gi / 2)] || '15:30',
          campo: 'Campo ' + (gi % 2 + 1),
          m: par[0], v: par[1],
          status: 'agendado',
          gols: [], gkM: null, gkV: null
        });
      });
    });
    return jogos;
  }

  var NOMES = ['Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Felipe', 'Bruno', 'Thiago', 'Diego', 'Rodrigo', 'Leandro', 'Anderson', 'Marcos', 'Vinícius', 'Gustavo', 'Henrique', 'Igor', 'João', 'Pedro', 'Caio', 'Renan', 'Wesley', 'Douglas', 'Fábio', 'Daniel', 'Eduardo', 'Alex', 'Murilo', 'Otávio', 'Samuel', 'Wellington', 'Jefferson', 'Kauã', 'Luan', 'Nícolas', 'Paulo', 'Ricardo', 'Sérgio', 'Vitor', 'Cauê', 'Elias'];
  var SOBRENOMES = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Pereira', 'Ferreira', 'Almeida', 'Costa', 'Rodrigues', 'Gomes', 'Martins', 'Araújo', 'Barbosa', 'Ribeiro', 'Carvalho', 'Rocha', 'Dias', 'Nascimento', 'Moreira', 'Cardoso', 'Teixeira', 'Mendes', 'Freitas', 'Pinto', 'Nunes', 'Batista', 'Correia', 'Monteiro', 'Vieira'];
  var APELIDOS = ['Baixinho', 'Neguinho', 'Alemão', 'Gordinho', 'Tchê', 'Magrão', 'Juninho', 'Cabeça', 'Pezão', 'Japa', 'Ligeirinho', 'Paraíba', 'Mineiro', 'Fumaça', 'Bola', 'Tanque'];
  var ELENCO = ['GOL', 'ZAG', 'ZAG', 'LAT', 'LAT', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA', 'GOL'];

  function gerarElenco(r, timeId, qtd, usados) {
    var lista = [], nums = {};
    for (var i = 0; i < qtd; i++) {
      var nome, tent = 0;
      do { nome = pick(r, NOMES) + ' ' + pick(r, SOBRENOMES) + ' ' + pick(r, SOBRENOMES); tent++; } while (usados[nome] && tent < 20);
      usados[nome] = 1;
      var pos = ELENCO[i % ELENCO.length];
      var num = pos === 'GOL' ? (i === 0 ? 1 : 12) : 0;
      while (!num || nums[num]) num = 2 + Math.floor(r() * 28);
      nums[num] = 1;
      var nasc = (1984 + Math.floor(r() * 22)) + '-' + String(1 + Math.floor(r() * 12)).padStart(2, '0') + '-' + String(1 + Math.floor(r() * 28)).padStart(2, '0');
      lista.push({
        id: timeId + '-p' + (i + 1),
        time: timeId,
        nome: nome,
        apelido: r() < 0.3 ? pick(r, APELIDOS) : '',
        numero: num,
        pos: pos,
        nasc: nasc
      });
    }
    return lista;
  }

  function codigo(r, sigla) { return sigla + '-' + (1000 + Math.floor(r() * 9000)); }

  function simular(r, jogo, elencos) {
    var dist = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 5];
    var gm = pick(r, dist), gv = pick(r, dist);
    var gols = [];
    function marcar(timeId, qtd) {
      var linha = elencos[timeId].filter(function (p) { return p.pos !== 'GOL'; });
      var pesos = linha.map(function (p) { return p.pos === 'ATA' ? 5 : p.pos === 'MEI' ? 3 : 1; });
      var total = pesos.reduce(function (a, b) { return a + b; }, 0);
      for (var i = 0; i < qtd; i++) {
        var x = r() * total, k = 0;
        while (k < pesos.length - 1 && x > pesos[k]) { x -= pesos[k]; k++; }
        gols.push({ j: linha[k].id, t: timeId, min: 1 + Math.floor(r() * 50) });
      }
    }
    marcar(jogo.m, gm); marcar(jogo.v, gv);
    gols.sort(function (a, b) { return a.min - b.min; });
    jogo.gols = gols;
    jogo.gkM = elencos[jogo.m][0].id;
    jogo.gkV = elencos[jogo.v][0].id;
    jogo.status = 'encerrado';
  }

  function seed() {
    var r = rng(20270117);
    var hoje = hojeSP();
    var usados = {};

    var society = {
      id: 'society',
      nome: 'Copa Dray de Futebol Society',
      curto: 'Copa Society',
      categoria: 'Categoria livre',
      status: 'andamento',
      prazo: null,
      limite: 20,
      times: [
        { id: 'rvz', nome: 'Real Várzea', sigla: 'RVZ', c1: '#123e8c', c2: '#ffffff' },
        { id: 'unv', nome: 'Unidos da Vila', sigla: 'UNV', c1: '#a3121c', c2: '#ffffff' },
        { id: 'aba', nome: 'Atlético Bairro Alto', sigla: 'ABA', c1: '#151515', c2: '#f2c200' },
        { id: 'gal', nome: 'Galáticos FC', sigla: 'GAL', c1: '#4d2479', c2: '#e9d8ff' },
        { id: 'len', nome: 'Leões do Norte', sigla: 'LEN', c1: '#9c4a00', c2: '#ffd8a8' },
        { id: 'jus', nome: 'Juventude Serrana', sigla: 'JUS', c1: '#0b5d34', c2: '#ffffff' },
        { id: 'tig', nome: 'Tigres da Leste', sigla: 'TIG', c1: '#3a2a00', c2: '#ffb21e' },
        { id: 'fer', nome: 'Ferroviária do Parque', sigla: 'FER', c1: '#5c0f2e', c2: '#ffffff' }
      ],
      jogadores: [],
      jogos: []
    };
    var elencos = {};
    society.times.forEach(function (t) {
      t.codigo = codigo(r, t.sigla);
      t.resp = pick(r, NOMES) + ' ' + pick(r, SOBRENOMES);
      elencos[t.id] = gerarElenco(r, t.id, 12, usados);
      society.jogadores = society.jogadores.concat(elencos[t.id]);
    });
    /* rodada 5 cai no próximo sábado (ou hoje, se hoje for sábado); 1 a 4 já foram */
    var r5 = proximoSabado(hoje);
    society.jogos = gerarJogos(society, addDias(r5, -28));
    var agora = Date.now();
    society.jogos.forEach(function (j) { if (new Date(j.data + 'T' + j.hora + ':00-03:00').getTime() + 60 * 60 * 1000 < agora) simular(r, j, elencos); });
    society.inscricaoAte = addDias(r5, -35);

    var verao = {
      id: 'verao',
      nome: 'Copa Dray de Verão',
      curto: 'Copa de Verão',
      categoria: 'Categoria livre',
      status: 'inscricoes',
      prazo: addDias(hoje, 21),
      inicio: proximoSabado(addDias(hoje, 28)),
      limite: 20,
      times: [
        { id: 'ams', nome: 'Amigos do Society', sigla: 'AMS', c1: '#0d4f6b', c2: '#bff0ff' },
        { id: 'bof', nome: 'Bola de Ouro FC', sigla: 'BOF', c1: '#5a4300', c2: '#ffd24a' },
        { id: 'edm', nome: 'Estrela da Manhã', sigla: 'EDM', c1: '#26324a', c2: '#ffffff' },
        { id: 'res', nome: 'Resenha FC', sigla: 'RES', c1: '#6b1d1d', c2: '#ffc9c9' }
      ],
      jogadores: [],
      jogos: []
    };
    verao.times.forEach(function (t, i) {
      t.codigo = codigo(r, t.sigla);
      t.resp = pick(r, NOMES) + ' ' + pick(r, SOBRENOMES);
      verao.jogadores = verao.jogadores.concat(gerarElenco(r, t.id, [9, 6, 11, 3][i], usados));
    });

    return { v: 1, criado: hoje, campeonatos: [society, verao] };
  }

  window.DRAY = {
    TZ: TZ,
    hojeSP: hojeSP,
    addDias: addDias,
    proximoSabado: proximoSabado,
    gerarJogos: gerarJogos,
    seed: seed
  };
})();
