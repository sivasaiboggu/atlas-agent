// Atlas: conversation store.
// Pure state + a tiny storage adapter, so the logic is testable without
// a browser. All persistence is localStorage; nothing leaves the machine.
// Shape:
//   { version: 1,
//     settings: { apiKey, model, theme },
//     conversations: [ { id, title, createdAt, updatedAt,
//                        messages: [ { role: 'user'|'assistant', text,
//                                      usage: {prompt, candidates, total} | null,
//                                      error: string | null,
//                                      trace: [{ name, args, result }] | null,
//                                      ts } ] } ],
//     activeId: string | null }

export const STORAGE_KEY = 'atlas-agent:v1';
export const DEFAULT_MODEL = 'gemini-3.8-flash';
export const MODELS = ['gemini-3.8-flash'];

export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function emptyState() {
  return {
    version: 1,
    settings: { apiKey: '', model: DEFAULT_MODEL, theme: 'dark' },
    conversations: [],
    activeId: null,
  };
}

export function newConversation(firstText = '') {
  const now = Date.now();
  return {
    id: newId(),
    title: titleFromText(firstText),
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

// First line of the first user message, capped at 48 chars.
export function titleFromText(text) {
  const line = String(text || '').split('\n')[0].trim();
  if (!line) return 'New chat';
  return line.length > 48 ? `${line.slice(0, 47).trimEnd()}…` : line;
}

export function createConversation(state, firstText = '') {
  const conv = newConversation(firstText);
  state.conversations.unshift(conv);
  state.activeId = conv.id;
  return conv;
}

export function getConversation(state, id) {
  return state.conversations.find((c) => c.id === id) || null;
}

export function getActive(state) {
  return state.activeId ? getConversation(state, state.activeId) : null;
}

export function setActive(state, id) {
  if (getConversation(state, id)) state.activeId = id;
  return getActive(state);
}

export function addMessage(state, convId, role, text, extra = {}) {
  const conv = getConversation(state, convId);
  if (!conv) return null;
  const msg = {
    role,
    text: String(text ?? ''),
    usage: extra.usage ?? null,
    error: extra.error ?? null,
    trace: extra.trace ?? null,
    ts: Date.now(),
  };
  conv.messages.push(msg);
  conv.updatedAt = Date.now();
  if (role === 'user' && conv.messages.filter((m) => m.role === 'user').length === 1) {
    conv.title = titleFromText(text);
  }
  return msg;
}

export function renameConversation(state, convId, title) {
  const conv = getConversation(state, convId);
  if (!conv) return false;
  const clean = String(title || '').trim().slice(0, 120);
  if (!clean) return false;
  conv.title = clean;
  conv.updatedAt = Date.now();
  return true;
}

export function deleteConversation(state, convId) {
  const idx = state.conversations.findIndex((c) => c.id === convId);
  if (idx === -1) return false;
  state.conversations.splice(idx, 1);
  if (state.activeId === convId) {
    state.activeId = state.conversations[0] ? state.conversations[0].id : null;
  }
  return true;
}

export function searchConversations(state, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [...state.conversations];
  return state.conversations.filter((c) =>
    String(c?.title || '').toLowerCase().includes(q) ||
    (Array.isArray(c?.messages) ? c.messages : []).some((m) => String(m?.text || '').toLowerCase().includes(q)));
}

// A stored conversation is only usable when it has a string id, a
// string title and message objects with string text. Anything else
// is dropped on load (or repaired with a plain default) so one bad
// entry cannot crash the sidebar, Home or search.
function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

export function sanitizeConversation(conv) {
  if (!isPlainObject(conv)) return null;
  if (typeof conv.id !== 'string' || !conv.id) return null;
  const messages = Array.isArray(conv.messages)
    ? conv.messages.filter(isPlainObject).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      text: typeof m.text === 'string' ? m.text : '',
      usage: isPlainObject(m.usage) ? m.usage : null,
      error: typeof m.error === 'string' ? m.error : null,
      trace: Array.isArray(m.trace) ? m.trace : null,
      planId: typeof m.planId === 'string' ? m.planId : null,
      ts: typeof m.ts === 'number' ? m.ts : Date.now(),
    }))
    : [];
  return {
    id: conv.id,
    title: typeof conv.title === 'string' && conv.title ? conv.title : 'New chat',
    createdAt: typeof conv.createdAt === 'number' ? conv.createdAt : Date.now(),
    updatedAt: typeof conv.updatedAt === 'number' ? conv.updatedAt : Date.now(),
    messages,
  };
}

export function sanitizeConversations(list) {
  if (!Array.isArray(list)) return [];
  return list.map(sanitizeConversation).filter(Boolean);
}

export function sortConversations(state) {
  return [...state.conversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

// Storage adapter: any object with getItem/setItem/removeItem.
export function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return emptyState();
    const state = emptyState();
    state.settings = { ...state.settings, ...(parsed.settings || {}) };
    if (!MODELS.includes(state.settings.model)) state.settings.model = DEFAULT_MODEL;
    if (!['dark', 'light'].includes(state.settings.theme)) state.settings.theme = 'dark';
    if (typeof state.settings.apiKey !== 'string') state.settings.apiKey = '';
    state.conversations = sanitizeConversations(parsed.conversations);
    state.activeId = parsed.activeId && state.conversations.some((c) => c.id === parsed.activeId)
      ? parsed.activeId
      : (state.conversations[0]?.id ?? null);
    return state;
  } catch (err) {
    return emptyState();
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    return false;
  }
}

export function clearState(storage) {
  try {
    storage.removeItem(STORAGE_KEY);
  } catch (err) { /* storage unavailable: nothing to clear */ }
  return emptyState();
}
