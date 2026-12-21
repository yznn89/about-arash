// Cincin kecil di titik yang diketuk (tidak muncul saat scroll/geser)
(() => {
  let start = null;
  addEventListener("pointerdown", e => { start = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener("pointercancel", () => { start = null; }, true);
  addEventListener("pointerup", e => {
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return;
    const fx = document.createElement("span");
    fx.className = "tap-fx";
    fx.style.left = e.clientX + "px";
    fx.style.top = e.clientY + "px";
    document.body.appendChild(fx);
    setTimeout(() => fx.remove(), 600);
  }, true);
})();

// Tombol masuk langsung bereaksi, walau musik masih dimuat
addEventListener("click", e => {
  const intro = e.target.closest(".intro");
  const btn = intro && intro.querySelector(".enter.show");
  if (btn) btn.classList.add("pressed");
}, true);
