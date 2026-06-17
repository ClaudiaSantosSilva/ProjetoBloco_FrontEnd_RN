import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "https://travelagencyapi-a5zb.onrender.com/api/v1";
const STORAGE_KEY = "travelAgencyAuth";
const PENDENTE_KEY = "pacote_pendente";

async function postJson(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(messageFor(res.status, text));
  }
  return res.json();
}

function messageFor(status, text) {
  if (status === 400) return "Dados inválidos. Verifique e tente novamente.";
  if (status === 401) return "E-mail ou senha incorretos.";
  if (status === 429) return "Muitas tentativas. Aguarde um minuto.";
  return text || "Erro ao conectar. Tente novamente em instantes.";
}

export async function login(credentials) {
  const auth = await postJson("/auth/login", credentials);
  await saveAuth(auth);
  return auth;
}

export async function register(payload) {
  const auth = await postJson("/auth/register", payload);
  await saveAuth(auth);
  return auth;
}

export async function saveAuth(auth) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

export async function loadAuth() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function clearAuth() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

async function authHeaders() {
  const auth = await loadAuth();
  const headers = { "Content-Type": "application/json" };
  if (auth?.accessToken) headers.Authorization = `Bearer ${auth.accessToken}`;
  return headers;
}

export async function buscarExtras(destino) {
  const res = await fetch(`${API_BASE}/travel-tickets/extras?destino=${encodeURIComponent(destino)}`);
  if (!res.ok) throw new Error("Não foi possível carregar hotéis e passeios.");
  return res.json();
}

export async function buscarPassagens({ origem, destino, dataIda, dataVolta, adultos, criancas }) {
  const qs = new URLSearchParams({
    Origem: origem,
    Destino: destino,
    DataIda: dataIda,
    Adultos: String(adultos),
    Criancas: String(criancas),
  });
  if (dataVolta) qs.set("DataVolta", dataVolta);
  const res = await fetch(`${API_BASE}/travel-tickets/search?${qs.toString()}`);
  if (!res.ok) throw new Error(`Erro na API: ${res.status}`);
  return res.json();
}

export async function buscarAeroportos(q) {
  const res = await fetch(`${API_BASE}/airports/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error("Erro ao buscar aeroportos");
  return res.json();
}

export async function salvarPacote(pacote) {
  const res = await fetch(`${API_BASE}/travel-packages`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify(pacote),
  });
  if (!res.ok) throw new Error("Não foi possível salvar o pacote.");
  return res.json();
}

export async function listarPacotes() {
  const res = await fetch(`${API_BASE}/travel-packages`, { headers: await authHeaders() });
  if (!res.ok) throw new Error("Não foi possível carregar seus pacotes.");
  return res.json();
}

export async function cancelarPacote(id) {
  const res = await fetch(`${API_BASE}/travel-packages/${id}/cancel`, {
    method: "POST",
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error("Não foi possível cancelar o pacote.");
  return res.json();
}

export async function guardarPacotePendente(pacote) {
  await AsyncStorage.setItem(PENDENTE_KEY, JSON.stringify(pacote));
}

// export async function resgatarPacotePendente() {
//   const pendente = await AsyncStorage.getItem(PENDENTE_KEY);
//   if (!pendente) return;
//   try {
//     await salvarPacote(JSON.parse(pendente));
//     await AsyncStorage.removeItem(PENDENTE_KEY);
//   } catch {
//     return;
//   }
// }
export async function resgatarPacotePendente(auth) {
  const pendente = await AsyncStorage.getItem("pacote_pendente");
  if (!pendente || !auth) return;
  try {
    const pacote = JSON.parse(pendente);
    const chave = `pacotes_${auth.email}`;
    const existentes = await AsyncStorage.getItem(chave);
    const lista = existentes ? JSON.parse(existentes) : [];
    await AsyncStorage.setItem(chave, JSON.stringify([...lista, pacote]));
    await AsyncStorage.removeItem("pacote_pendente");
  } catch {
    return;
  }
}
