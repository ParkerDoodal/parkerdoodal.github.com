(() => {
  "use strict";

  const version = 1;
  let panel;

  function install(options) {
    const key = "parkerGameSave:" + options.id;
    const mount = document.querySelector(options.mount || "body");
    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "game-save-trigger" + (options.mount ? " inline" : "");
    openButton.textContent = "Save & Restart";
    openButton.title = "Save and restart (F2)";
    openButton.setAttribute("aria-haspopup", "dialog");
    mount.append(openButton);

    panel = document.createElement("dialog");
    panel.className = "game-save-dialog";
    panel.setAttribute("aria-label", "Save and restart");
    panel.innerHTML = `<div class="game-save-title">Save and restart</div>
      <p class="game-save-note"></p>
      <div class="game-save-actions">
        <button type="button" data-action="save">Save</button>
        <button type="button" data-action="load">Continue from save</button>
        <button type="button" data-action="restart">Restart</button>
      </div>
      <p class="game-save-status" role="status"></p>
      <button type="button" data-action="close">Close</button>`;
    document.body.append(panel);
    panel.querySelector(".game-save-note").textContent = options.note || "One save in this browser. Restart keeps your last save.";
    const status = panel.querySelector(".game-save-status");
    const buttons = Object.fromEntries([...panel.querySelectorAll("button")].map(button => [button.dataset.action, button]));
    const read = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        return saved?.version === version && saved.data && typeof saved.data === "object" ? saved : null;
      } catch { return null; }
    };
    let busy = false;
    function refresh(message) {
      const saved = read();
      buttons.save.disabled = busy || !options.canSave();
      buttons.load.disabled = busy || !saved || (options.canLoad && !options.canLoad());
      buttons.restart.disabled = buttons.close.disabled = busy;
      status.textContent = message || (saved ? "Saved " + new Date(saved.date).toLocaleString() : "No save yet.");
    }
    function open() {
      if (panel.open) return;
      options.suspend?.();
      if (document.pointerLockElement) document.exitPointerLock();
      refresh();
      panel.showModal();
    }
    openButton.addEventListener("click", open);
    window.addEventListener("storage", event => {
      if (panel.open && event.key === key) refresh();
    });
    document.addEventListener("keydown", event => {
      if (event.code === "F2" && !event.repeat) {
        event.preventDefault();
        event.stopImmediatePropagation();
        open();
      }
    }, true);
    // Leave the game's own keyboard and pointer handlers out of the dialog.
    for (const event of ["pointerdown", "click", "touchstart", "keydown", "keyup"]) {
      panel.addEventListener(event, e => e.stopPropagation());
    }
    openButton.addEventListener("pointerdown", event => event.stopPropagation());
    panel.addEventListener("cancel", event => { if (busy) event.preventDefault(); });
    buttons.close.addEventListener("click", () => panel.close());

    async function run(action) {
      if (busy) return;
      busy = true;
      refresh();
      let message;
      try {
        if (action === "save") {
          const data = options.capture();
          localStorage.setItem(key, JSON.stringify({ version, date: Date.now(), data }));
          message = "Saved!";
        } else if (action === "load") {
          const saved = read();
          if (!saved) throw new Error("No saved game");
          await options.restore(saved.data);
          panel.close();
        } else {
          await options.restart();
          panel.close();
        }
      } catch (error) {
        console.warn("Game save action failed:", error);
        message = action === "save" ? "Couldn’t save. Check available browser storage."
          : action === "load" ? "Couldn’t load this save." : "Couldn’t restart the game.";
      } finally {
        busy = false;
        refresh(message);
      }
    }
    for (const action of ["save", "load", "restart"]) buttons[action].addEventListener("click", () => run(action));
  }

  const style = document.createElement("style");
  style.textContent = `
    .game-save-trigger.game-save-trigger {
      position:fixed; top:var(--save-top, max(12px, env(safe-area-inset-top))); left:var(--save-left, 50%);
      right:var(--save-right, auto); transform:var(--save-transform, translateX(-50%)); z-index:1000;
      background:#12253a; color:#f1f6ff; border:1px solid #6384a6; border-radius:7px;
      padding:8px 13px; min-height:36px; font:600 13px system-ui,sans-serif; cursor:pointer;
      pointer-events:auto; letter-spacing:normal; text-transform:none; margin:0; width:auto; white-space:nowrap;
    }
    .game-save-trigger.inline.inline { position:static; transform:none; margin:5px; }
    .game-save-dialog.game-save-dialog {
      color:#f0f5ff; background:#122338; border:1px solid #6486ab; border-radius:12px;
      box-shadow:0 14px 64px #0009; width:min(360px, calc(100vw - 36px)); max-width:none;
      margin:auto; box-sizing:border-box; padding:20px; font:15px/1.45 system-ui,sans-serif; text-align:left;
    }
    .game-save-dialog::backdrop { background:#030a15ba; }
    .game-save-title { font-weight:700; font-size:22px; }
    .game-save-dialog p { margin:9px 0; color:#c9d8ec; }
    .game-save-actions { display:grid; gap:7px; margin-top:14px; }
    .game-save-dialog button {
      margin:0; padding:9px 12px; border:1px solid #6384a6; border-radius:6px; background:#243f5b; color:#fff;
      font:600 14px system-ui,sans-serif; text-transform:none; letter-spacing:normal; cursor:pointer;
    }
    .game-save-dialog button:disabled { opacity:.45; cursor:default; }
    .game-save-dialog button:focus-visible, .game-save-trigger:focus-visible { outline:2px solid #9edbff; outline-offset:2px; }
    .game-save-status { min-height:1.45em; }
  `;
  document.head.append(style);
  window.GameSaves = {
    install,
    get open() { return Boolean(panel?.open); },
  };
})();
