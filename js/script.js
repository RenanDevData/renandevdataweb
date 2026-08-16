// ============================================================
// RENAN SALMAZIO — site interactions
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initScrollspy();
  initRevealOnScroll();
  initTerminalAnimation();
  initStatCounters();
  initDiagnosticChecklist();
  initScrollProgress();
});

/* ---------- barra de progresso no topo, acompanha o quanto já foi lido ---------- */
function initScrollProgress () {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  let ticking = false;

  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
    bar.style.transform = `scaleX(${progress})`;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

/* ---------- menu mobile ---------- */
function initMobileNav () {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

/* ---------- destaca o link ativo do menu conforme a seção visível ---------- */
function initScrollspy () {
  const links = document.querySelectorAll('.nav-link');
  if (!links.length) return;

  const sections = Array.from(links)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!('IntersectionObserver' in window) || !sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      links.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === id);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(section => observer.observe(section));
}

/* ---------- animação de entrada dos blocos ao rolar a página ---------- */
function initRevealOnScroll () {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ---------- elemento de assinatura: diff de evento no "gtm-preview" ---------- */
function initTerminalAnimation () {
  const terminal = document.querySelector('.terminal');
  const card = document.getElementById('terminalCard');
  if (!terminal || !card) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const play = () => {
    terminal.classList.add('is-active');

    // efeito de "digitação" na linha corrigida (verde), depois do fade-in
    const typeTarget = terminal.querySelector('.type-target');
    const caret = terminal.querySelector('.caret');
    if (!typeTarget) return;

    if (prefersReducedMotion) {
      // mantém o texto completo visível, sem apagar/reconstruir
      if (caret) caret.style.opacity = '0';
      return;
    }

    const fullHTML = typeTarget.innerHTML;
    const fullText = typeTarget.textContent;
    typeTarget.textContent = '';

    setTimeout(() => {
      caret.style.opacity = '1';
      let i = 0;
      const speed = 18;
      const step = () => {
        i++;
        // reconstrói progressivamente preservando o destaque de "249.90" e "'BRL'"
        typeTarget.innerHTML = buildPartialHTML(fullHTML, i);
        if (i < fullText.length) {
          requestAnimationFrame(() => setTimeout(step, speed));
        } else {
          caret.classList.add('blink');
        }
      };
      step();
    }, 1150);
  };

  if (!('IntersectionObserver' in window)) { play(); return; }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        play();
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  observer.observe(card);
}

// helper: revela progressivamente um HTML com tags mantendo a marcação de destaque
function buildPartialHTML (fullHTML, charCount) {
  const temp = document.createElement('div');
  temp.innerHTML = fullHTML;
  let remaining = charCount;

  const walk = (node) => {
    if (remaining <= 0) {
      node.remove();
      return;
    }
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (text.length > remaining) {
        node.textContent = text.slice(0, remaining);
        remaining = 0;
      } else {
        remaining -= text.length;
      }
      return;
    }
    Array.from(node.childNodes).forEach(walk);
  };

  Array.from(temp.childNodes).forEach(walk);
  return temp.innerHTML;
}

/* ---------- contador animado para os números de resultado ---------- */
function initStatCounters () {
  const counters = document.querySelectorAll('[data-count-to]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.countTo);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = `${prefix}${value}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(el => observer.observe(el));
}

/* ---------- checklist de diagnóstico rápido ---------- */
function initDiagnosticChecklist () {
  const form = document.getElementById('diagChecklist');
  const resultBox = document.getElementById('diagResult');
  const resultText = document.getElementById('diagResultText');
  const cta = document.getElementById('diagCta');
  if (!form || !resultBox || !resultText || !cta) return;

  const inputs = Array.from(form.querySelectorAll('input[type="checkbox"]'));

  const messages = {
    0: 'Marque pelo menos um item para ver o diagnóstico.',
    1: 'Já é um sinal de que algo pode estar errado. Vale um diagnóstico rápido.',
    2: '<strong>Dois sinais</strong> de tracking quebrado — isso já pode estar custando dinheiro em mídia.',
    default: '<strong>{n} sinais</strong> de tracking quebrado. Isso é o suficiente para eu olhar de perto com você.'
  };

  const update = () => {
    const checked = inputs.filter(i => i.checked);
    const n = checked.length;

    if (n === 0) {
      resultText.innerHTML = messages[0];
      resultBox.classList.remove('is-ready');
      cta.href = baseCtaHref();
      return;
    }

    resultText.innerHTML = n === 1 ? messages[1]
      : n === 2 ? messages[2]
      : messages.default.replace('{n}', n);

    resultBox.classList.add('is-ready');

    const itemsText = checked.map(i => `- ${i.value}`).join('\n');
    const message = `Olá Renan, fiz o diagnóstico rápido do site e marquei ${n} ponto(s):\n${itemsText}\n\nPodemos conversar sobre meu tracking?`;
    cta.href = `https://api.whatsapp.com/send?phone=5511981052481&text=${encodeURIComponent(message)}`;
  };

  const baseCtaHref = () =>
    'https://api.whatsapp.com/send?phone=5511981052481&text=' +
    encodeURIComponent('Olá Renan, fiz o diagnóstico rápido do site e quero falar sobre meu tracking');

  inputs.forEach(input => input.addEventListener('change', update));
  update();
}
