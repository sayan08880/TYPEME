/**
 * Anti-cheat: blocks right-click, and drag-and-drop or paste into the typing box.
 * A cheat attempt locks this browser for 1 minute (a refresh does not clear it).
 */
(() => {
    const KEY = 'typeme_blocked_until';
    const BLOCK_MS = 60 * 1000;
    let until = 0;
    let timer = null;
    let overlay = null;

    const isTypingBox = (el) => el && el.id === 'typingInput';
    const readUntil = () => {
        try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; }
    };

    function setPageLocked(locked) {
        for (const el of document.body.children) {
            if (el !== overlay) el.inert = locked;
        }
    }

    function showBlock() {
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.setAttribute('role', 'alertdialog');
            overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.92);color:#fff;text-align:center;padding:24px;font-family:sans-serif';
            overlay.innerHTML = '<div><h1 style="color:#ff4d4d;margin-bottom:16px">YOU ARE THE LAZY PERSON</h1>' +
                '<p>Cheating detected. Type it yourself!</p>' +
                '<p style="font-size:3rem;margin-top:16px" data-count></p></div>';
            document.body.appendChild(overlay);
        }
        setPageLocked(true);
        clearInterval(timer);
        const tick = () => {
            const left = Math.ceil((until - Date.now()) / 1000);
            if (left > 0) {
                overlay.querySelector('[data-count]').textContent = left + 's';
                return;
            }
            clearInterval(timer);
            setPageLocked(false);
            overlay.remove();
            overlay = null;
        };
        timer = setInterval(tick, 250);
        tick();
    }

    function punish() {
        until = Date.now() + BLOCK_MS;
        try { localStorage.setItem(KEY, String(until)); } catch { /* storage unavailable */ }
        document.dispatchEvent(new CustomEvent('cheat-detected'));
        showBlock();
    }

    document.addEventListener('contextmenu', (e) => e.preventDefault(), true);

    ['drop', 'paste'].forEach((type) => {
        document.addEventListener(type, (e) => {
            if (!isTypingBox(e.target)) return;
            e.preventDefault();
            punish();
        }, true);
    });

    // Backup for keyboards and browsers that insert without firing drop/paste
    document.addEventListener('beforeinput', (e) => {
        if (!isTypingBox(e.target)) return;
        if (e.inputType === 'insertFromDrop' || e.inputType === 'insertFromPaste') {
            e.preventDefault();
            punish();
        }
    }, true);

    // Stop app keyboard shortcuts while blocked
    window.addEventListener('keydown', (e) => {
        if (Date.now() < until) e.stopImmediatePropagation();
    }, true);

    document.addEventListener('DOMContentLoaded', () => {
        until = readUntil();
        if (until > Date.now()) showBlock();
    });
})();
