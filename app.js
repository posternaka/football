(() => {
  'use strict';

  const STORAGE_KEY = 'football-monday-80b0feb33e65735d';
  const READ_URL = `https://textdb.online/${STORAGE_KEY}`;
  const WRITE_URL = 'https://textdb.online/update';

  const MAX_PLAYERS = 15;
  const MIN_PLAYERS = 8;
  const MAX_PLAYERS_FOR_TWO_TEAMS = 12;
  const NAME_MAX_LENGTH = 30;
  const DEFAULT_RATING = 3;
  const MIN_RATING = 1;
  const MAX_RATING = 5;
  const RATING_LABELS = {
    1: 'новичок',
    2: 'любитель',
    3: 'средний уровень',
    4: 'уверенно играю',
    5: 'сильный игрок',
  };
  const POLL_INTERVAL_MS = 4000;
  const CLOCK_INTERVAL_MS = 30000;

  // Москва живёт по UTC+3 круглый год, перевода часов нет
  const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;
  const DAY_MS = 24 * 60 * 60 * 1000;
  const WEEK_MS = 7 * DAY_MS;

  const els = {
    resetPill: document.getElementById('resetPill'),
    gameDate: document.getElementById('gameDate'),
    banner: document.getElementById('connectionBanner'),
    registrationView: document.getElementById('registrationView'),
    drawView: document.getElementById('drawView'),
    count: document.getElementById('count'),
    countTotal: document.getElementById('countTotal'),
    statusChip: document.getElementById('statusChip'),
    progressFill: document.getElementById('progressFill'),
    statusHint: document.getElementById('statusHint'),
    addForm: document.getElementById('addForm'),
    nameInput: document.getElementById('nameInput'),
    ratingOptions: document.getElementById('ratingOptions'),
    ratingHint: document.getElementById('ratingHint'),
    playersList: document.getElementById('playersList'),
    emptyHint: document.getElementById('emptyHint'),
    startBtn: document.getElementById('startBtn'),
    startNote: document.getElementById('startNote'),
    drawSummary: document.getElementById('drawSummary'),
    teamsList: document.getElementById('teamsList'),
    reshuffleBtn: document.getElementById('reshuffleBtn'),
    resetDrawBtn: document.getElementById('resetDrawBtn'),
    toast: document.getElementById('toast'),
  };

  // ---------- недельный цикл: пятница 10:00 МСК ----------

  function getCycle(now = Date.now()) {
    const shiftedNow = now + MSK_OFFSET_MS;
    const d = new Date(shiftedNow);
    const daysBack = (d.getUTCDay() - 5 + 7) % 7; // пятница = 5
    let start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - daysBack, 10, 0, 0, 0);
    if (start > shiftedNow) start -= WEEK_MS;
    return {
      week: new Date(start).toISOString().slice(0, 10),
      gameDate: new Date(start + 3 * DAY_MS),
      resetAt: start + WEEK_MS - MSK_OFFSET_MS,
    };
  }

  const gameDateFormatter = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

  function formatGameDate(date) {
    const text = gameDateFormatter.format(date);
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function formatRemaining(ms) {
    if (ms <= 0) return 'меньше минуты';
    const totalMinutes = Math.floor(ms / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;
    if (days > 0) return `${days} д ${hours} ч`;
    if (hours > 0) return `${hours} ч ${minutes} мин`;
    return `${minutes} мин`;
  }

  // ---------- состояние ----------

  function emptyState(week) {
    return { week, players: [], draw: null };
  }

  function normalizeRating(value) {
    const rating = Number(value);
    if (!Number.isInteger(rating) || rating < MIN_RATING || rating > MAX_RATING) return DEFAULT_RATING;
    return rating;
  }

  function normalizeDraw(rawDraw, players) {
    if (!rawDraw || !Array.isArray(rawDraw.teams)) return null;
    const byId = new Map(players.map((p) => [p.id, p]));
    const used = new Set();
    const teams = [];
    for (const rawTeam of rawDraw.teams) {
      if (!Array.isArray(rawTeam)) return null;
      const team = [];
      for (const id of rawTeam) {
        const player = byId.get(id);
        if (!player || used.has(id)) return null;
        used.add(id);
        team.push({ id: player.id, name: player.name, rating: player.rating });
      }
      teams.push(team);
    }
    if (teams.length < 2 || used.size !== players.length) return null;
    return { teams };
  }

  function normalize(raw, week) {
    if (!raw || typeof raw !== 'object' || raw.week !== week) return emptyState(week);
    const players = [];
    const seenIds = new Set();
    if (Array.isArray(raw.players)) {
      for (const p of raw.players) {
        if (!p || typeof p.id !== 'string' || typeof p.name !== 'string') continue;
        const name = p.name.trim();
        if (!name || seenIds.has(p.id)) continue;
        seenIds.add(p.id);
        players.push({ id: p.id, name, rating: normalizeRating(p.rating) });
      }
    }
    return { week, players, draw: normalizeDraw(raw.draw, players) };
  }

  function serialize(state) {
    return JSON.stringify({
      week: state.week,
      players: state.players,
      draw: state.draw ? { teams: state.draw.teams.map((team) => team.map((p) => p.id)) } : null,
    });
  }

  // ---------- общее хранилище ----------

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function readRaw() {
    const res = await fetch(`${READ_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`read failed: ${res.status}`);
    const text = (await res.text()).trim();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  async function writeState(state) {
    const body = new URLSearchParams({ key: STORAGE_KEY, value: serialize(state) });
    const res = await fetch(WRITE_URL, { method: 'POST', body });
    if (!res.ok) throw new Error(`write failed: ${res.status}`);
    const data = await res.json().catch(() => null);
    if (!data || data.status !== 1) throw new Error('write rejected');
  }

  async function mutate(transform) {
    let lastError = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const week = getCycle().week;
        const current = normalize(await readRaw(), week);
        const next = transform(current);
        if (!next) return current;
        await writeState(next);
        await sleep(150);
        const check = normalize(await readRaw(), week);
        if (serialize(check) === serialize(next)) return next;
        lastError = new Error('state mismatch');
        await sleep(250);
      } catch (err) {
        lastError = err;
        await sleep(400);
      }
    }
    throw lastError || new Error('mutation failed');
  }

  let chain = Promise.resolve();
  function enqueue(task) {
    const result = chain.then(task, task);
    chain = result.then(() => undefined, () => undefined);
    return result;
  }

  // ---------- локальное состояние и отрисовка ----------

  let state = emptyState(getCycle().week);
  let loaded = false;
  let pendingCount = 0;
  let connected = true;
  let toastTimer = null;
  let lastPlayersSig = null;
  let lastDrawSig = null;

  function updateClock(now = Date.now()) {
    const cycle = getCycle(now);
    els.gameDate.textContent = formatGameDate(cycle.gameDate);
    els.resetPill.textContent = `обнуление через ${formatRemaining(cycle.resetAt - now)}`;
  }

  function render() {
    updateClock();
    const { players, draw } = state;
    els.drawView.hidden = !draw;
    els.registrationView.hidden = Boolean(draw);
    if (draw) renderDraw(draw);
    else renderRegistration(players);
  }

  function renderRegistration(players) {
    const count = players.length;
    els.count.textContent = String(count);
    els.progressFill.style.width = `${Math.min(100, (count / MAX_PLAYERS) * 100)}%`;

    const ready = count >= MIN_PLAYERS;
    els.statusChip.textContent = ready ? 'Игра состоится' : 'Мало игроков';
    els.statusChip.classList.toggle('is-ready', ready);
    els.statusChip.classList.toggle('is-waiting', !ready);

    if (count < MIN_PLAYERS) {
      const need = MIN_PLAYERS - count;
      els.statusHint.textContent = `Для игры нужно минимум ${MIN_PLAYERS} человек — не хватает ещё ${need}.`;
    } else if (count <= MAX_PLAYERS_FOR_TWO_TEAMS) {
      els.statusHint.textContent = 'Играем в 2 команды.';
    } else {
      els.statusHint.textContent = 'Играем в 3 команды — кто-то будет заходить с лавки.';
    }

    els.startBtn.disabled = !ready;
    if (count < MIN_PLAYERS) {
      els.startNote.textContent = `Кнопка станет активной, когда наберётся ${MIN_PLAYERS} человек.`;
    } else if (count <= MAX_PLAYERS_FOR_TWO_TEAMS) {
      els.startNote.textContent = 'Разделим на 2 команды так, чтобы силы были равны.';
    } else {
      els.startNote.textContent = 'Разделим на 3 команды так, чтобы силы были равны.';
    }

    const playersSig = JSON.stringify(players);
    if (playersSig !== lastPlayersSig) {
      lastPlayersSig = playersSig;
      els.playersList.replaceChildren();
      if (loaded) {
        players.forEach((player, index) => {
          els.playersList.append(buildPlayerItem(player, index));
        });
      }
    }

    els.emptyHint.hidden = loaded && players.length > 0;
    els.emptyHint.textContent = loaded ? 'Пока никого нет. Впиши первого!' : 'Загружаем список…';
  }

  function buildPlayerItem(player, index) {
    const li = document.createElement('li');
    li.className = 'player';

    const num = document.createElement('span');
    num.className = 'player-num';
    num.textContent = String(index + 1);

    const name = document.createElement('span');
    name.className = 'player-name';
    name.textContent = player.name;

    const rating = document.createElement('select');
    rating.className = `rating-select rating-select--${player.rating}`;
    rating.dataset.rate = player.id;
    rating.setAttribute('aria-label', `Уровень ${player.name}`);
    rating.title = `Уровень ${player.rating} из 5 — нажми, чтобы изменить`;
    for (let value = MIN_RATING; value <= MAX_RATING; value += 1) {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = String(value);
      option.selected = value === player.rating;
      rating.append(option);
    }

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-btn';
    remove.dataset.remove = player.id;
    remove.setAttribute('aria-label', `Удалить ${player.name}`);
    remove.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

    li.append(num, name, rating, remove);
    return li;
  }

  function renderDraw(draw) {
    const { teams } = draw;
    const total = teams.reduce((sum, team) => sum + team.length, 0);
    const sizes = teams.map((team) => team.length);
    const sameSize = sizes.every((size) => size === sizes[0]);
    const sums = teams.map((team) => team.reduce((acc, player) => acc + player.rating, 0));
    const baseSummary = sameSize
      ? `${total} игроков · ${teams.length} команды по ${sizes[0]}`
      : `${total} игроков · ${teams.length} команды`;
    els.drawSummary.textContent = `${baseSummary} · сила ${sums.join(' / ')}`;

    const drawSig = JSON.stringify(draw);
    if (drawSig === lastDrawSig) return;
    lastDrawSig = drawSig;
    els.teamsList.replaceChildren();

    teams.forEach((team, index) => {
      const card = document.createElement('article');
      card.className = `team team--${index % 3}`;

      const head = document.createElement('div');
      head.className = 'team-head';

      const name = document.createElement('span');
      name.className = 'team-name';
      name.textContent = `Команда ${index + 1}`;

      const stats = document.createElement('div');
      stats.className = 'team-stats';

      const meta = document.createElement('span');
      meta.className = 'team-meta';
      meta.textContent = `сила ${sums[index]}`;

      const count = document.createElement('span');
      count.className = 'team-count';
      count.textContent = String(team.length);

      stats.append(meta, count);
      head.append(name, stats);

      const list = document.createElement('ol');
      list.className = 'team-players';
      for (const player of team) {
        const li = document.createElement('li');

        const playerName = document.createElement('span');
        playerName.className = 'team-player-name';
        playerName.textContent = player.name;

        const badge = document.createElement('span');
        badge.className = `rating-badge rating-badge--${player.rating}`;
        badge.textContent = String(player.rating);
        badge.title = `Уровень ${player.rating} из 5`;

        li.append(playerName, badge);
        list.append(li);
      }

      card.append(head, list);
      els.teamsList.append(card);
    });
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2800);
  }

  function setConnected(isConnected) {
    if (connected === isConnected) return;
    connected = isConnected;
    els.banner.hidden = isConnected;
  }

  // ---------- действия ----------

  function makeId(existing) {
    let id;
    do {
      id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    } while (existing.some((p) => p.id === id));
    return id;
  }

  function cloneState(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizeName(value) {
    return value.trim().replace(/\s+/g, ' ');
  }

  function findDuplicate(players, loweredName) {
    return players.some((p) => p.name.toLocaleLowerCase('ru') === loweredName);
  }

  // ---------- выбор уровня ----------

  let selectedRating = null;

  function updateRatingPicker() {
    els.ratingOptions.querySelectorAll('[data-rating]').forEach((button) => {
      const active = Number(button.dataset.rating) === selectedRating;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    els.ratingHint.textContent = selectedRating
      ? `${selectedRating} — ${RATING_LABELS[selectedRating]}`
      : '1 — новичок, 5 — сильный';
  }

  els.ratingOptions.addEventListener('click', (event) => {
    const button = event.target.closest('[data-rating]');
    if (!button) return;
    selectedRating = Number(button.dataset.rating);
    els.ratingOptions.classList.remove('is-invalid');
    updateRatingPicker();
  });

  async function runAction(transform, { optimistic = true, busyEl = null } = {}) {
    if (optimistic) {
      const preview = transform(cloneState(state));
      if (preview) {
        state = preview;
        render();
      }
    }
    pendingCount += 1;
    if (busyEl) busyEl.disabled = true;
    try {
      const next = await enqueue(() => mutate(transform));
      state = next;
      setConnected(true);
    } catch {
      showToast('Не удалось сохранить. Проверь интернет и попробуй ещё раз.');
      syncFromServer();
    } finally {
      pendingCount -= 1;
      if (busyEl) busyEl.disabled = false;
      render();
    }
  }

  function getTeamSizes(count, teamCount) {
    const base = Math.floor(count / teamCount);
    const extra = count % teamCount;
    return Array.from({ length: teamCount }, (_, t) => base + (t < extra ? 1 : 0));
  }

  // Точный перебор разбиений (игроков не больше 15): ищем минимальную
  // дисперсию сумм уровней, среди равных вариантов выбираем случайный
  function buildTeams(players) {
    const n = players.length;
    const teamCount = n <= MAX_PLAYERS_FOR_TWO_TEAMS ? 2 : 3;
    const sizes = getTeamSizes(n, teamCount);
    const ratings = players.map((p) => p.rating);
    const full = (1 << n) - 1;

    const counts = new Uint8Array(1 << n);
    const sums = new Uint16Array(1 << n);
    for (let mask = 1; mask <= full; mask += 1) {
      const lsb = mask & -mask;
      const index = 31 - Math.clz32(lsb);
      const prev = mask ^ lsb;
      counts[mask] = counts[prev] + 1;
      sums[mask] = sums[prev] + ratings[index];
    }
    const total = sums[full];

    let bestCost = Infinity;
    let bestCount = 0;
    let bestMasks = null;

    function consider(masks) {
      let sumSquares = 0;
      for (const mask of masks) sumSquares += sums[mask] * sums[mask];
      const cost = teamCount * sumSquares - total * total;
      if (cost < bestCost) {
        bestCost = cost;
        bestCount = 1;
        bestMasks = masks;
      } else if (cost === bestCost) {
        bestCount += 1;
        if (Math.random() < 1 / bestCount) bestMasks = masks;
      }
    }

    if (teamCount === 2) {
      for (let maskA = 1; maskA <= full; maskA += 1) {
        if (counts[maskA] !== sizes[0]) continue;
        consider([maskA, full ^ maskA]);
      }
    } else {
      for (let maskA = 1; maskA <= full; maskA += 1) {
        if (counts[maskA] !== sizes[0]) continue;
        const rest = full ^ maskA;
        for (let maskB = rest; maskB > 0; maskB = (maskB - 1) & rest) {
          if (counts[maskB] !== sizes[1]) continue;
          consider([maskA, maskB, rest ^ maskB]);
        }
      }
    }

    return bestMasks.map((mask) => {
      const team = [];
      for (let i = 0; i < n; i += 1) {
        if (mask & (1 << i)) team.push(players[i]);
      }
      return team;
    });
  }

  els.addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = normalizeName(els.nameInput.value);
    if (!name) {
      showToast('Впиши имя');
      els.nameInput.focus();
      return;
    }
    if (name.length > NAME_MAX_LENGTH) {
      showToast(`Слишком длинное имя — максимум ${NAME_MAX_LENGTH} символов`);
      return;
    }
    const lowered = name.toLocaleLowerCase('ru');
    if (findDuplicate(state.players, lowered)) {
      showToast('Такой игрок уже записан');
      return;
    }
    if (state.players.length >= MAX_PLAYERS) {
      showToast(`Уже ${MAX_PLAYERS} человек — список заполнен`);
      return;
    }
    if (selectedRating === null) {
      showToast('Выбери свой уровень от 1 до 5');
      els.ratingOptions.classList.remove('is-invalid');
      void els.ratingOptions.offsetWidth;
      els.ratingOptions.classList.add('is-invalid');
      return;
    }
    const player = { id: makeId(state.players), name, rating: selectedRating };
    els.nameInput.value = '';
    els.nameInput.focus();
    selectedRating = null;
    updateRatingPicker();
    runAction((current) => {
      if (current.players.length >= MAX_PLAYERS) return null;
      if (findDuplicate(current.players, lowered)) return null;
      return { ...current, players: [...current.players, player], draw: null };
    });
  });

  els.playersList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    const { remove: id } = button.dataset;
    if (!state.players.some((p) => p.id === id)) return;
    runAction((current) => {
      if (!current.players.some((p) => p.id === id)) return null;
      return { ...current, players: current.players.filter((p) => p.id !== id), draw: null };
    });
  });

  els.playersList.addEventListener('change', (event) => {
    const select = event.target.closest('[data-rate]');
    if (!select) return;
    const { rate: id } = select.dataset;
    const rating = normalizeRating(select.value);
    const current = state.players.find((p) => p.id === id);
    if (!current || current.rating === rating) return;
    runAction((latest) => {
      const target = latest.players.find((p) => p.id === id);
      if (!target || target.rating === rating) return null;
      return {
        ...latest,
        players: latest.players.map((p) => (p.id === id ? { ...p, rating } : p)),
        draw: null,
      };
    });
  });

  function drawTeams() {
    if (state.players.length < MIN_PLAYERS) {
      showToast(`Нужно минимум ${MIN_PLAYERS} человек`);
      return;
    }
    return runAction((current) => {
      if (current.players.length < MIN_PLAYERS) return null;
      return { ...current, draw: { teams: buildTeams(current.players) } };
    }, { optimistic: false, busyEl: els.startBtn });
  }

  els.startBtn.addEventListener('click', drawTeams);

  els.reshuffleBtn.addEventListener('click', () => {
    runAction((current) => {
      if (current.players.length < MIN_PLAYERS) return null;
      return { ...current, draw: { teams: buildTeams(current.players) } };
    }, { optimistic: false, busyEl: els.reshuffleBtn });
  });

  els.resetDrawBtn.addEventListener('click', () => {
    runAction((current) => {
      if (!current.draw) return null;
      return { ...current, draw: null };
    }, { optimistic: true, busyEl: els.resetDrawBtn });
  });

  // ---------- синхронизация ----------

  async function syncFromServer() {
    const cycle = getCycle();
    try {
      const raw = await readRaw();
      setConnected(true);
      const next = normalize(raw, cycle.week);
      const wasLoaded = loaded;
      loaded = true;
      if (!wasLoaded || serialize(next) !== serialize(state)) {
        state = next;
        render();
      } else {
        updateClock();
      }
    } catch {
      setConnected(false);
      if (!loaded) render();
    }
  }

  function startSync() {
    setInterval(() => {
      if (document.visibilityState === 'visible' && pendingCount === 0) syncFromServer();
    }, POLL_INTERVAL_MS);

    setInterval(() => {
      if (document.visibilityState === 'visible') updateClock();
    }, CLOCK_INTERVAL_MS);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && pendingCount === 0) syncFromServer();
    });
    window.addEventListener('online', () => {
      if (pendingCount === 0) syncFromServer();
    });
    window.addEventListener('offline', () => setConnected(false));
  }

  els.countTotal.textContent = ` / ${MAX_PLAYERS}`;
  render();
  syncFromServer();
  startSync();
})();
