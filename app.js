(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const menu = $('#menu'), lang = $('#lang'), motion = $('#motion');
  const atlas = $('#atlas'), controls = $('.controls');
  const previous = $('#prev'), next = $('#next');
  const copy = $('#copy'), status = $('#copy span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = [...document.querySelectorAll('[data-zh]')];
  const english = labels.map(element => element.textContent);
  const names = ['Thunnus thynnus', 'Carcharodon carcharias'];
  let zh = false;
  let paused = reduced.matches;
  let plate = 0;
  let reset;

  function describe(button, en, cn) {
    const label = zh ? cn : en;
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  function setMotion(still) {
    paused = still;
    root.classList.toggle('paused', still);
    describe(motion, still ? 'Play animations' : 'Pause animations', still ? '播放动画' : '暂停动画');
  }
  function setLanguage(chinese) {
    zh = chinese;
    root.lang = zh ? 'zh' : 'en';
    labels.forEach((element, i) => {
      element.textContent = zh ? element.dataset.zh : english[i];
    });
    lang.textContent = zh ? 'EN' : '中文';
    lang.lang = zh ? 'en' : 'zh';
    describe(menu, 'Menu', '导航菜单');
    describe(previous, 'Previous illustration', '上一幅插图');
    describe(next, 'Next illustration', '下一幅插图');
    $('.specimen img').alt = zh ? '大西洋蓝鳍金枪鱼插图' : 'Illustration of an Atlantic bluefin tuna';
    $('.specimen img + img').alt = zh ? '大白鲨插图' : 'Illustration of a great white shark';
    setMotion(paused);
  }
  function setPlate(index) {
    plate = (index + names.length) % names.length;
    atlas.classList.toggle('shark', plate === 1);
    for (const selector of ['.specimen img', '.callout']) {
      document.querySelectorAll(selector).forEach((el, i) => el.hidden = i !== plate);
    }
    $('#fig').textContent = 'Fig. 0' + (plate + 1);
    $('.species i').textContent = names[plate];
    if (!paused) $('.specimen').animate?.([{opacity:.45}, {opacity:1}], {duration:380});
    atlas.dispatchEvent(new Event('platechange'));
  }

  try { zh = localStorage.getItem('sinuo-language') === 'zh'; } catch {}
  setLanguage(zh);
  $('#year').textContent = new Date().getFullYear();
  for (const control of [lang, menu, controls, copy]) control.hidden = false;
  lang.onclick = () => {
    setLanguage(!zh);
    try { localStorage.setItem('sinuo-language', root.lang); } catch {}
  };
  previous.onclick = () => setPlate(plate - 1);
  next.onclick = () => setPlate(plate + 1);
  motion.onclick = () => setMotion(!paused);
  reduced.addEventListener('change', e => setMotion(e.matches));
  menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) menu.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });

  copy.onclick = async () => {
    const text = $('#authors').textContent + ' (2026). ' + $('.paper h3').textContent +
      '. Bioinspiration & Biomimetics, 21(5), 056015. ' + $('.citation a').href;
    const fallback = $('textarea');
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = zh ? '已复制' : 'Copied';
      fallback.hidden = true;
    } catch {
      fallback.value = text;
      fallback.hidden = false;
      fallback.select();
      status.textContent = zh ? '已选中，请手动复制' : 'Selected for manual copying';
    }
    reset = setTimeout(() => status.textContent = zh ? status.dataset.zh : 'Copy citation', 3000);
  };
})();
