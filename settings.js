(function () {
  const def = { gfx: 'high', vol: 100, sens: 1.0, layout: 'std' };
  let cfg = Object.assign({}, def, JSON.parse(localStorage.getItem('exam3d_cfg') || '{}'));
  window.gameCfg = cfg;

  function saveCfg() {
    localStorage.setItem('exam3d_cfg', JSON.stringify(cfg));
    applyCfg();
  }
  // Кнопка настроек сбоку справа по центру экрана
  const setBtn = document.createElement('button');
  setBtn.className = 'btn btn-d';
  setBtn.innerText = '⚙️';
  setBtn.style.cssText = 'position:fixed;right:14px;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;font-size:22px;padding:0;border:2px solid #38bdf8;z-index:25;box-shadow:0 4px 12px rgba(0,0,0,.6)';
  setBtn.onclick = () => { modal.style.display = 'flex'; };
  document.body.appendChild(setBtn);

  // Модальное окно настроек поверх всех меню
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(10,14,23,.96);display:none;align-items:center;justify-content:center;z-index:99;padding:14px';
 modal.innerHTML = `
    <div style="background:#1e293b;border:2px solid #38bdf8;border-radius:14px;padding:16px;max-width:460px;width:100%;max-height:92vh;overflow-y:auto;text-align:left;font-size:13px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="color:#38bdf8;font-size:18px">⚙️ НАСТРОЙКИ</h3>
        <button id="s-close" class="btn" style="background:#dc2626;padding:4px 10px">✕</button>
      </div>

      <div style="margin-bottom:10px">
        <b>🎨 Графика:</b>
        <div style="display:flex;gap:6px;margin-top:4px">
          <button class="btn btn-d s-gfx" data-v="low">Низкая (FPS)</button>
          <button class="btn btn-d s-gfx" data-v="med">Средняя</button>
          <button class="btn btn-d s-gfx" data-v="high">Высокая (1000+)</button>
        </div>
      </div>

      <div style="margin-bottom:10px">
        <b>🔊 Громкость звука: <span id="v-vol">${cfg.vol}%</span></b>
        <input id="r-vol" type="range" min="0" max="100" value="${cfg.vol}" style="width:100%;margin-top:4px">
      </div>

      <div style="margin-bottom:10px">
        <b>🎯 Чувствительность обзора: <span id="v-sens">${cfg.sens}x</span></b>
        <input id="r-sens" type="range" min="0.3" max="2.5" step="0.1" value="${cfg.sens}" style="width:100%;margin-top:4px">
      </div>

      <div style="margin-bottom:12px">
        <b>🕹️ Раскладка кнопок:</b>
        <div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap">
          <button class="btn btn-d s-lay" data-v="std">Стандарт</button>
          <button class="btn btn-d s-lay" data-v="left">Левша (зеркало)</button>
          <button class="btn btn-d s-lay" data-v="big">Крупные кнопки</button>
        </div>
      </div>

      <details style="background:#0f172a;padding:8px 10px;border-radius:8px;border:1px solid #334155">
        <summary style="color:#fbbf24;font-weight:700;cursor:pointer">❓ Помощь по игре (нажми чтобы открыть)</summary>
        <ul style="margin:8px 0 0 16px;line-height:1.45;color:#cbd5e1">
          <li><b>Обзор:</b> води пальцем по экрану. Опусти камеру вниз, чтобы спрятать телефон под парту.</li>
          <li><b>Телефон:</b> кнопка «📱 Телефон» показывает 2 ответа. «🌑 Погасить» снижает риск, когда учитель рядом.</li>
          <li><b>Отвлечь и Сосед:</b> «✏ Отвлечь» заставляет учителя отвернуться на 5с; «🤝 Сосед» прикрывает тебя (в мультиплеере даёт ответ другу).</li>
          <li><b>Друзья:</b> включи VPN, нажми «Создать комнату» и передай 4 цифры другу.</li>
        </ul>
      </details>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('s-close').onclick = () => { modal.style.display = 'none'; };

  modal.querySelectorAll('.s-gfx').forEach(b => b.onclick = () => { cfg.gfx = b.dataset.v; saveCfg(); });
  modal.querySelectorAll('.s-lay').forEach(b => b.onclick = () => { cfg.layout = b.dataset.v; saveCfg(); });

  document.getElementById('r-vol').oninput = e => {
    cfg.vol = Number(e.target.value);
    document.getElementById('v-vol').innerText = cfg.vol + '%';
    saveCfg();
  };

  document.getElementById('r-sens').oninput = e => {
    cfg.sens = Number(e.target.value);
    document.getElementById('v-sens').innerText = cfg.sens + 'x';
    saveCfg();
  };

  // Применение настроек к сцене, звуку, свайпу и раскладке кнопок
  function applyCfg() {
    modal.querySelectorAll('.s-gfx').forEach(b => b.classList.toggle('sel', b.dataset.v === cfg.gfx));
    modal.querySelectorAll('.s-lay').forEach(b => b.classList.toggle('sel', b.dataset.v === cfg.layout));

    // 1. Графика
    if (window.gfx) {
      gfx.setPixelRatio(cfg.gfx === 'low' ? 0.85 : (cfg.gfx === 'med' ? 1.25 : Math.min(devicePixelRatio, 2)));
    }
    if (window.world) {
      world.children.forEach(c => {
        if (c.type === 'Group' && c.children.some(m => m.isInstancedMesh)) {
          c.visible = (cfg.gfx !== 'low');
        }
      });
    }

    // 2. Раскладка кнопок
    const sheet = document.querySelector('.sheet');
    const acts = document.querySelector('.acts');
    if (sheet && acts) {
      sheet.style.left = ''; sheet.style.right = '';
      acts.style.left = ''; acts.style.right = '';
      sheet.style.transform = ''; acts.style.transform = '';
      if (cfg.layout === 'left') {
        sheet.style.right = '12px'; sheet.style.left = 'auto';
        acts.style.left = '12px'; acts.style.right = 'auto';
      } else {
        sheet.style.left = '12px';
        acts.style.right = '12px';
        if (cfg.layout === 'big') {
          sheet.style.transform = 'scale(1.18)'; sheet.style.transformOrigin = 'bottom left';
          acts.style.transform = 'scale(1.18)'; acts.style.transformOrigin = 'bottom right';
        }
      }
    }
  }

  // 3. Перехват чувствительности свайпа
  let lastX = 0, lastY = 0;
  const padEl = document.getElementById('swipe-pad');
  if (padEl) {
    padEl.addEventListener('pointerdown', e => { lastX = e.clientX; lastY = e.clientY; }, true);
    window.addEventListener('pointermove', e => {
      if (!window.run || e.buttons === 0) return;
      const mul = (cfg.sens - 1.0) * 0.004;
      window.ry = Math.max(-1.2, Math.min(1.2, window.ry - (e.clientX - lastX) * mul));
      window.rx = Math.max(-0.95, Math.min(0.45, window.rx - (e.clientY - lastY) * mul));
      lastX = e.clientX; lastY = e.clientY;
    }, true);
  }

  // 4. Громкость звуков (скример и шаги)
  const origAudio = window.AudioContext || window.webkitAudioContext;
  if (origAudio) {
    const origGain = origAudio.prototype.createGain;
    origAudio.prototype.createGain = function () {
      const g = origGain.apply(this, arguments);
      const origSet = g.gain.setValueAtTime.bind(g.gain);
      g.gain.setValueAtTime = (val, time) => origSet(val * (cfg.vol / 100), time);
      return g;
    };
  }

  applyCfg();
})();
