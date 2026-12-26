(function () {
  const menu = document.getElementById('menu-box');
  const title = menu.querySelector('h2');
  const inp = document.createElement('input');
  inp.id = 'nick-in';
  inp.maxLength = 12;
  inp.placeholder = 'ВАШ НИКНЕЙМ';
  inp.value = localStorage.getItem('exam3d_nick') || '';
  inp.style.cssText = 'padding:8px 12px;border-radius:8px;border:1px solid #38bdf8;background:#0f172a;color:#fff;width:210px;text-align:center;font-weight:700;font-size:14px';
  inp.oninput = () => localStorage.setItem('exam3d_nick', inp.value);
  title.after(inp);

  const getNick = () => (inp.value.trim() || 'Ученик');

  function makeTag(name) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(15,23,42,0.85)';
    g.fillRect(12, 8, 232, 48);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 4;
    g.strokeRect(12, 8, 232, 48);
    g.fillStyle = '#f8fafc';
    g.font = 'bold 26px sans-serif';
    g.textAlign = 'center';
    g.fillText(name, 128, 41);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
    spr.scale.set(0.75, 0.19, 1);
    spr.position.set(0, 1.58, 0);
    return spr;
  }

  function setFriendNick(id, nick) {
    const av = friendMeshes[id];
    if (!av || !nick || av._nick === nick) return;
    if (av._tag) av.remove(av._tag);
    av._tag = makeTag(nick);
    av._nick = nick;
    av.add(av._tag);
  }

  const origSend = window.sendNet;
  window.sendNet = function (msg) {
    if (msg.t === 'me') msg.nick = getNick();
    if (msg.t === 'sync' && msg.peers) {
      msg.peers.forEach(p => {
        p.nick = (peer && p.id === peer.id) ? getNick() : (friendMeshes[p.id]?._nick || 'Друг');
      });
    }
    origSend(msg);
  };

  const origHandle = window.handleNetData;
  window.handleNetData = function (from, d) {
    origHandle(from, d);
    if (d.t === 'me' && d.nick) setFriendNick(from, d.nick);
    if (d.t === 'sync' && d.peers) {
      d.peers.forEach(p => {
        if (!peer || p.id !== peer.id) setFriendNick(p.id, p.nick);
      });
    }
  };
})();
