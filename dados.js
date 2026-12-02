// ============================================================================
// ASTROS DA ARENA - CONEXÃO REAL COM SUPABASE (app.js)
// ============================================================================

const SUPABASE_URL = "https://supabase.co";
const SUPABASE_KEY = "sb_publishable_F0edlgFXAhHp_eG3qhcUKg_mzYQUyx4";
const ADMIN_PASS = "admin123";
const WHATSAPP_ATENDIMENTO = "5517999999999";

async function sbFetch(path, options = {}) {
  const headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...options, headers });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `Erro HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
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

function verificarStatusAutomatico(leilao) {
  if (leilao.status === "ARQUIVADO" || leilao.status === "ENCERRADO") return leilao.status;
  const agora = new Date();
  if (leilao.data_encerramento) {
    const horaFim = leilao.horario || "23:59";
    const fim = new Date(`${leilao.data_encerramento}T${horaFim}:00`);
    if (agora >= fim) return "ENCERRADO";
  }
  if (leilao.status === "EM_BREVE" && leilao.data_abertura) {
    const horaIni = leilao.horario || "00:00";
    const inicio = new Date(`${leilao.data_abertura}T${horaIni}:00`);
    if (agora >= inicio) return "ABERTO";
  }
  return leilao.status;
}

// --- LEILÕES ---
async function apiGetLeiloes() {
  const lista = await sbFetch("leiloes?select=*&order=criado_em.desc");
  for (const l of lista) {
    const novo = verificarStatusAutomatico(l);
    if (novo !== l.status) {
      l.status = novo;
      await apiUpdateLeilao(l.id, { status: novo });
    }
  }
  return lista;
}

async function apiInsertLeilao(dados) {
  return sbFetch("leiloes", {
    method: "POST",
    headers: { "Prefer": "return=representation" },
    body: JSON.stringify(dados)
  });
}

async function apiUpdateLeilao(id, patch) {
  return sbFetch(`leiloes?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch)
  });
}

// --- LOTES ---
async function apiGetLotes() {
  return sbFetch("lotes?select=*&order=numero.asc");
}

async function apiInsertLote(dados) {
  return sbFetch("lotes", {
    method: "POST",
    headers: { "Prefer": "return=representation" },
    body: JSON.stringify(dados)
  });
}

async function apiUpdateLote(id, patch) {
  return sbFetch(`lotes?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch)
  });
}

async function apiDeleteLote(id) {
  return sbFetch(`lotes?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
}

// --- LANCES ---
async function apiGetLances(loteId = null) {
  const filtro = loteId ? `lote_id=eq.${encodeURIComponent(loteId)}&` : "";
  return sbFetch(`lances?${filtro}select=*&order=criado_em.desc`);
}

async function apiInsertLance(dados) {
  return sbFetch("lances", {
    method: "POST",
    headers: { "Prefer": "return=representation" },
    body: JSON.stringify(dados)
  });
}

// --- USUÁRIOS ---
async function apiGetUsuarios() {
  return sbFetch("usuarios?select=*&order=criado_em.desc");
}

async function apiInsertUsuario(dados) {
  return sbFetch("usuarios", {
    method: "POST",
    headers: { "Prefer": "return=representation" },
    body: JSON.stringify(dados)
  });
}

async function apiLoginUsuario(identificador, senha) {
  const idEnc = encodeURIComponent(identificador);
  const senEnc = encodeURIComponent(senha);
  const res = await sbFetch(`usuarios?or=(whatsapp.eq.${idEnc},doc.eq.${idEnc})&senha=eq.${senEnc}&select=*`);
  return res && res.length ? res[0] : null;
}

function getUsuarioLogado() {
  const raw = localStorage.getItem("astros_usuario_logado");
  return raw ? JSON.parse(raw) : null;
}

function setUsuarioLogado(user) {
  if (user) localStorage.setItem("astros_usuario_logado", JSON.stringify(user));
  else localStorage.removeItem("astros_usuario_logado");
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
  window.location.href = "Index.html";
}
