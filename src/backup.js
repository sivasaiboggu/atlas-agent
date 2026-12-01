// Atlas — back up and restore.
// Export downloads every local thing Atlas keeps (chats, tasks, notes,
// reminders, plans, model + theme) as one JSON file. The API key is
// never included — a backup must be safe to keep anywhere. Import
// validates the file before touching anything; a bad file changes
// nothing.

import { DEFAULT_MODEL, MODELS, sanitizeConversations } from './store.js';

export const BACKUP_APP = 'atlas-agent';
export const BACKUP_VERSION = 1;

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function validConversation(c) {
  return isObject(c)
    && typeof c.id === 'string' && c.id
    && typeof c.title === 'string'
    && Array.isArray(c.messages)
    && c.messages.every((m) => isObject(m) && typeof m.text === 'string' && (m.role === 'user' || m.role === 'assistant'));
}

function validTask(t) {
  return isObject(t) && typeof t.id === 'string' && typeof t.title === 'string' && typeof t.done === 'boolean';
}

function validNote(n) {
  return isObject(n) && typeof n.id === 'string' && typeof n.title === 'string' && typeof n.text === 'string';
}

function validReminder(r) {
  return isObject(r) && typeof r.id === 'string' && typeof r.what === 'string' && typeof r.at === 'number' && typeof r.status === 'string';
}

function validPlan(p) {
  return isObject(p)
    && typeof p.id === 'string' && typeof p.title === 'string'
    && Array.isArray(p.steps)
    && p.steps.every((s) => isObject(s) && typeof s.label === 'string' && typeof s.status === 'string');
}

export function buildBackup({ state, tasks, notes, reminders, plans }) {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    state: {
      settings: {
        model: MODELS.includes(state?.settings?.model) ? state.settings.model : DEFAULT_MODEL,
        theme: state?.settings?.theme || 'dark',
      },
      conversations: sanitizeConversations(state?.conversations),
      activeId: state?.activeId || null,
    },
    tasks: (Array.isArray(tasks) ? tasks : []).filter(validTask),
    notes: (Array.isArray(notes) ? notes : []).filter(validNote),
    reminders: (Array.isArray(reminders) ? reminders : []).filter(validReminder),
    plans: (Array.isArray(plans) ? plans : []).filter(validPlan),
  };
}

export function validateBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, error: 'That file is not a backup.' };
  }
  if (data.app !== BACKUP_APP) {
    return { ok: false, error: 'That file is not an Atlas backup.' };
  }
  if (data.version !== BACKUP_VERSION) {
    return { ok: false, error: 'That backup is from a different version of Atlas.' };
  }
  if (!data.state || !Array.isArray(data.state.conversations)) {
    return { ok: false, error: 'The backup is missing its chats.' };
  }
  if (!data.state.conversations.every(validConversation)) {
    return { ok: false, error: 'The backup has a bad chat entry.' };
  }
  for (const key of ['tasks', 'notes', 'reminders', 'plans']) {
    if (data[key] !== undefined && !Array.isArray(data[key])) {
      return { ok: false, error: `The backup has a bad ${key} section.` };
    }
  }
  const checks = { tasks: validTask, notes: validNote, reminders: validReminder, plans: validPlan };
  for (const key of ['tasks', 'notes', 'reminders', 'plans']) {
    if (Array.isArray(data[key]) && !data[key].every(checks[key])) {
      return { ok: false, error: `The backup has a bad ${key} entry.` };
    }
  }
  return { ok: true };
}

export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(String(text || ''));
  } catch (err) {
    return { ok: false, error: 'That file is not valid JSON.' };
  }
  const check = validateBackup(data);
  if (!check.ok) return check;
  return { ok: true, data };
}
