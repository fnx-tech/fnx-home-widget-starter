/*! fnx-widget {"id":"my-first-widget","name":{"en":"My first widget","ar":"بطاقتي الأولى"},"author":"Your Name","sizes":[{"w":2,"h":2},{"w":4,"h":2}],"outside":[],"storage":"none","version":"1.0.0","entry":"dist/widget.js","words":{"en":{"title":"My first widget","hello":"Hello","yourName":"Your name","settings":"Settings","save":"Save","needName":"Open Settings and type your name."},"ar":{"title":"بطاقتي الأولى","hello":"مرحبًا","yourName":"اسمك","settings":"الإعدادات","save":"حفظ","needName":"افتح الإعدادات واكتب اسمك."}}} */
// Runs in the sealed frame: no storage of its own, no outside requests. It talks to the page only with the messages in the store's messages.json.
// The build puts both words files in place of the token on the next line.
const WORDS = {"en":{"title":"My first widget","hello":"Hello","yourName":"Your name","settings":"Settings","save":"Save","needName":"Open Settings and type your name."},"ar":{"title":"بطاقتي الأولى","hello":"مرحبًا","yourName":"اسمك","settings":"الإعدادات","save":"حفظ","needName":"افتح الإعدادات واكتب اسمك."}};

const state = { settings: {}, lang: 'en', dir: 'ltr', editing: false };

const root = document.getElementById('root') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));

function t(key) {
  return (WORDS[state.lang] && WORDS[state.lang][key]) || WORDS.en[key] || key;
}

function send(message) {
  window.parent.postMessage(message, '*');
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// EDIT HERE: what the widget shows when it has a name. Every visible text comes from words/en.json and words/ar.json through t().
function content() {
  if (!state.settings.name) return el('p', 'note', t('needName'));
  return el('p', 'greeting', `${t('hello')}, ${state.settings.name}`);
}

// EDIT HERE: the one setting. Add a field by adding a name to FIELDS and its words key to both words files.
const FIELDS = [{ name: 'name', words: 'yourName' }];

// A form's submit event never fires in the homepage's frame (it allows scripts only), so the setting is saved from the button's click and from Enter in the field.
function settingsForm() {
  const form = el('div', 'settings');
  const inputs = {};
  const save = () => {
    const next = { ...state.settings };
    for (const field of FIELDS) next[field.name] = inputs[field.name].value.trim();
    state.settings = next;
    state.editing = false;
    send({ type: 'fnx:save', settings: next });
    render();
  };
  for (const field of FIELDS) {
    const label = el('label', 'field');
    label.append(el('span', 'field-name', t(field.words)));
    const input = el('input');
    input.value = state.settings[field.name] || '';
    input.setAttribute('aria-label', t(field.words));
    input.autocomplete = 'off';
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') save();
    });
    label.append(input);
    form.append(label);
    inputs[field.name] = input;
  }
  const button = el('button', 'button', t('save'));
  button.type = 'button';
  button.addEventListener('click', save);
  form.append(button);
  return form;
}

function render() {
  root.dir = state.dir;
  root.lang = state.lang;
  root.replaceChildren();
  const header = el('div', 'header');
  header.append(el('h1', 'title', t('title')));
  const toggle = el('button', 'link', t('settings'));
  toggle.type = 'button';
  toggle.addEventListener('click', () => {
    state.editing = !state.editing;
    render();
  });
  header.append(toggle);
  root.append(header);
  root.append(state.editing ? settingsForm() : content());
}

window.addEventListener('message', (event) => {
  if (event.source !== window.parent) return;
  const message = event.data;
  if (!message || typeof message.type !== 'string') return;
  if (message.type === 'fnx:settings') {
    state.settings = message.settings && typeof message.settings === 'object' ? message.settings : {};
    render();
  } else if (message.type === 'fnx:language') {
    state.lang = message.code === 'ar' ? 'ar' : 'en';
    state.dir = message.direction === 'rtl' ? 'rtl' : 'ltr';
    render();
  } else if (message.type === 'fnx:theme') {
    const variables = message.variables && typeof message.variables === 'object' ? message.variables : {};
    for (const [name, value] of Object.entries(variables)) root.style.setProperty(name, String(value));
  }
});

// EDIT HERE: the look. The colours, font and corner radius come from the page as --fnx-* variables; the second value is the fallback.
const style = document.createElement('style');
style.textContent = `
  :root { color-scheme: light dark; }
  body { margin: 0; }
  #root { box-sizing: border-box; min-height: 100vh; padding: 12px; background: var(--fnx-color-background, #fff); color: var(--fnx-color-text, #1a1a1a); font-family: var(--fnx-font-family, system-ui, sans-serif); font-size: 14px; }
  .header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-block-end: 8px; }
  .title { margin: 0; font-size: 16px; overflow-wrap: anywhere; }
  .link { background: none; border: 0; padding: 0; color: var(--fnx-color-accent, #1a73e8); font: inherit; cursor: pointer; }
  .greeting { margin: 8px 0; font-size: 20px; overflow-wrap: anywhere; }
  .note { margin: 8px 0; color: var(--fnx-color-muted, #5f6368); }
  .settings { display: grid; gap: 8px; }
  .field { display: grid; gap: 4px; }
  .field-name { color: var(--fnx-color-muted, #5f6368); }
  input { box-sizing: border-box; width: 100%; min-width: 0; padding: 6px 8px; border: 1px solid var(--fnx-color-border, #dadce0); border-radius: var(--fnx-radius, 8px); background: transparent; color: inherit; font: inherit; }
  .button { justify-self: start; padding: 6px 14px; border: 0; border-radius: var(--fnx-radius, 8px); background: var(--fnx-color-accent, #1a73e8); color: var(--fnx-color-background, #fff); font: inherit; cursor: pointer; }
`;
document.head.append(style);

render();
send({ type: 'fnx:ready' });
