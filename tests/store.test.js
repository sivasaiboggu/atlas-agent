// Atlas: tests for the conversation store.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  STORAGE_KEY, DEFAULT_MODEL,
  emptyState, createConversation, getConversation, getActive, setActive,
  addMessage, renameConversation, deleteConversation,
  searchConversations, sortConversations, titleFromText,
  loadState, saveState, clearState, sanitizeConversation,
} from '../src/store.js';

function memoryStorage(seed = null) {
  const map = new Map(seed ? [[STORAGE_KEY, seed]] : []);
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, v); },
    removeItem: (k) => { map.delete(k); },
  };
}

describe('titleFromText', () => {
  it('uses the first line, capped at 48 chars', () => {
    assert.equal(titleFromText('Hello there'), 'Hello there');
    assert.equal(titleFromText(''), 'New chat');
    assert.equal(titleFromText('   '), 'New chat');
    const long = 'a'.repeat(60);
    assert.equal(titleFromText(long), `${'a'.repeat(47)}…`);
    assert.equal(titleFromText('First line\nSecond line'), 'First line');
  });
});

describe('conversations', () => {
  it('creates a conversation and makes it active', () => {
    const state = emptyState();
    const conv = createConversation(state, 'Explain recursion');
    assert.equal(state.activeId, conv.id);
    assert.equal(conv.title, 'Explain recursion');
    assert.equal(state.conversations.length, 1);
  });

  it('adds messages and retitles on the first user message', () => {
    const state = emptyState();
    const conv = createConversation(state);
    assert.equal(conv.title, 'New chat');
    addMessage(state, conv.id, 'user', 'What is TCP?');
    assert.equal(conv.title, 'What is TCP?');
    addMessage(state, conv.id, 'assistant', 'TCP is…');
    addMessage(state, conv.id, 'user', 'And UDP?');
    assert.equal(conv.title, 'What is TCP?', 'title stays from the first question');
    assert.equal(conv.messages.length, 3);
  });

  it('returns null when adding to a missing conversation', () => {
    const state = emptyState();
    assert.equal(addMessage(state, 'nope', 'user', 'hi'), null);
  });

  it('renames only with a non-empty title', () => {
    const state = emptyState();
    const conv = createConversation(state, 'Old name');
    assert.equal(renameConversation(state, conv.id, '  New name  '), true);
    assert.equal(conv.title, 'New name');
    assert.equal(renameConversation(state, conv.id, '   '), false);
    assert.equal(conv.title, 'New name');
    assert.equal(renameConversation(state, 'nope', 'X'), false);
  });

  it('deletes and moves the active pointer to the next conversation', () => {
    const state = emptyState();
    const a = createConversation(state, 'A');
    const b = createConversation(state, 'B');
    assert.equal(state.activeId, b.id);
    assert.equal(deleteConversation(state, b.id), true);
    assert.equal(state.activeId, a.id);
    assert.equal(deleteConversation(state, 'nope'), false);
  });

  it('deleting the last conversation clears the active id', () => {
    const state = emptyState();
    const a = createConversation(state, 'A');
    deleteConversation(state, a.id);
    assert.equal(state.activeId, null);
    assert.equal(state.conversations.length, 0);
  });

  it('setActive ignores unknown ids', () => {
    const state = emptyState();
    const a = createConversation(state, 'A');
    setActive(state, 'nope');
    assert.equal(state.activeId, a.id);
  });

  it('sorts by most recently updated first', () => {
    const state = emptyState();
    const a = createConversation(state, 'A');
    const b = createConversation(state, 'B');
    a.updatedAt = 100;
    b.updatedAt = 200;
    assert.deepEqual(sortConversations(state).map((c) => c.id), [b.id, a.id]);
  });

  it('searches titles and message text, case-insensitive', () => {
    const state = emptyState();
    const a = createConversation(state, 'Recursion help');
    const b = createConversation(state, 'Cooking tips');
    addMessage(state, b.id, 'user', 'How do I boil an egg?');
    assert.deepEqual(searchConversations(state, 'recursion').map((c) => c.id), [a.id]);
    assert.deepEqual(searchConversations(state, 'EGG').map((c) => c.id), [b.id]);
    assert.deepEqual(searchConversations(state, 'zzz'), []);
    assert.equal(searchConversations(state, '').length, 2);
  });
});

describe('sanitizeConversation', () => {
  it('keeps a plan id on an assistant message across a reload', () => {
    // A plan card in the chat renders from msg.planId. If the load
    // step drops it, the card never shows again after a reload even
    // though the plan itself is still stored.
    const raw = JSON.stringify({
      version: 1,
      settings: {},
      conversations: [{
        id: 'c1', title: 'Sample chat', createdAt: 1, updatedAt: 1,
        messages: [
          { role: 'user', text: 'Check the weather', usage: null, error: null, trace: null, ts: 1 },
          { role: 'assistant', text: 'Done.', usage: null, error: null, trace: [], planId: 'p1', ts: 2 },
        ],
      }],
      activeId: 'c1',
    });
    const state = loadState(memoryStorage(raw));
    assert.equal(state.conversations[0].messages[1].planId, 'p1');
  });

  it('drops a plan id that is not a string', () => {
    const conv = sanitizeConversation({
      id: 'c1', title: 'Sample chat',
      messages: [{ role: 'assistant', text: 'Done.', planId: 42 }],
    });
    assert.equal(conv.messages[0].planId, null);
  });
});

describe('persistence', () => {
  it('round-trips through storage', () => {
    const storage = memoryStorage();
    const state = emptyState();
    const conv = createConversation(state, 'Hello');
    addMessage(state, conv.id, 'user', 'Hello');
    state.settings.apiKey = 'AIza-test';
    state.settings.model = 'gemini-3.8-flash';
    assert.equal(saveState(storage, state), true);
    const loaded = loadState(storage);
    assert.equal(loaded.settings.apiKey, 'AIza-test');
    assert.equal(loaded.settings.model, 'gemini-3.8-flash');
    assert.equal(loaded.conversations.length, 1);
    assert.equal(loaded.conversations[0].messages[0].text, 'Hello');
    assert.equal(loaded.activeId, conv.id);
  });

  it('returns a fresh state for empty or corrupt storage', () => {
    assert.deepEqual(loadState(memoryStorage()), emptyState());
    assert.deepEqual(loadState(memoryStorage('not json{')), emptyState());
    assert.deepEqual(loadState(memoryStorage(JSON.stringify({ version: 99 }))), emptyState());
  });

  it('defaults to Gemini 3.8 Flash, the current Flash model', () => {
    assert.equal(DEFAULT_MODEL, 'gemini-3.8-flash');
    assert.equal(emptyState().settings.model, 'gemini-3.8-flash');
  });

  it('migrates a saved retired model to the default', () => {
    const raw = JSON.stringify({
      version: 1,
      settings: { apiKey: '', model: 'gemini-2.5-flash', theme: 'dark' },
      conversations: [],
      activeId: null,
    });
    const loaded = loadState(memoryStorage(raw));
    assert.equal(loaded.settings.model, DEFAULT_MODEL);
  });

  it('falls back to the default model for unknown model names', () => {
    const raw = JSON.stringify({
      version: 1,
      settings: { apiKey: '', model: 'gemini-9.9-ultra', theme: 'dark' },
      conversations: [],
      activeId: null,
    });
    const loaded = loadState(memoryStorage(raw));
    assert.equal(loaded.settings.model, DEFAULT_MODEL);
  });

  it('drops malformed conversations on load instead of crashing search', () => {
    const raw = JSON.stringify({
      version: 1,
      settings: { apiKey: 42, model: 'gemini-3.8-flash', theme: 'dark' },
      conversations: [
        { id: 'c1', title: 'Good chat', messages: [{ role: 'user', text: 'hello' }] },
        { title: 'No id, no messages' },
        { id: 'c2' },
        'not an object',
      ],
      activeId: 'missing-id',
    });
    const state = loadState(memoryStorage(raw));
    assert.equal(state.conversations.length, 2);
    assert.equal(state.conversations[1].title, 'New chat');
    assert.deepEqual(state.conversations[1].messages, []);
    assert.equal(state.settings.apiKey, '');
    assert.equal(state.activeId, 'c1', 'active id falls back to a conversation that exists');
    assert.equal(searchConversations(state, 'hello').length, 1);
    assert.equal(searchConversations(state, 'nothing').length, 0);
  });

  it('clears storage and returns a fresh state', () => {
    const storage = memoryStorage();
    const state = emptyState();
    createConversation(state, 'Hello');
    saveState(storage, state);
    const cleared = clearState(storage);
    assert.equal(storage.getItem(STORAGE_KEY), null);
    assert.deepEqual(cleared, emptyState());
  });
});
