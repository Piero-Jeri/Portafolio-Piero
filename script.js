(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const art = document.querySelector('.hero-art');
  const hero = document.getElementById('pixelHero');
  const jumpButton = document.getElementById('jumpButton');
  const scoreValue = document.getElementById('scoreValue');
  const scorePop = document.getElementById('scorePop');
  const cta = document.querySelector('.btn-primary');

  let score = 0;

  function jump() {
    if (!hero) return;

    hero.classList.remove('is-jumping');
    void hero.getBoundingClientRect();
    hero.classList.add('is-jumping');

    score = (score + 10) % 10000;
    if (scoreValue) {
      scoreValue.textContent = String(score).padStart(4, '0');
    }

    if (scorePop && !reducedMotion) {
      scorePop.animate(
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(-8px)', offset: 0.35 },
          { opacity: 0, transform: 'translateY(-26px)' }
        ],
        { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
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
    if (event.code !== 'Space' || event.repeat) return;
    if (event.target.closest && event.target.closest('a, button, input, textarea, select, #jumpButton')) return;
    if (window.scrollY > window.innerHeight * 0.85) return;
    event.preventDefault();
    jump();
  });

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
