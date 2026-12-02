// ============================================================================
// ASTROS DA ARENA - MOTOR DO SISTEMA (app.js)
// ============================================================================

const ADMIN_PASS = "admin123"; // Senha do painel administrativo
const WHATSAPP_ATENDIMENTO = "5517999999999";

function dataFutura(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().split("T")[0];
}

function formatarDataBR(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function extrairIdYoutube(url) {
  if (!url) return "";
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regExp);
  return match ? match[1] : (url.length === 11 ? url : "");
}

// Verifica automaticamente se o prazo do leilão já zerou
function verificarStatusAutomatico(leilao) {
  if (leilao.status === "ARQUIVADO" || leilao.status === "ENCERRADO") {
    return leilao.status;
  }
  const agora = new Date();
  if (leilao.dataEncerramento) {
    const horaFim = leilao.horario || "23:59";
    const fim = new Date(`${leilao.dataEncerramento}T${horaFim}:00`);
    if (agora >= fim) {
      return "ENCERRADO";
    }
  }
  if (leilao.status === "EM_BREVE" && leilao.dataAbertura) {
    const horaIni = leilao.horario || "00:00";
    const inicio = new Date(`${leilao.dataAbertura}T${horaIni}:00`);
    if (agora >= inicio) {
      return "ABERTO";
    }
  }
  return leilao.status;
}

const SEED_DATA = {
  leiloes: [
    {
      id: "leilao-1",
      nome: "1º Leilão Astros da Arena - Genética de Rodeio & Elite",
      cidade: "Meridiano - SP",
      status: "ABERTO",
      dataAbertura: dataFutura(-2),
      dataEncerramento: dataFutura(2),
      horario: "20:00",
      incremento: 100,
      parcelas: 30,
      capa: "https://unsplash.com"
    },
    {
      id: "leilao-2",
      nome: "Leilão Especial Touros de Pulo & Matrizes PO",
      cidade: "São José do Rio Preto - SP",
      status: "ABERTO",
      dataAbertura: dataFutura(-1),
      dataEncerramento: dataFutura(3),
      horario: "20:30",
      incremento: 150,
      parcelas: 30,
      capa: "https://unsplash.com"
    },
    {
      id: "leilao-3",
      nome: "Leilão Reserva Astros da Arena - Novilhas & Reprodutores",
      cidade: "Barretos - SP",
      status: "EM_BREVE",
      dataAbertura: dataFutura(5),
      dataEncerramento: dataFutura(8),
      horario: "20:00",
      incremento: 100,
      parcelas: 30,
      capa: "https://unsplash.com"
    },
    {
      id: "leilao-4",
      nome: "Mega Leilão Nacional Astros da Arena - Edição Ouro",
      cidade: "Uberaba - MG",
      status: "EM_BREVE",
      dataAbertura: dataFutura(10),
      dataEncerramento: dataFutura(14),
      horario: "19:30",
      incremento: 200,
      parcelas: 30,
      capa: "https://unsplash.com"
    }
  ],
  lotes: [
    {
      id: "lote-101",
      leilaoId: "leilao-1",
      numero: "01",
      categoria: "BOVINOS",
      registro: "AST 0101",
      nome: "REI DA ARENA FIV ASTROS",
      raca: "Nelore / Linhagem Pulo",
      sexo: "MACHO",
      nascimento: "15/08/2023",
      vendedor: "Fazenda Santa Fé - Meridiano/SP",
      status: "APROVADO",
      lanceAtual: 1200,
      compradorLider: "HARAS VALE VERDE",
      visitas: 148,
      foto1: "https://unsplash.com",
      foto2: "https://unsplash.com",
      youtubeUrl: "https://youtube.com",
      genealogia: {
        pai: "TROVÃO NEGRO FIV",
        paiPta: "+18,4",
        paiLact: "TOP 0,5%",
        mae: "ESTRELA DA ARENA PO",
        maePta: "+14,2",
        maeLact: "Matriz Campeã",
        avoPaterno: "FURACÃO PO",
        avoPaterna: "BONANÇA FIV",
        avoMaterno: "IMPÉRIO DA ARENA",
        avoMaterna: "RAINHA DO RODEIO",
        gpta: "+21,5",
        ipgl: "142",
        a2a2: "A2A2",
        comentarios: "Touro jovem de explosão muscular extrema, linhagem consagrada nas principais arenas do país. Exame andrológico positivo e pronto para cobertura."
      }
    },
    {
      id: "lote-102",
      leilaoId: "leilao-1",
      numero: "02",
      categoria: "BOVINOS",
      registro: "AST 0204",
      nome: "MEDUSA FIV IMPERIAL",
      raca: "Gir Leiteiro PO",
      sexo: "FÊMEA",
      nascimento: "10/03/2023",
      vendedor: "Agropecuária Imperial - SP",
      status: "APROVADO",
      lanceAtual: 950,
      compradorLider: "FAZENDA BOA VISTA",
      visitas: 112,
      foto1: "https://unsplash.com",
      foto2: "https://unsplash.com",
      youtubeUrl: "https://youtube.com",
      genealogia: {
        pai: "SANSÃO FIV KUBERA",
        paiPta: "+642 kg",
        paiLact: "14.890 kg",
        mae: "DUQUESA FIV RADAR",
        maePta: "+510 kg",
        maeLact: "12.450 kg",
        avoPaterno: "C.A. SANSÃO",
        avoPaterna: "PROFANA DE BRASÍLIA",
        avoMaterno: "RADAR DOS POÇÕES",
        avoMaterna: "JÓIA FIV",
        gpta: "+598 kg",
        ipgl: "168",
        a2a2: "A2A2",
        comentarios: "Novilha de pista com excelente caracterização racial, úbere equilibrado e prenhez confirmada de touro provado."
      }
    },
    {
      id: "lote-201",
      leilaoId: "leilao-2",
      numero: "01",
      categoria: "BOVINOS",
      registro: "AST 0310",
      nome: "GLADIADOR FIV BRUTO",
      raca: "Brahman / Linhagem Rodeio",
      sexo: "MACHO",
      nascimento: "22/06/2022",
      vendedor: "Cia Astros da Arena",
      status: "APROVADO",
      lanceAtual: 1800,
      compradorLider: "CIA DE RODEIO OURO",
      visitas: 204,
      foto1: "https://unsplash.com",
      foto2: "https://unsplash.com",
      youtubeUrl: "https://youtube.com",
      genealogia: {
        pai: "TITÃ DA ARENA",
        paiPta: "Elite Pulo",
        paiLact: "Invicto 2024",
        mae: "BRASA FIV",
        maePta: "Matriz Ouro",
        maeLact: "Linhagem Americana",
        avoPaterno: "CORONEL",
        avoPaterna: "FÚRIA PO",
        avoMaterno: "TERREMOTO",
        avoMaterna: "CHAMA PO",
        gpta: "TOP 1%",
        ipgl: "155",
        a2a2: "A2A2",
        comentarios: "Atleta de arena com alta intensidade de giro e coice. Acompanha histórico completo de apresentações e documentação sanitária."
      }
    }
  ]
};

function getDB() {
  const raw = localStorage.getItem("astros_arena_db_v1");
  let db = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(SEED_DATA));
  let mudou = !raw;
  db.leiloes = db.leiloes.map(l => {
    const novoStatus = verificarStatusAutomatico(l);
    if (novoStatus !== l.status) {
      l.status = novoStatus;
      mudou = true;
    }
    return l;
  });
  if (mudou) saveDB(db);
  return db;
}

function saveDB(db) {
  localStorage.setItem("astros_arena_db_v1", JSON.stringify(db));
}

function getUsuarioLogado() {
  const raw = localStorage.getItem("astros_usuario_logado");
  return raw ? JSON.parse(raw) : null;
}

function setUsuarioLogado(user) {
  if (user) localStorage.setItem("astros_usuario_logado", JSON.stringify(user));
  else localStorage.removeItem("astros_usuario_logado");
}

function getUsuarios() {
  const raw = localStorage.getItem("astros_usuarios");
  return raw ? JSON.parse(raw) : [];
}

function saveUsuarios(lista) {
  localStorage.setItem("astros_usuarios", JSON.stringify(lista));
}

function getLances() {
  const raw = localStorage.getItem("astros_lances");
  return raw ? JSON.parse(raw) : [];
}

function saveLances(lista) {
  localStorage.setItem("astros_lances", JSON.stringify(lista));
}

function renderHeaderPublico() {
  const user = getUsuarioLogado();
  return `
    <div class="top">
      <a href="Index.html" class="logo" style="text-decoration:none;color:#fff">⭐ ASTROS <span>DA ARENA</span></a>
      <div style="display:flex;align-items:center;gap:10px">
        ${user ? `<span style="font-size:12px;color:#f5c518;font-weight:700">Olá, ${user.nome.split(" ")[0]}</span>` : ""}
        <button class="menu-btn" aria-label="Menu" onclick="toggleMenu()">⋮</button>
      </div>
    </div>
    <div id="menu-dots" class="menu">
      <a href="Index.html">🏠 Agenda de Leilões</a>
      <a href="Catalogo.html">📋 Catálogo Geral de Lotes</a>
      <a href="Criar-lote.html">🐂 Quero Vender (Cadastrar Animal)</a>
      ${user
        ? `<a href="Cadastro-comprador.html">👤 Minha Conta (${user.perfil})</a>
           <a href="#" onclick="sairConta(event)" style="color:#f87171">🚪 Sair da Conta</a>`
        : `<a href="Cadastro-comprador.html">🤠 Entrar / Criar Cadastro</a>`
      }
    </div>
    <a href="https://wa.me{WHATSAPP_ATENDIMENTO}?text=Olá! Gostaria de informações sobre os Leilões Astros da Arena." target="_blank" class="whats-float" title="Atendimento WhatsApp">💬</a>
  `;
}

function toggleMenu() {
  const el = document.getElementById("menu-dots");
  if (el) el.style.display = el.style.display === "block" ? "none" : "block";
}

function sairConta(e) {
  e.preventDefault();
  setUsuarioLogado(null);
