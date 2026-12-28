(function () {
  // 1. ЗВУК ШАГОВ УЧИТЕЛЯ
  let aCtx = null, stepTick = 0;
  function stepAudio() {
    try {
      if (!aCtx) aCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = aCtx.createOscillator(), g = aCtx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(115, aCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(38, aCtx.currentTime + 0.14);
      g.gain.setValueAtTime(0.32, aCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, aCtx.currentTime + 0.14);
      o.connect(g); g.connect(aCtx.destination);
      o.start(); o.stop(aCtx.currentTime + 0.14);
    } catch (e) {}
  }

  // 2. ЧАТ С ДРУЗЬЯМИ
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:12px;bottom:12px;width:230px;z-index:16;font-size:12px;pointer-events:auto';
  box.innerHTML = `
    <div id="c-log" style="max-height:85px;overflow-y:auto;background:rgba(15,23,42,.78);border-radius:8px;padding:6px;margin-bottom:4px;border:1px solid #334155"></div>
    <div style="display:flex;gap:4px">
      <input id="c-in" maxlength="40" placeholder="Чат..." style="flex:1;padding:6px;border-radius:6px;border:0;background:#1e293b;color:#fff;font-size:12px">
      <button id="c-go" class="btn" style="padding:5px 9px;font-size:12px">➤</button>
    </div>`;
  document.getElementById('game-ui').appendChild(box);

  function addLine(who, txt) {
    const log = document.getElementById('c-log');
    const row = document.createElement('div');
    row.innerHTML = `<b style="color:#38bdf8">${who}:</b> ${txt}`;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  document.getElementById('c-go').onclick = () => {
    const inp = document.getElementById('c-in');
    const txt = inp.value.trim();
    if (!txt) return;
    const me = (document.getElementById('nick-in')?.value.trim()) || 'Я';
    addLine(me, txt);
    if (window.sendNet) window.sendNet({ t: 'chat', who: me, txt });
    inp.value = '';
  };

  const prevHandle = window.handleNetData;
  window.handleNetData = function (from, d) {
    if (prevHandle) prevHandle(from, d);
    if (d.t === 'chat') addLine(d.who || 'Друг', d.txt);
  };
  // 3. ДЕТАЛИЗАЦИЯ КЛАССА (СОТНИ МЕЛКИХ 3D-ОБЪЕКТОВ)
  const decor = new THREE.Group();
  const matCache = {};
  const getMat = (c) => matCache[c] || (matCache[c] = new THREE.MeshStandardMaterial({ color: c }));
  const addPart = (w, h, d, col, x, y, z, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), getMat(col));
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    decor.add(m);
    return m;
  };

  // Ножки парт, рюкзаки, книги, тетради, пеналы и ручки на каждом месте
  const bookCols = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6];
  [-3.5, 0, 3.5].forEach((cx, ci) => {
    [-4.2, -2.0, 0.2, 2.4].forEach((rz, ri) => {
      // 4 металлические ножки и перекладина для каждой парты
      [-0.95, 0.95].forEach(lx => {
        addPart(0.05, 0.72, 0.05, 0x1e293b, cx + lx, 0.36, rz - 0.65);
        addPart(0.05, 0.72, 0.05, 0x1e293b, cx + lx, 0.36, rz - 0.05);
        addPart(0.04, 0.04, 0.6, 0x1e293b, cx + lx, 0.15, rz - 0.35);
      });
      addPart(1.9, 0.28, 0.03, 0x451a03, cx, 0.56, rz - 0.72); // Передний экран парты

      [-0.55, 0.55].forEach((ox, si) => {
        const px = cx + ox, pz = rz - 0.35;
        // Учебник, тетрадь, пенал и ручка на парте
        addPart(0.22, 0.028, 0.3, bookCols[(ci + ri + si) % 5], px - 0.24, 0.805, pz - 0.08, 0.12);
        addPart(0.18, 0.012, 0.24, 0x38bdf8, px - 0.22, 0.825, pz - 0.06, -0.08);
        addPart(0.19, 0.035, 0.06, 0x0f172a, px + 0.22, 0.808, pz - 0.22, 0.05);
        addPart(0.012, 0.012, 0.15, 0xfbbf24, px + 0.2, 0.798, pz + 0.05, 0.4);
        // Рюкзак сбоку от парты на полу
        const bx = px + (si === 0 ? -0.45 : 0.45);
        addPart(0.24, 0.36, 0.16, bookCols[(ri + si) % 5], bx, 0.18, rz + 0.05, 0.2);
        addPart(0.2, 0.14, 0.04, 0x0f172a, bx, 0.14, rz + 0.14, 0.2);
      });
    });
  });

  // Плинтусы по периметру стен и радиаторы отопления под окнами
  addPart(11.8, 0.12, 0.08, 0x0f172a, 0, 0.06, -7.86);
  addPart(11.8, 0.12, 0.08, 0x0f172a, 0, 0.06, 5.86);
  addPart(0.08, 0.12, 13.8, 0x0f172a, -5.86, 0.06, -1);
  addPart(0.08, 0.12, 13.8, 0x0f172a, 5.86, 0.06, -1);

  [-4.5, -1.0, 2.5].forEach(wz => {
    addPart(0.14, 0.08, 2.2, 0x1e293b, -5.85, 1.42, wz); // Подоконник
    for (let k = -0.8; k <= 0.8; k += 0.2) {
      addPart(0.1, 0.55, 0.08, 0x94a3b8, -5.82, 0.55, wz + k); // Секции батареи
    }
  });

  // Стол учителя, полка доски с мелками, часы, плакаты и книжные шкафы
  addPart(2.0, 0.08, 0.95, 0x451a03, -3.4, 0.76, -6.4);
  addPart(0.06, 0.72, 0.85, 0x1e293b, -4.3, 0.36, -6.4);
  addPart(0.06, 0.72, 0.85, 0x1e293b, -2.5, 0.36, -6.4);
  addPart(0.32, 0.06, 0.24, 0xdc2626, -3.7, 0.83, -6.3, 0.15); // Журнал учителя
  addPart(0.1, 0.14, 0.1, 0xf8fafc, -3.1, 0.87, -6.5); // Кружка

  addPart(5.3, 0.06, 0.16, 0x64748b, 0, 1.28, -7.8); // Полка под доской
  [-0.6, -0.45, 0.3].forEach(mx => addPart(0.08, 0.02, 0.02, 0xffffff, mx, 1.32, -7.78, 0.3)); // Мелки
  addPart(0.16, 0.05, 0.09, 0x1e293b, 0.8, 1.33, -7.78); // Губка

  // Настенные часы и плакаты
  addPart(0.55, 0.55, 0.06, 0xf8fafc, 0, 3.65, -7.86);
  addPart(0.03, 0.18, 0.03, 0x0f172a, 0, 3.72, -7.82);
  addPart(0.15, 0.03, 0.03, 0xdc2626, 0.06, 3.65, -7.82);
  [-3.8, 3.8].forEach((px, i) => {
    addPart(1.3, 1.7, 0.03, 0xf1f5f9, px, 2.5, -7.86);
    addPart(1.1, 0.25, 0.04, i ? 0x2563eb : 0x059669, px, 3.05, -7.85);
  });

  // Книжные шкафы вдоль правой стены
  [-4.8, -2.6, -0.4].forEach((sz, si) => {
    addPart(0.65, 2.3, 1.6, 0x451a03, 5.55, 1.15, sz);
    for (let sy = 0.45; sy <= 1.95; sy += 0.5) {
      addPart(0.68, 0.04, 1.56, 0x78350f, 5.52, sy, sz);
      for (let bz = -0.6; bz <= 0.6; bz += 0.14) {
        addPart(0.24, 0.34, 0.08, bookCols[(si + Math.abs(Math.round(bz * 10))) % 5], 5.38, sy + 0.19, sz + bz);
      }
    }
  });

  world.add(decor);

  // 4. АНИМАЦИЯ ШАГОВ УЧИТЕЛЯ ПРИ ХОДЬБЕ
  let lastProfPos = prof.position.clone();
  setInterval(() => {
    if (!window.run) return;
    const moved = prof.position.distanceTo(lastProfPos);
    lastProfPos.copy(prof.position);
    if (moved > 0.015) {
      stepTick += 0.35;
      const swing = Math.sin(stepTick) * 0.45;
      if (prof.children[7]) prof.children[7].rotation.x = swing;
      if (prof.children[10]) prof.children[10].rotation.x = -swing;
      if (Math.abs(Math.sin(stepTick)) > 0.92) stepAudio();
    }
  }, 60);
})();
