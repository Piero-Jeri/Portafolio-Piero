(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const art = document.querySelector('.hero-art');
  const player = document.getElementById('player');
  const shadow = document.getElementById('playerShadow');
  const hero = document.getElementById('pixelHero');
  const jumpButton = document.getElementById('jumpButton');
  const scoreValue = document.getElementById('scoreValue');
  const scorePop = document.getElementById('scorePop');
  const scorePopText = document.getElementById('scorePopText');
  const cta = document.querySelector('.btn-primary');
  const coinNodes = Array.prototype.slice.call(document.querySelectorAll('.coin-node'));

  /* ---------- Minijuego del arcade ---------- */

  const GROUND_Y = 326;
  const SHADOW_Y = 368;
  const MIN_X = 232;
  const MAX_X = 462;
  const GRAVITY = 2000;
  const JUMP_V = 540;
  const MOVE_SPEED = 235;
  const HERO_CX = 12;
  const HERO_CY = 21;
  const COLLECT_R = 26;

  const state = {
    x: 250,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    score: 0,
    running: false
  };

  const keys = { left: false, right: false };

  const coins = coinNodes.map(function (el) {
    return {
      el: el,
      x: parseFloat(el.dataset.x),
      y: parseFloat(el.dataset.y),
      active: true
    };
  });

  function placeCoin(coin, x, y) {
    coin.x = x;
    coin.y = y;
    coin.el.dataset.x = x;
    coin.el.dataset.y = y;
    coin.el.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  }

  function draw() {
    if (player) {
      player.setAttribute('transform', 'translate(' + state.x.toFixed(1) + ' ' + state.y.toFixed(1) + ')');
    }

    if (shadow) {
      const lift = GROUND_Y - state.y;
      const scale = Math.max(0.45, 1 - lift / 130);
      shadow.setAttribute('cx', (state.x + HERO_CX).toFixed(1));
      shadow.setAttribute('cy', String(SHADOW_Y));
      shadow.setAttribute('rx', (15 * scale).toFixed(1));
      shadow.setAttribute('opacity', (0.35 * scale).toFixed(2));
    }
  }

  function updateScore(amount) {
    state.score = (state.score + amount) % 10000;
    if (scoreValue) {
      scoreValue.textContent = String(state.score).padStart(4, '0');
    }
  }

  function popScore(coin) {
    if (!scorePop || !scorePopText) return;

    scorePopText.setAttribute('x', (coin.x - 12).toFixed(1));
    scorePopText.setAttribute('y', (coin.y + 5).toFixed(1));

    if (reducedMotion) return;

    scorePop.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(-8px)', offset: 0.35 },
        { opacity: 0, transform: 'translateY(-26px)' }
      ],
      { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }

  function respawnCoin(coin) {
    let nx = 0;
    let ny = 0;

    for (let i = 0; i < 12; i++) {
      nx = 256 + Math.random() * 200;
      ny = 292 + Math.random() * 48;
      if (Math.abs(nx - (state.x + HERO_CX)) > 46) break;
    }

    placeCoin(coin, Math.round(nx), Math.round(ny));
    coin.active = true;
    coin.el.style.opacity = '1';
  }

  function collect(coin) {
    coin.active = false;
    coin.el.style.opacity = '0';
    updateScore(10);
    popScore(coin);

    window.setTimeout(function () {
      respawnCoin(coin);
    }, 1200 + Math.random() * 1800);
  }

  function checkCoins() {
    const cx = state.x + HERO_CX;
    const cy = state.y + HERO_CY;

    for (let i = 0; i < coins.length; i++) {
      const coin = coins[i];
      if (!coin.active) continue;

      const dx = cx - coin.x;
      const dy = cy - coin.y;

      if (dx * dx + dy * dy < COLLECT_R * COLLECT_R) {
        collect(coin);
      }
    }
  }

  function jump() {
    if (!state.onGround) return;
    state.vy = -JUMP_V;
    state.onGround = false;
  }

  let last = 0;

  function loop(now) {
    if (!state.running) return;

    if (!last) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.05) dt = 0.05;

    if (keys.left) state.x -= MOVE_SPEED * dt;
    if (keys.right) state.x += MOVE_SPEED * dt;

    if (state.x < MIN_X) state.x = MIN_X;
    if (state.x > MAX_X) state.x = MAX_X;

    state.vy += GRAVITY * dt;
    state.y += state.vy * dt;

    if (state.y >= GROUND_Y) {
      state.y = GROUND_Y;
      state.vy = 0;
      state.onGround = true;
    }

    checkCoins();
    draw();
    requestAnimationFrame(loop);
  }

  function startLoop() {
    if (state.running) return;
    state.running = true;
    last = 0;
    requestAnimationFrame(loop);
  }

  function stopLoop() {
    state.running = false;
  }

  draw();

  if (player || coins.length) {
    startLoop();
  }

  if (art && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          startLoop();
        } else {
          stopLoop();
        }
      });
    }, { threshold: 0 });

    io.observe(art);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopLoop();
      return;
    }

    if (art) {
      const rect = art.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        startLoop();
      }
    }
  });

  /* ---------- Entradas ---------- */

  function inPlayArea() {
    return window.scrollY < window.innerHeight * 0.85;
  }

  if (jumpButton) {
    jumpButton.addEventListener('click', jump);
    jumpButton.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        event.stopPropagation();
        jump();
      }
    });
  }

  if (hero) {
    hero.addEventListener('click', jump);
  }

  document.addEventListener('keydown', function (event) {
    const code = event.code;

    if (code === 'ArrowLeft' || code === 'KeyA') {
      if (!inPlayArea()) return;
      keys.left = true;
      event.preventDefault();
      return;
    }

    if (code === 'ArrowRight' || code === 'KeyD') {
      if (!inPlayArea()) return;
      keys.right = true;
      event.preventDefault();
      return;
    }

    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (!inPlayArea() || event.repeat) return;
      if (event.target.closest && event.target.closest('a, button, input, textarea, select, #jumpButton')) return;
      event.preventDefault();
      jump();
    }
  });

  document.addEventListener('keyup', function (event) {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
    if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
  });

  window.addEventListener('blur', function () {
    keys.left = false;
    keys.right = false;
  });

  const controlButtons = Array.prototype.slice.call(document.querySelectorAll('.game-btn'));

  controlButtons.forEach(function (btn) {
    if (btn.dataset.action === 'jump') {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        jump();
      });
      return;
    }

    const dir = parseInt(btn.dataset.move, 10);
    if (!dir) return;

    const press = function (event) {
      event.preventDefault();
      if (dir < 0) {
        keys.left = true;
      } else {
        keys.right = true;
      }
    };

    const release = function () {
      if (dir < 0) {
        keys.left = false;
      } else {
        keys.right = false;
      }
    };

    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
  });

  /* ---------- Inclinación e imán del botón principal ---------- */

  if (art && finePointer && !reducedMotion) {
    const maxTilt = 5;

    art.addEventListener('pointermove', function (event) {
      const rect = art.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      art.style.setProperty('--tilt-x', (x * maxTilt).toFixed(2));
      art.style.setProperty('--tilt-y', (-y * maxTilt).toFixed(2));
    });

    art.addEventListener('pointerleave', function () {
      art.style.setProperty('--tilt-x', '0');
      art.style.setProperty('--tilt-y', '0');
    });
  }

  if (cta && finePointer && !reducedMotion) {
    cta.addEventListener('pointermove', function (event) {
      const rect = cta.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      cta.style.transform = 'translate(' + (x * 0.12).toFixed(1) + 'px, ' + (y * 0.18 - 2).toFixed(1) + 'px)';
    });

    cta.addEventListener('pointerleave', function () {
      cta.style.transform = '';
    });
  }
})();
