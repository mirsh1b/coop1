// Только визуальный отклик: не двигает DOM, область касания и прокрутку телефона.
const sections = ['home', 'jobs', 'apps', 'biz', 'items', 'goals'];
const parents = {
  game: 'jobs', market: 'apps', lot: 'market', bank: 'apps',
  stocks: 'apps', event: 'apps', end: 'goals', settings: 'apps'
};

function direction(from, to) {
  if (parents[from] === to) return -1;
  if (parents[to] === from) return 1;
  const section = page => sections.indexOf(parents[parents[page]] || parents[page] || page);
  return section(to) < section(from) ? -1 : 1;
}

export default function mount(root, initial) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const preference = win.matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  let state = initial;
  let page = initial.page;
  let eventTitle = initial.event;
  let eventDay = initial.day;
  let destroyed = false;
  let feedbackFrame = null;
  let noticeFrame = null;

  const blocked = () => destroyed || !root.isConnected || doc.hidden ||
    state.paused || state.reduced || preference.matches;

  function stop(node) {
    const animation = active.get(node);
    if (!animation) return;
    animation.onfinish = animation.oncancel = null;
    animation.cancel();
    active.delete(node);
  }

  function cancelNotice() {
    if (noticeFrame !== null) win.cancelAnimationFrame(noticeFrame);
    noticeFrame = null;
  }

  function stopAll() {
    cancelNotice();
    if (feedbackFrame !== null) win.cancelAnimationFrame(feedbackFrame);
    feedbackFrame = null;
    for (const node of active.keys()) stop(node);
  }

  function play(node, frames, duration, easing) {
    if (blocked() || !node?.animate || !node.isConnected || node.closest('[hidden]')) return;
    stop(node);
    const animation = node.animate(frames, {duration, easing});
    active.set(node, animation);
    const retire = () => {
      if (active.get(node) === animation) active.delete(node);
      animation.onfinish = animation.oncancel = null;
    };
    animation.onfinish = animation.oncancel = retire;
  }

  function turnPage(from, to) {
    const edge = direction(from, to) * 3;
    // Световой край и короткое проявление. Никаких сдвигов кнопок или смены скролла.
    play(doc.querySelector('#content'), [
      {opacity: .87, boxShadow: `inset ${edge}px 0 #71f6bc72`},
      {opacity: .96, boxShadow: `inset ${edge / 3}px 0 #71f6bc35`, offset: .48},
      {opacity: 1, boxShadow: 'inset 0 0 #71f6bc00'}
    ], 240, 'steps(7, end)');
    play(doc.querySelector('.heading'), [
      {boxShadow: 'inset 0 -2px #71f6bc80'},
      {boxShadow: 'inset 0 0 #71f6bc00'}
    ], 185, 'steps(5, end)');
  }

  function highlightEvent() {
    // Янтарный сигнал как светодиод на старой технике: один импульс, без мигания.
    const news = doc.querySelector('#news');
    play(news, [
      {borderColor: '#ffb452', boxShadow: 'inset 0 0 0 1px #ffb45255, 0 3px #090b19'},
      {borderColor: '#fff5e5', boxShadow: 'inset 0 0 0 2px #ffb452a0, 0 3px #090b19', offset: .18},
      {borderColor: '#ffb452', boxShadow: 'inset 0 0 0 0 #ffb45200, 0 3px #090b19'}
    ], 600, 'steps(15, end)');

    // На телефоне сцена может быть за пределами экрана. Тогда короткий янтарный
    // сигнал остаётся на рамке телефона, без перехода к сцене и прокрутки.
    const heading = doc.querySelector('.heading');
    const onScreen = node => {
      if (!node) return false;
      const {top, left, bottom, right, width, height} = node.getBoundingClientRect();
      return width > 0 && height > 0 && bottom > 0 && right > 0 &&
        top < win.innerHeight && left < win.innerWidth;
    };
    if (!onScreen(news) && onScreen(heading)) play(heading, [
      {boxShadow: 'inset 0 -2px #ffb45255'},
      {boxShadow: 'inset 0 -2px #ffb452c0', offset: .18},
      {boxShadow: 'inset 0 0 #ffb45200'}
    ], 600, 'steps(15, end)');
  }

  function tap(event) {
    if (blocked()) return;
    const button = event.target?.closest?.('nav button, .heading button, #content button[data-page]');
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    const tab = button.closest('nav');
    const key = button.getAttribute('data-page');
    if (feedbackFrame !== null) win.cancelAnimationFrame(feedbackFrame);

    // Делегированный клик игры может заменить кнопку навигации. Найдём новую
    // после её обработчика; свой слушатель остаётся пассивным.
    feedbackFrame = win.requestAnimationFrame(() => {
      feedbackFrame = null;
      if (blocked() || event.defaultPrevented) return;
      if (!tab) {
        const heading = doc.querySelector('.heading');
        // При смене страницы уже идёт её переход. Повторный клик не начинает его заново.
        if (!active.has(heading)) play(heading, [
          {boxShadow: 'inset 0 -2px #71f6bc66'},
          {boxShadow: 'inset 0 0 #71f6bc00'}
        ], 135, 'steps(4, end)');
        return;
      }
      const target = button.isConnected ? button :
        Array.from(tab.isConnected ? tab.querySelectorAll('button') : doc.querySelectorAll('nav button'))
          .find(el => key !== null && el.getAttribute('data-page') === key);
      play(target, [
        {boxShadow: 'inset 0 2px #10122580, inset 0 -2px #71f6bc80, 0 1px #090b19'},
        {boxShadow: 'inset 0 0 #10122500, inset 0 0 #71f6bc00, 0 3px #090b19'}
      ], 170, 'steps(5, end)');
    });
  }

  function pauseEffects() {
    if (blocked()) stopAll();
  }

  doc.addEventListener('click', tap, {capture: true, passive: true});
  doc.addEventListener('visibilitychange', pauseEffects);
  if (preference.addEventListener) preference.addEventListener('change', pauseEffects);
  else preference.addListener(pauseEffects);

  return {
    update(next, prev) {
      if (destroyed) return;
      const before = page;
      const isNewEvent = next.event !== eventTitle || next.day !== eventDay;
      // Храним последние применённые значения, чтобы один снимок с тем же prev
      // или первый тик после паузы не проиграл уже увиденное второй раз.
      page = next.page;
      eventTitle = next.event;
      eventDay = next.day;
      state = next;
      if (blocked()) {
        stopAll();
        return;
      }
      for (const node of active.keys()) if (!node.isConnected || node.closest('[hidden]')) stop(node);
      if (page !== before) turnPage(before, page);
      if (isNewEvent) {
        cancelNotice();
        if (eventTitle && !next.over) {
          // scene() может получить снимок раньше, чем paint() покажет кнопку письма.
          noticeFrame = win.requestAnimationFrame(() => {
            noticeFrame = null;
            if (!blocked() && eventTitle && !state.over) highlightEvent();
          });
        }
      }
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopAll();
      doc.removeEventListener('click', tap, true);
      doc.removeEventListener('visibilitychange', pauseEffects);
      if (preference.removeEventListener) preference.removeEventListener('change', pauseEffects);
      else preference.removeListener(pauseEffects);
    }
  };
}
