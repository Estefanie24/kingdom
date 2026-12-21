/* The Sharded Kingdom – ui.js
 * Screens, modals, toasts and small DOM helpers shared by every module.
 */
(function () {
  "use strict";
  window.NEXUS = window.NEXUS || {};

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var current = null;
  var modalStack = [];

  /** Create an element: el("div", {class: "x"}, [children or text]) */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "html") node.innerHTML = v;          // only used with our own trusted strings
      else if (k === "text") node.textContent = v;
      else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    });
    [].concat(children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function img(id, alt, cls) {
    return el("img", { src: NEXUS.assets.path(id), alt: alt || "", class: cls, loading: "lazy" });
  }

  function showScreen(id) {
    if (current === id) return;
    document.querySelectorAll(".screen.active").forEach(function (s) { s.classList.remove("active"); });
    var screen = document.getElementById("screen-" + id);
    screen.classList.add("active");
    current = id;
    closeAllModals();
  }

  /**
   * openModal({ title, icon, body: Node, actions: [{label, primary, danger, onClick}], wide })
   * onClick may return false to keep the modal open.
   */
  function openModal(opts) {
    var previousFocus = document.activeElement;
    var close = function () {
      overlay.remove();
      modalStack = modalStack.filter(function (m) { return m.overlay !== overlay; });
      if (opts.onClose) opts.onClose();
      if (previousFocus && previousFocus.focus) previousFocus.focus();
    };
    var actions = (opts.actions || []).map(function (a) {
      return el("button", {
        class: "btn btn-small" + (a.primary ? " btn-primary" : a.danger ? " btn-danger" : " btn-ghost"),
        onclick: function () { if (!a.onClick || a.onClick() !== false) close(); }
      }, [el("span", { text: a.label })]);
    });
    var dialog = el("div", { class: "modal panel" + (opts.wide ? " modal-wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": opts.title }, [
      el("div", { class: "modal-head" }, [
        opts.icon ? img(opts.icon) : null,
        el("h2", { text: opts.title }),
        el("button", { class: "modal-close", "aria-label": "Close", onclick: close, text: "×" })
      ]),
      el("div", { class: "modal-body" }, [opts.body]),
      actions.length ? el("div", { class: "modal-actions" }, actions) : null
    ]);
    var overlay = el("div", { class: "modal-overlay", onclick: function (e) { if (e.target === overlay) close(); } }, [dialog]);
    $("#modal-root").appendChild(overlay);
    modalStack.push({ overlay: overlay, close: close });
    var focusTarget = dialog.querySelector(".modal-actions .btn-primary") || dialog.querySelector(".modal-close");
    focusTarget.focus({ preventScroll: true });
    return close;
  }

  function closeTopModal() {
    var top = modalStack[modalStack.length - 1];
    if (top) { top.close(); return true; }
    return false;
  }

  function closeAllModals() { while (modalStack.length) modalStack[modalStack.length - 1].close(); }

  function confirmDialog(title, message, confirmLabel, onConfirm, danger) {
    openModal({
      title: title, icon: "icons/help",
      body: el("p", { text: message }),
      actions: [
        { label: "Cancel" },
        { label: confirmLabel, primary: !danger, danger: !!danger, onClick: onConfirm }
      ]
    });
  }

  function toast(title, text, icon, kind) {
    var t = el("div", { class: "toast" + (kind ? " " + kind : "") }, [
      icon ? img(icon) : null,
      el("div", {}, [el("b", { text: title }), text ? el("span", { text: text }) : null])
    ]);
    var root = $("#toast-root");
    root.appendChild(t);
    var maxToasts = window.innerWidth < 680 ? 1 : 3;
    while (root.children.length > maxToasts) root.firstChild.remove();
    var dismiss = function () {
      if (t.classList.contains("out")) return;
      t.classList.add("out");
      setTimeout(function () { t.remove(); }, 350);
    };
    t.addEventListener("click", dismiss);
    setTimeout(dismiss, 4200);
  }

  function sparkles(container, count) {
    for (var i = 0; i < count; i++) {
      var s = el("i");
      s.style.left = (Math.random() * 100) + "%";
      s.style.animationDuration = (9 + Math.random() * 10) + "s";
      s.style.animationDelay = (-Math.random() * 18) + "s";
      var size = 2 + Math.random() * 3;
      s.style.width = s.style.height = size + "px";
      container.appendChild(s);
    }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeTopModal();
  });

  NEXUS.ui = {
    $: $, el: el, img: img,
    showScreen: showScreen,
    currentScreen: function () { return current; },
    openModal: openModal,
    closeAllModals: closeAllModals,
    confirm: confirmDialog,
    toast: toast,
    sparkles: sparkles
  };
})();
