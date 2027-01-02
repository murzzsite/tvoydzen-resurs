(() => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const header = document.getElementById('header');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger?.addEventListener('click', () => {
    burger.classList.toggle('is-open');
    nav.classList.toggle('is-open');
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
  }));

  const campaign = new URLSearchParams(location.search);
  const sourceKey = campaign.get('utm_source');
  const source = new Map([['vk', 'ВКонтакте'], ['max', 'MAX']]).get(sourceKey);
  if (source && campaign.get('utm_medium') === 'organic' && campaign.get('utm_campaign') === 'trevoga') {
    const tags = new URLSearchParams({utm_source: sourceKey, utm_medium: 'organic', utm_campaign: 'trevoga'});
    document.querySelectorAll('a[href="/#contact"]').forEach(link => {
      link.href = '/?' + tags.toString() + '#contact';
    });
    document.querySelectorAll('#contact a[href^="https://t.me/tvoy_dzen?text="]').forEach(link => {
      const target = new URL(link.href);
      const message = target.searchParams.get('text');
      target.searchParams.set('text', message + '\n\nИсточник: пост в ' + source + '.');
      link.href = target.href;
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href.length <= 1) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-booking]').forEach(card => {
    const link = card.querySelector('a');
    const url = new URL(link.href);
    const original = url.searchParams.get('text');
    const select = card.querySelector('select');
    const draft = card.querySelector('.book-draft');
    const copy = card.querySelector('button');
    const notice = card.querySelector('[role=status]');
    const refresh = () => {
      const msg = select.value ? original.replace('Когда вам удобно?', 'Мне удобно ' + select.value + '. Какие есть варианты?') : original;
      draft.textContent = msg;
      url.searchParams.set('text', msg);
      link.href = url.href;
      notice.textContent = '';
    };
    select.addEventListener('change', refresh);
    refresh();
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(draft.textContent);
        notice.textContent = 'Скопировано. Вставьте в чат с @tvoy_dzen.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(draft);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        notice.textContent = 'Текст выделен. Выберите «Копировать».';
      }
    });
  });
  const targets = document.querySelectorAll('.adv, .step, .pillar, .tariff, .contact-card, .faq__item, .hero__card, .stats div');
  targets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  targets.forEach(el => io.observe(el));
})();

;(() => {
  const f = document.getElementById('request-visit');
  if (!f) return;
  const {name, contact, service, _gotcha} = f.elements;
  const btn = f.querySelector('button'), note = f.querySelector('[role=status]');
  f.hidden = false;
  function validate() {
    name.setCustomValidity(name.value.trim() ? '' : 'Введите имя.');
    const c = contact.value.trim();
    const tel = /^\+?[\d ()-]+$/.test(c) && /^\d{7,15}$/.test(c.replace(/\D/g, ''));
    contact.setCustomValidity(tel || /^@?[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(c) ? '' : 'Укажите телефон с кодом или ник Telegram, например @username.');
  }
  f.addEventListener('input',validate);
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    validate();
    if (btn.disabled || !f.reportValidity() || _gotcha.value) return;
    const body = {name:name.value.trim(), contact:contact.value.trim(), service:service.value, _gotcha:''};
    const source = new URLSearchParams(location.search).get('utm_source');
    if (['vk','max','telegram','tg','yandex'].includes(source)) body.source = source;
    btn.disabled = true;
    note.textContent = 'Отправляем заявку…';
    const ctrl = new AbortController();
    const timer = setTimeout(()=>ctrl.abort(),18000);
    try {
      const r = await fetch('https://lead-relay.leestygpt.workers.dev/lead/MPJ6CZ4B9B',{
        method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctrl.signal,referrerPolicy:'origin'
      });
      const result = await r.json();
      if (!r.ok || result.ok !== true || result.telegram === false) throw new Error();
      note.textContent = 'Заявка отправлена Евгению. Время встречи вы согласуете в переписке.';
      btn.textContent = 'Заявка отправлена';
      f.reset();
      for (const field of f.elements) field.disabled=true;
    } catch {
      btn.disabled=false;
      note.textContent='Не удалось подтвердить отправку. Сохраните контакт и напишите Евгению в Telegram по кнопке выше.';
    } finally {clearTimeout(timer)}
  });
})();
