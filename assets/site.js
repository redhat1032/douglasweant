/* douglasweant.com behavior: nav, external links, reveal, orbit figure,
   copy buttons, course line (showcase), and the daily Spot the Intruder lab.
   Content stays in the HTML. This file only adds interaction. */
(function () {
  'use strict';
  const d = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');
  if (reduce) d.documentElement.classList.add('rm');
  if (d.body.classList.contains('nojs')) { d.body.classList.remove('nojs'); d.body.classList.add('js'); }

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

  const legacy = { '01': 'path', '02': 'channels', '03': 'watch', '04': 'channels', '05': 'lessons', '06': 'contact' };
  const hash = location.hash.replace('#', '');
  if (legacy[hash] && d.getElementById('watch')) {
    const next = '#' + legacy[hash];
    if (location.hash !== next) history.replaceState(null, '', next);
  }

  /* nav */
  const top = d.getElementById('top');
  const toggle = d.querySelector('.nav-toggle');
  const nav = d.getElementById('site-nav');
  const setOpen = (open) => {
    if (!top || !toggle) return;
    top.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  if (toggle && nav && top) {
    toggle.addEventListener('click', () => setOpen(!top.classList.contains('open')));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    d.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && top.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
  }

  /* reveal on scroll */
  if (!reduce && 'IntersectionObserver' in window) {
    const items = d.querySelectorAll('.panel, .work li, .path li, .degrees li, .contact-grid > div, .tune article');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    items.forEach((item) => { item.classList.add('reveal'); io.observe(item); });
  }

  /* copy buttons */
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

  /* course line (academic showcase) */
  const list = d.getElementById('courseList');
  const fill = d.getElementById('fill');
  if (list && fill) {
    const stops = Array.from(list.querySelectorAll('.stop'));
    stops.forEach((s) => s.classList.toggle('lit', !s.classList.contains('pending')));
    const set = () => { fill.style.height = stops[stops.length - 1].offsetTop + 'px'; };
    set();
    addEventListener('resize', set);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(set);
  }

  /* orbit figure: conceptual smallsat link to a tracking ground station */
  const fig = d.getElementById('orbit');
  if (fig) {
    const CX = 200, CY = 200, R = 110, A = 175, B = 62;
    const oBack = d.getElementById('oBack'), oFront = d.getElementById('oFront'), oGrid = d.getElementById('oGrid');
    const land = d.getElementById('landmasses'), station = d.getElementById('groundStation'), dish = d.getElementById('dishAim'), downlink = d.getElementById('downlink');
    const marker = d.getElementById('oGs'), satF = d.getElementById('satFront'), satB = d.getElementById('satBack');
    const rot = (x, y) => { const a = (-20 * Math.PI) / 180; return [CX + (x - CX) * Math.cos(a) - (y - CY) * Math.sin(a), CY + (x - CX) * Math.sin(a) + (y - CY) * Math.cos(a)]; };
    const pts = (from, to) => { let p = ''; for (let i = 0; i <= 90; i++) { const t = from + ((to - from) * i) / 90; p += (i ? 'L' : 'M') + (CX + A * Math.cos(t)).toFixed(1) + ' ' + (CY + B * Math.sin(t)).toFixed(1); } return p; };
    oFront.setAttribute('d', pts(0, Math.PI));
    oBack.setAttribute('d', pts(Math.PI, Math.PI * 2));
    const LAT = [-60, -30, 0, 30, 60].map((v) => (v * Math.PI) / 180);
    const grid = (phi) => {
      let dstr = '';
      for (let k = 0; k < 6; k++) {
        const lon = phi + (k * Math.PI) / 3;
        let pen = false;
        for (let j = -18; j <= 18; j++) {
          const lat = (j * Math.PI) / 36;
          const vis = Math.cos(lat) * Math.cos(lon) > 0.02;
          if (!vis) { pen = false; continue; }
          const x = CX + R * Math.cos(lat) * Math.sin(lon), y = CY - R * Math.sin(lat);
          dstr += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
          pen = true;
        }
      }
      LAT.forEach((lat) => {
        const y = CY - R * Math.sin(lat), w = R * Math.cos(lat);
        dstr += 'M' + (CX - w).toFixed(1) + ' ' + y.toFixed(1) + 'L' + (CX + w).toFixed(1) + ' ' + y.toFixed(1);
      });
      oGrid.setAttribute('d', dstr);
      const rotation = ((0.3 - phi) * 180 / Math.PI).toFixed(1);
      if (land) land.setAttribute('transform', 'rotate(' + rotation + ' ' + CX + ' ' + CY + ')');
      const glat = (-25 * Math.PI) / 180, glon = 0.55 + phi;
      const nx = Math.cos(glat) * Math.sin(glon), ny = -Math.sin(glat), nz = Math.cos(glat) * Math.cos(glon);
      const gx = CX + R * nx, gy = CY + R * ny;
      const stationAngle = Math.atan2(gy - CY, gx - CX) * 180 / Math.PI + 90;
      if (station) station.setAttribute('transform', 'translate(' + gx.toFixed(1) + ' ' + gy.toFixed(1) + ') rotate(' + stationAngle.toFixed(1) + ')');
      if (marker) {
        marker.style.display = Math.cos(glon) > 0.05 ? '' : 'none';
        marker.setAttribute('cx', gx.toFixed(1));
        marker.setAttribute('cy', gy.toFixed(1));
      }
      return { gx, gy, nx, ny, nz, stationAngle };
    };
    const place = (theta, ground) => {
      const x = CX + A * Math.cos(theta), y = CY + B * Math.sin(theta);
      const near = Math.sin(theta) >= 0;
      satF.style.display = near ? '' : 'none';
      satB.style.display = near ? 'none' : '';
      const sat = near ? satF : satB;
      sat.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
      const [sx, sy] = rot(x, y);
      const sz = Math.sqrt(A * A - B * B) * Math.sin(theta);
      const sight = ground.nx * (sx - CX - R * ground.nx) + ground.ny * (sy - CY - R * ground.ny) + ground.nz * (sz - R * ground.nz);
      const contact = near && sight > 0;
      if (downlink) {
        downlink.style.display = contact ? '' : 'none';
        downlink.setAttribute('d', 'M' + ground.gx.toFixed(1) + ' ' + ground.gy.toFixed(1) + 'L' + sx.toFixed(1) + ' ' + sy.toFixed(1));
      }
      if (dish) {
        const aim = Math.atan2(sy - ground.gy, sx - ground.gx) * 180 / Math.PI;
        dish.setAttribute('transform', 'translate(0 -7) rotate(' + (aim - ground.stationAngle).toFixed(1) + ')');
      }
    };
    let phi = 0.3, theta = 0.9, raf = 0, last = 0, visible = true;
    const draw = () => { const ground = grid(phi); place(theta, ground); };
    draw();
    if (!reduce) {
      const frame = (now) => {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
        last = now;
        // Keep Earth and the ground station fixed; only the satellite orbits.
        theta = (theta + dt * 0.55) % (Math.PI * 2);
        draw();
        raf = visible && !d.hidden ? requestAnimationFrame(frame) : 0;
      };
      const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); if (visible) wake(); }).observe(fig);
      }
      d.addEventListener('visibilitychange', () => { if (!d.hidden && visible) wake(); });
      wake();
    }
  }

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
