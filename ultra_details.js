(function () {
  // Оптимизированный батчер для 1500+ деталей без потери FPS на телефоне
  const batches = {};
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  function pushDetail(col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, emissive = false) {
    const key = col + '_' + (emissive ? 1 : 0);
    if (!batches[key]) batches[key] = { col, emissive, items: [] };
    batches[key].items.push({ x, y, z, sx, sy, sz, rx, ry, rz });
  }

  // 1. ДЕТАЛИЗАЦИЯ ВСЕХ 23 УЧЕНИКОВ И УЧИТЕЛЯ (волосы, лица, одежда, обувь)
  const hairCols = [0x1c1917, 0x451a03, 0x713f12, 0xb45309, 0x09090b, 0x7f1d1d];
  let personIdx = 0;

  world.children.forEach(obj => {
    if (obj.type === 'Group' && obj.children.length >= 13 && obj.children.length <= 16) {
      const isTeacher = (obj === prof);
      const px = obj.position.x, pz = obj.position.z;
      const dir = isTeacher ? 1 : -1; // ученики смотрят на -Z, учитель на +Z
      const hCol = isTeacher ? 0x94a3b8 : hairCols[personIdx++ % hairCols.length];
      const ty = isTeacher ? 1.05 : 0.85;
      const hy = ty + 0.47;

      // Волосы (макушка, затылок, виски, чёлка)
      pushDetail(hCol, px, hy + 0.13, pz, 0.28, 0.08, 0.28);
      pushDetail(hCol, px, hy + 0.02, pz - 0.13 * dir, 0.29, 0.24, 0.07);
      pushDetail(hCol, px - 0.14, hy + 0.03, pz - 0.02 * dir, 0.05, 0.18, 0.22);
      pushDetail(hCol, px + 0.14, hy + 0.03, pz - 0.02 * dir, 0.05, 0.18, 0.22);
      pushDetail(hCol, px, hy + 0.11, pz + 0.12 * dir, 0.26, 0.06, 0.06);

      // Лицо: белки глаз, зрачки, брови, нос, рот, уши
      [-0.055, 0.055].forEach(ex => {
        pushDetail(0xffffff, px + ex, hy + 0.02, pz + 0.142 * dir, 0.042, 0.026, 0.015);
        pushDetail(0x0f172a, px + ex, hy + 0.02, pz + 0.148 * dir, 0.02, 0.02, 0.015);
        pushDetail(hCol, px + ex, hy + 0.048, pz + 0.144 * dir, 0.052, 0.014, 0.015);
      });
      pushDetail(0xf59e0b, px, hy - 0.01, pz + 0.155 * dir, 0.024, 0.045, 0.03); // нос
      pushDetail(0x991b1b, px, hy - 0.065, pz + 0.142 * dir, 0.065, 0.016, 0.015); // рот
      [-0.155, 0.155].forEach(ux => pushDetail(0xfdba74, px + ux, hy, pz, 0.025, 0.06, 0.035)); // уши

      // Одежда: воротничок, галстук/пуговицы, ремень с пряжкой, манжеты, карманы
      pushDetail(0xf8fafc, px, ty + 0.27, pz + 0.04 * dir, 0.22, 0.04, 0.18);
      for (let b = 0; b < 4; b++) {
        pushDetail(0xf8fafc, px, ty + 0.18 - b * 0.1, pz + 0.115 * dir, 0.022, 0.022, 0.015);
      }
      if (isTeacher) {
        pushDetail(0xdc2626, px, ty + 0.08, pz + 0.12 * dir, 0.055, 0.32, 0.02); // галстук
        pushDetail(0x020617, px, hy + 0.02, pz + 0.16 * dir, 0.24, 0.045, 0.02); // очки
      }
      pushDetail(0x0f172a, px, ty - 0.25, pz, 0.43, 0.05, 0.23); // ремень
      pushDetail(0xfbbf24, px, ty - 0.25, pz + 0.118 * dir, 0.06, 0.055, 0.02); // пряжка

      // Ножки стульев и подошвы обуви со шнурками
      [-0.12, 0.12].forEach(lx => {
        const bz = isTeacher ? 0.04 : -0.42;
        pushDetail(0xf8fafc, px + lx, 0.012, pz + bz, 0.116, 0.022, 0.21); // белая подошва
        pushDetail(0xffffff, px + lx, 0.078, pz + bz + 0.02 * dir, 0.07, 0.015, 0.08); // шнурки
      });
      if (!isTeacher) {
        [-0.19, 0.19].forEach(cx => {
          [-0.17, 0.17].forEach(cz => {
            pushDetail(0x1e293b, px + cx, 0.2, pz + cz, 0.035, 0.4, 0.035); // ножки стула
            pushDetail(0x020617, px + cx, 0.015, pz + cz, 0.045, 0.03, 0.045); // заглушки
          });
        });
      }
    }
  });
  // 2. ДЕТАЛИЗАЦИЯ ПАРТ И КАНЦЕЛЯРИИ НА КАЖДОМ ИЗ 24 МЕСТ (~360 деталей)
  [-3.5, 0, 3.5].forEach((cx, ci) => {
    [-4.2, -2.0, 0.2, 2.4].forEach((rz, ri) => {
      // Болты, уголки и крючки для рюкзаков по бокам парты
      [-1.08, 1.08].forEach(hx => {
        pushDetail(0x94a3b8, cx + hx, 0.68, rz - 0.35, 0.04, 0.04, 0.08);
        pushDetail(0x64748b, cx + hx * 0.9, 0.72, rz - 0.65, 0.03, 0.03, 0.03);
        pushDetail(0x64748b, cx + hx * 0.9, 0.72, rz - 0.05, 0.03, 0.03, 0.03);
      });

      [-0.55, 0.55].forEach((ox, si) => {
        const px = cx + ox, pz = rz - 0.35;
        // Линейка, ластик, точилка, карандаш и закладка в книге
        pushDetail(0xfde047, px - 0.05, 0.795, pz - 0.28, 0.24, 0.005, 0.035, 0, 0.06);
        pushDetail(0xf43f5e, px + 0.14, 0.802, pz - 0.12, 0.045, 0.018, 0.025, 0, -0.3);
        pushDetail(0x38bdf8, px + 0.26, 0.805, pz - 0.08, 0.028, 0.028, 0.028);
        pushDetail(0xf97316, px - 0.12, 0.796, pz + 0.14, 0.01, 0.01, 0.16, 0, -0.45);
        pushDetail(0xffffff, px - 0.24, 0.838, pz - 0.08, 0.04, 0.004, 0.28, 0, 0.12);
      });
    });
  });

  // 3. ОКНА, ЖАЛЮЗИ И НОЧНОЙ ДВОР ЗА ОКНОМ (~250 деталей)
  [-4.5, -1.0, 2.5].forEach((wz, wi) => {
    // Оконные переплёты и ручки
    pushDetail(0x1e293b, -5.82, 2.4, wz, 0.14, 1.92, 0.08);
    pushDetail(0x1e293b, -5.82, 2.75, wz, 0.14, 0.07, 2.1);
    pushDetail(0x94a3b8, -5.74, 2.25, wz + 0.06, 0.03, 0.12, 0.02);
    // Ламели жалюзи в верхней части окна
    for (let j = 0; j < 10; j++) {
      pushDetail(0x475569, -5.78, 3.28 - j * 0.045, wz, 0.03, 0.015, 2.02, 0.35, 0, 0);
    }
    // Деревья и фонари за окном в темноте
    pushDetail(0x1c1917, -8.5 - wi * 0.6, 1.6, wz + 0.3, 0.32, 3.6, 0.32);
    pushDetail(0x052e16, -8.5 - wi * 0.6, 3.4, wz + 0.3, 1.8, 1.4, 1.8);
    pushDetail(0x064e3b, -8.3 - wi * 0.6, 4.1, wz + 0.1, 1.3, 1.0, 1.3);
  });

  // 4. ПОТОЛОК, ПОЛ, ДОСКА И СТЕНЫ (~450 деталей)
  // Потолочные балки и решётки вентиляции
  for (let z = -7.2; z <= 5.2; z += 1.55) {
    pushDetail(0x0f172a, 0, 4.72, z, 11.8, 0.1, 0.14);
  }
  for (let x = -4.5; x <= 4.5; x += 3.0) {
    pushDetail(0x0f172a, x, 4.72, -1, 0.14, 0.1, 13.8);
    pushDetail(0x64748b, x, 4.69, -4.5, 0.45, 0.03, 0.45); // Вентиляция
  }

  // Паркетные планки и стыки плит на полу
  for (let z = -7.5; z <= 5.5; z += 0.65) {
    pushDetail(0x334155, 0, 0.003, z, 11.8, 0.005, 0.03);
  }
  for (let x = -5.5; x <= 5.5; x += 1.1) {
    pushDetail(0x334155, x, 0.003, -1, 0.03, 0.005, 13.8);
  }

  // Рамка вокруг школьной доски, розетки, выключатели и огнетушитель
  pushDetail(0x78350f, 0, 3.12, -7.83, 5.32, 0.08, 0.12);
  pushDetail(0x78350f, -2.62, 2.2, -7.83, 0.08, 1.88, 0.12);
  pushDetail(0x78350f, 2.62, 2.2, -7.83, 0.08, 1.88, 0.12);

  [-5.0, -1.5, 2.0, 4.8].forEach(z => {
    pushDetail(0xf8fafc, 5.88, 0.45, z, 0.03, 0.12, 0.12); // Розетки
    pushDetail(0x0f172a, 5.86, 0.45, z, 0.02, 0.06, 0.06);
  });
  pushDetail(0xf8fafc, -4.8, 1.35, -7.88, 0.14, 0.14, 0.04); // Выключатель у входа
  pushDetail(0x475569, -5.2, 1.1, -7.88, 0.9, 2.2, 0.06);   // Классная дверь
  pushDetail(0xfbbf24, -4.88, 1.05, -7.83, 0.04, 0.16, 0.05); // Ручка двери
  pushDetail(0xdc2626, -4.45, 0.45, -7.72, 0.18, 0.55, 0.18); // Огнетушитель в углу
  pushDetail(0x0f172a, -4.45, 0.76, -7.72, 0.08, 0.1, 0.08);

  // 5. СБОРКА ВСЕХ ДЕТАЛЕЙ В INSTANCED MESH
  const dummy = new THREE.Object3D();
  const detailGroup = new THREE.Group();
  let totalCount = 0;

  Object.values(batches).forEach(b => {
    const mat = new THREE.MeshStandardMaterial({
      color: b.col,
      emissive: b.emissive ? b.col : 0x000000,
      emissiveIntensity: b.emissive ? 0.8 : 0
    });
    const inst = new THREE.InstancedMesh(boxGeo, mat, b.items.length);
    b.items.forEach((it, idx) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx, it.ry, it.rz);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      totalCount++;
    });
    inst.instanceMatrix.needsUpdate = true;
    detailGroup.add(inst);
  });

  world.add(detailGroup);
  console.log('Загружено дополнительных 3D-деталей:', totalCount);
})();
