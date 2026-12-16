/**
 * Runs inside the sandboxed preview, before the user's code.
 *
 * Kept as plain JavaScript text on purpose: if it were a TypeScript function sent
 * with .toString(), the build could rewrite it with helpers (like __spreadValues)
 * that don't exist inside the iframe.
 */
const HARNESS = String.raw`
(function (channel) {
  var send = function (message) {
    parent.postMessage(Object.assign({ channel: channel }, message), '*');
  };

  var format = function (value) {
    if (typeof value === 'string') return value;
    if (value instanceof Error) return value.name + ': ' + value.message;
    try { return JSON.stringify(value); } catch (e) { return String(value); }
  };

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var original = console[level].bind(console);
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      send({ type: 'console', level: level, text: args.map(format).join(' ') });
      original.apply(null, args);
    };
  });
  addEventListener('error', function (event) {
    send({ type: 'console', level: 'error', text: event.message });
  });
  addEventListener('unhandledrejection', function (event) {
    send({ type: 'console', level: 'error', text: 'Unhandled rejection: ' + format(event.reason) });
  });

  // A hidden check frame often can't hold real focus, so also remember where the
  // page tried to move it. t.focused() uses this when document.activeElement can't.
  var lastFocused = null;
  var nativeFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function () {
    lastFocused = this;
    return nativeFocus.apply(this, arguments);
  };
  document.addEventListener('focusin', function (event) { lastFocused = event.target; }, true);

  var sleep = function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };
  var settle = function () { return sleep(0); };
  var need = function (el) {
    if (!el) throw new Error("Couldn't find the element. Check the data-testid.");
    return el;
  };
  var mouse = function (el, type, bubbles) {
    el.dispatchEvent(new MouseEvent(type, { bubbles: bubbles !== false, cancelable: true, view: window }));
  };
  var key = function (el, type, value) {
    return el.dispatchEvent(new KeyboardEvent(type, { key: value, bubbles: true, cancelable: true }));
  };

  var kit = {
    $: function (selector) { return document.querySelector(selector); },
    $$: function (selector) { return Array.from(document.querySelectorAll(selector)); },
    globals: window,

    click: async function (target) {
      var el = need(target);
      mouse(el, 'pointerdown');
      mouse(el, 'mousedown');
      el.focus();
      mouse(el, 'pointerup');
      mouse(el, 'mouseup');
      el.click();
      await settle();
    },

    type: async function (target, text) {
      var el = need(target);
      el.focus();
      for (var char of text) {
        key(el, 'keydown', char);
        el.value += char;
        el.dispatchEvent(new InputEvent('input', { bubbles: true, data: char, inputType: 'insertText' }));
        key(el, 'keyup', char);
      }
      await settle();
    },

    press: async function (target, value) {
      var el = need(target);
      var allowed = key(el, 'keydown', value);
      // Synthetic key events don't trigger browser defaults, so do the common ones by hand
      if (allowed && value === 'Enter') {
        if (el instanceof HTMLInputElement && el.form) el.form.requestSubmit();
        else if (el instanceof HTMLButtonElement) el.click();
      }
      key(el, 'keyup', value);
      await settle();
    },

    hover: async function (target) {
      var el = need(target);
      mouse(el, 'pointerover');
      mouse(el, 'mouseover');
      mouse(el, 'pointerenter', false);
      mouse(el, 'mouseenter', false);
      await settle();
    },

    leave: async function (target) {
      var el = need(target);
      mouse(el, 'pointerout');
      mouse(el, 'mouseout');
      mouse(el, 'pointerleave', false);
      mouse(el, 'mouseleave', false);
      await settle();
    },

    focused: function () {
      var active = document.activeElement;
      return active && active !== document.body ? active : lastFocused;
    },

    // Rendered and not hidden by itself or any parent
    visible: function (el) {
      for (var node = el; node && node.nodeType === 1; node = node.parentElement) {
        var style = getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      }
      return !!el;
    },

    wait: sleep,

    waitFor: async function (condition, timeoutMs) {
      var limit = timeoutMs || 1500;
      var until = Date.now() + limit;
      while (!condition()) {
        if (Date.now() > until) throw new Error('Gave up waiting after ' + limit + ' ms');
        await sleep(25);
      }
    },

    expect: function (condition, message) {
      if (!condition) throw new Error(message);
    }
  };

  addEventListener('message', async function (event) {
    var data = event.data;
    if (event.source !== parent || !data || data.channel !== channel || data.type !== 'run-check') return;

    try {
      var run = (0, eval)('(' + data.source + ')');
      await Promise.race([
        run(kit),
        sleep(5000).then(function () { throw new Error('This check took longer than 5 seconds'); })
      ]);
      send({ type: 'check-result', id: data.id, passed: true });
    } catch (error) {
      send({ type: 'check-result', id: data.id, passed: false, message: format(error && error.message ? error.message : error) });
    }
  });

  addEventListener('load', function () { send({ type: 'ready' }); });
})
`;

export const harnessSource = (channel: string) => `${HARNESS.trim()}(${JSON.stringify(channel)});`;
