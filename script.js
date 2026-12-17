 /* =========================================================
   Engagement invitation — behaviour
   ========================================================= */
(() => {
  'use strict';

  /* Event moment: 18 December 2026, 8:00 PM Egypt time (UTC+2).
     The offset keeps the countdown correct for guests abroad too. */
  const EVENT_DATE = new Date('2026-12-21T20:00:00+02:00');

  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Envelope opening ---------- */
  const envelopeStage = $('envelopeStage');
  const inviteStage = $('inviteStage');
  const openBtn = $('openBtn');
  let opened = false;

  function showInvitation() {
    envelopeStage.hidden = true;
    envelopeStage.style.display = 'none';
    inviteStage.classList.add('is-visible');
    window.scrollTo({ top: 0, behavior: 'instant' });
    revealOnScroll();
    $('mainTitle').focus({ preventScroll: true });
  }

  function openEnvelope() {
    if (opened) return;               // ignore double taps
    opened = true;
    openBtn.disabled = true;

    if (reducedMotion) { showInvitation(); return; }

    envelopeStage.classList.add('is-opening');                        // flap + card
    setTimeout(() => envelopeStage.classList.add('flap-behind'), 800); // flap goes behind the card
    setTimeout(() => envelopeStage.classList.add('is-leaving'), 3200); // fade the stage out
    setTimeout(showInvitation, 4100);
  }

  openBtn.addEventListener('click', openEnvelope);
  document.querySelector('.envelope').addEventListener('click', openEnvelope);

  /* ---------- Fade-in sections ---------- */
  function revealOnScroll() {
    const items = document.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-shown'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-shown');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });

    // Wait one frame so the transition has a starting state
    requestAnimationFrame(() => items.forEach((el) => observer.observe(el)));
  }

  /* ---------- Countdown ---------- */
  const fields = { days: $('days'), hours: $('hours'), minutes: $('minutes'), seconds: $('seconds') };
  let timer = null;

  const pad = (n) => String(n).padStart(2, '0');

  function updateCountdown() {
    const remaining = EVENT_DATE.getTime() - Date.now();

    if (remaining <= 0) {
      $('units').hidden = true;
      $('countTitle').hidden = true;
      $('arrived').hidden = false;
      $('countdown').setAttribute('aria-labelledby', 'arrived');
      clearInterval(timer);
      return;
    }

    const total = Math.floor(remaining / 1000);
    fields.days.textContent = pad(Math.floor(total / 86400));
    fields.hours.textContent = pad(Math.floor(total / 3600) % 24);
    fields.minutes.textContent = pad(Math.floor(total / 60) % 60);
    fields.seconds.textContent = pad(total % 60);
  }

  timer = setInterval(updateCountdown, 1000);
  updateCountdown();
})();
