/* Homepage behavior: nav, bearing instrument, daily watch, copy buttons.
   Content stays in the HTML. This file only adds interaction. */
(function () {
  'use strict';
  const d = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');
  d.querySelectorAll('a[href^="http"]').forEach((anchor) => {
    let url;
    try { url = new URL(anchor.href); } catch (error) { return; }
    if (url.host && url.host !== location.host) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      if (!anchor.querySelector('.ext')) {
        const note = d.createElement('span');
        note.className = 'vh ext';
        note.textContent = ' (opens in a new tab)';
        anchor.append(note);
      }
    }
  });
  if (reduce) d.documentElement.classList.add('rm');

  const legacy = { '01': 'path', '02': 'channels', '03': 'watch', '04': 'channels', '05': 'lessons', '06': 'contact' };
  const hash = location.hash.replace('#', '');
  if (legacy[hash]) {
    const next = '#' + legacy[hash];
    if (location.hash !== next) history.replaceState(null, '', next);
  }

  const top = d.querySelector('.top');
  const toggle = d.querySelector('.nav-toggle');
  const nav = d.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    d.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }
  if (top) {
    const onScroll = () => top.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const chapters = [
    { label: 'Navy signals', title: 'Notice. Understand. Communicate.' },
    { label: 'Protection and training', title: 'Judgment belongs beside the equipment.' },
    { label: 'Food research', title: 'Follow the effects through the process.' },
    { label: 'Cybersecurity', title: 'Build protection that helps people.' },
    { label: 'Computer science and AI', title: 'A convincing answer still needs testing.' },
    { label: 'The next horizon', title: 'Research with a protective purpose.' }
  ];
  const lines = [
    'See further. Think deeper. Act sooner.',
    'Defend. Automate. Build. Improve.',
    'Old principles. New battlefields.',
    'Same ocean. New threats. Higher stakes.'
  ];

  const canvas = d.getElementById('bearing');
  const range = d.getElementById('bearing-range');
  const degEl = d.getElementById('bearing-deg');
  const lineEl = d.getElementById('bearing-line');
  const chapterEl = d.getElementById('bearing-chapter');
  if (canvas && range && degEl && lineEl && chapterEl) {
    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;
    let shown = Number(range.value) || 0;
    let goal = shown;
    let spin = 0;
    let raf = 0;
    let visible = true;
    let dpr = 1;
    let w = 0;
    let h = 0;

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return false;
      dpr = Math.min(devicePixelRatio || 1, 2);
      const bw = Math.round(rect.width * dpr);
      const bh = Math.round(rect.height * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      w = rect.width;
      h = rect.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const paint = () => {
      if (!fit()) return;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.42;
      const turn = (spin * Math.PI) / 180;
      ctx.lineCap = 'butt';
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(244,240,230,0.28)';
      [1, 0.78, 0.5].forEach((scale) => {
        ctx.beginPath();
        ctx.arc(cx, cy, R * scale, 0, Math.PI * 2);
        ctx.stroke();
      });
      for (let i = 0; i < 72; i++) {
        const major = i % 6 === 0;
        const a = (i / 72) * Math.PI * 2 - Math.PI / 2 + turn;
        const inner = R * (major ? 0.86 : 0.93);
        ctx.strokeStyle = major ? 'rgba(244,240,230,0.75)' : 'rgba(244,240,230,0.28)';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        ctx.stroke();
      }
      const start = -Math.PI / 2;
      const end = start + (shown * Math.PI) / 180;
      ctx.strokeStyle = '#F25C3A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.64, start, end, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(end) * R * 0.74, cy + Math.sin(end) * R * 0.74);
      ctx.stroke();
      ctx.fillStyle = '#F0D7A4';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(18,17,14,0.9)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const publish = () => {
      const value = Math.round(shown) % 360;
      const chapter = chapters[Math.min(5, Math.floor(value / 60))];
      const line = lines[Math.min(3, Math.floor(value / 90))];
      degEl.textContent = String(value).padStart(3, '0') + '°';
      lineEl.textContent = line;
      chapterEl.textContent = chapter.title;
      range.setAttribute('aria-valuetext', value + ' degrees. ' + chapter.label + '. ' + chapter.title);
    };

    const frame = (now) => {
      if (!reduce) spin = (now / 90) % 360;
      shown += (goal - shown) * (reduce ? 1 : 0.18);
      if (Math.abs(goal - shown) < 0.05) shown = goal;
      paint();
      publish();
      if (!reduce && visible) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      cancelAnimationFrame(raf);
      if (reduce) {
        shown = goal;
        paint();
        publish();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    range.addEventListener('input', () => {
      goal = Number(range.value);
      if (reduce) {
        shown = goal;
        paint();
        publish();
      }
    });

    const point = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      let deg = (Math.atan2(y, x) * 180) / Math.PI + 90;
      if (deg < 0) deg += 360;
      goal = deg;
      range.value = String(Math.round(deg) % 360);
      if (reduce) {
        shown = goal;
        paint();
        publish();
      }
    };
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      point(event);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (canvas.hasPointerCapture(event.pointerId)) point(event);
    });

    const hero = canvas.closest('.hero');
    if (hero && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) wake();
        else cancelAnimationFrame(raf);
      });
      io.observe(hero);
    }
    d.addEventListener('visibilitychange', () => {
      if (d.hidden) cancelAnimationFrame(raf);
      else if (visible) wake();
    });
    addEventListener('resize', () => {
      paint();
    });
    publish();
    wake();
    if (wrap) wrap.setAttribute('aria-hidden', 'true');
  }

  d.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const source = d.getElementById(button.getAttribute('data-copy'));
      if (!source) return;
      const text = source.textContent.trim();
      const original = button.textContent;
      const done = (label) => {
        button.textContent = label;
        setTimeout(() => { button.textContent = original; }, 1600);
      };
      try {
        await navigator.clipboard.writeText(text);
        done('Copied');
      } catch (error) {
        done('Select and copy');
        const range = d.createRange();
        range.selectNodeContents(source);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
  });

  const lab = d.getElementById('lab');
  const logic = window.DailyLabLogic;
  if (lab && logic) mountLab(lab, logic, reduce);
})();

function mountLab(root, logic, reduce) {
  let today = logic.dayKey();
  let records = logic.read();
  let started = false;
  let feedback = false;
  let notice = '';
  let saveFailed = false;
  let booted = false;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const scenarioFor = (key) => {
    const index = ((logic.dayNumber(key) % logic.scenarios.length) + logic.scenarios.length) % logic.scenarios.length;
    return logic.scenarios[index];
  };

  const save = (next) => {
    const keys = Object.keys(next).sort();
    keys.slice(0, Math.max(0, keys.length - 400)).forEach((key) => delete next[key]);
    records = next;
    try {
      localStorage.setItem(logic.KEY, JSON.stringify(next));
    } catch (error) {
      saveFailed = true;
    }
  };

  const answersFor = () => (logic.valid(records[today]) ? records[today].answers : []);

  function choose(index) {
    if (feedback) return;
    if (logic.dayKey() !== today) {
      today = logic.dayKey();
      started = false;
      feedback = false;
      notice = 'A new daily challenge is ready.';
      render(true);
      return;
    }
    const answers = answersFor();
    if (answers.length >= 3) return;
    const latest = logic.read();
    const existing = latest[today];
    if (logic.valid(existing) && existing.answers.length > answers.length) {
      records = latest;
      notice = 'Progress restored from your other tab.';
      render(true);
      return;
    }
    const next = Object.assign({}, records, latest);
    next[today] = { answers: answers.concat(index) };
    save(next);
    feedback = true;
    render(true);
  }

  async function share(score) {
    const text = 'Spot the Intruder · ' + today + ' · ' + score + '/3 decisions · ' + logic.streak(records, today) + ' day streak\nhttps://douglasweant.com/#watch';
    try {
      await navigator.clipboard.writeText(text);
      notice = 'Spoiler-free result copied.';
    } catch (error) {
      notice = text;
    }
    render(false);
  }

  function render(moveFocus) {
    const scenario = scenarioFor(today);
    const answers = answersFor();
    const complete = answers.length === 3;
    const round = Math.min(answers.length - (feedback ? 1 : 0), 2);
    const task = scenario[2][Math.max(0, round)];
    const score = answers.reduce((sum, answer, i) => sum + (answer === scenario[2][i][2] ? 1 : 0), 0);
    const disruption = answers.reduce((sum, answer, i) => sum + (answer === scenario[2][i][2] ? 0 : scenario[2][i][5]), 0);
    const exposure = answers.reduce((sum, answer, i) => sum + (answer === scenario[2][i][2] ? 0 : scenario[2][i][4]), 0);
    root.replaceChildren();

    const stats = el('ul', 'lab-stats');
    const addStat = (text) => stats.append(el('li', '', text));

    if (!started && !complete && answers.length === 0) {
      addStat(today + ' · Pacific');
      addStat('3 decisions');
      addStat(logic.streak(records, today) + ' day streak');
      const card = el('div', 'lab-card');
      card.append(el('p', 'kicker', "Today's case file"));
      card.append(el('h3', '', scenario[0]));
      card.append(el('p', '', scenario[1]));
      const begin = el('button', 'btn solid', "Begin today's watch");
      begin.type = 'button';
      begin.addEventListener('click', () => { started = true; render(true); });
      card.append(begin);
      root.append(stats, card);
    } else if (complete && !feedback) {
      addStat(score + '/3 best decisions');
      addStat('Exposure +' + exposure);
      addStat('Disruption +' + disruption);
      addStat(logic.streak(records, today) + ' day streak');
      const heading = el('h3', '', score === 3 ? 'Lab secured.' : 'Watch complete.');
      heading.tabIndex = -1;
      const copy = el('p', '', 'Case closed: ' + scenario[0] + '. Review the evidence, then come back for the next watch.');
      const shareBtn = el('button', 'btn solid', 'Copy spoiler-free result');
      shareBtn.type = 'button';
      shareBtn.addEventListener('click', () => share(score));
      const card = el('div', 'lab-card');
      scenario[2].forEach((question, i) => {
        const block = el('div', 'lab-review');
        const right = answers[i] === question[2];
        block.append(el('strong', '', (right ? 'Handled. ' : 'A better move was available. ') + 'Decision ' + (i + 1) + ': ' + question[1][answers[i]]));
        block.append(el('p', '', question[3]));
        card.append(block);
      });
      root.append(stats, heading, copy, shareBtn, card);
    } else {
      addStat(today + ' · Pacific');
      addStat('Decision ' + (round + 1) + ' of 3');
      addStat(score + ' best so far');
      const progress = el('div', 'lab-progress');
      progress.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 3; i++) progress.append(el('i', i < answers.length ? 'on' : ''));
      const card = el('div', 'lab-card');
      card.append(el('p', 'kicker', 'Evidence ' + String(round + 1).padStart(2, '0')));
      const prompt = el('p', 'lab-prompt', task[0]);
      card.append(prompt);
      if (feedback) {
        const live = el('div');
        live.setAttribute('aria-live', 'polite');
        const right = answers[round] === task[2];
        live.append(el('p', 'verdict', right ? 'Threat handled.' : 'A better move was available.'));
        live.append(el('p', '', task[3]));
        if (!right) live.append(el('p', 'lab-note', 'Best action: ' + task[1][task[2]] + '. Exposure +' + task[4] + '. Disruption +' + task[5] + '.'));
        const next = el('button', 'btn solid', complete ? 'Open debrief' : 'Next evidence');
        next.type = 'button';
        next.addEventListener('click', () => { feedback = false; render(true); });
        live.append(next);
        card.append(live);
      } else {
        task[1].forEach((option, i) => {
          const button = el('button', 'lab-choice');
          button.type = 'button';
          button.append(el('b', '', String.fromCharCode(65 + i)));
          button.append(document.createTextNode(option));
          button.addEventListener('click', () => choose(i));
          card.append(button);
        });
        card.append(el('p', 'lab-note', 'Keys A, B, and C choose while this case is open.'));
      }
      root.append(stats, progress, card);
    }

    if (notice) root.append(el('p', 'lab-note', notice));
    root.append(el('p', 'lab-note', saveFailed
      ? 'Browser storage is unavailable. Progress lasts for this visit.'
      : 'Progress and streaks stay in this browser. No account is required.'));
    root.append(el('p', 'lab-note', 'A new case starts at midnight Pacific. The Pacific date picks one of ' + logic.scenarios.length + ' fictional exercises, and everyone sees that same exercise until the next midnight. Exposure and disruption are exercise points, not real-world risk estimates.'));

    if (moveFocus && booted) {
      const focusable = root.querySelector('.lab-prompt, h3, .verdict');
      if (focusable) {
        if (!focusable.hasAttribute('tabindex') && focusable.tagName !== 'BUTTON') focusable.tabIndex = -1;
        focusable.focus();
      }
    }
    booted = true;
  }

  root.addEventListener('keydown', (event) => {
    if (feedback) return;
    const map = { a: 0, b: 1, c: 2, A: 0, B: 1, C: 2 };
    if (!(event.key in map)) return;
    if (!root.querySelector('.lab-choice')) return;
    event.preventDefault();
    choose(map[event.key]);
  });

  setInterval(() => {
    const next = logic.dayKey();
    if (next !== today) {
      today = next;
      started = false;
      feedback = false;
      notice = 'A new daily challenge is ready.';
      render(false);
    }
  }, 15000);

  render(false);
}
