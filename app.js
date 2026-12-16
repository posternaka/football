(() => {
  'use strict';

  const KEY_PREFIX = 'football-monday';
  const ROOMS_KEY = `${KEY_PREFIX}-rooms`;
  const ROOM_KEY_PREFIX = `${KEY_PREFIX}-r-`;
  const READ_BASE = 'https://textdb.online/';
  const WRITE_URL = 'https://textdb.online/update';

  const MIN_PLAYERS = 8;
  const MAX_PLAYERS_LIMIT = 15;
  const DEFAULT_MAX_PLAYERS = 15;
  const MAX_PLAYERS_FOR_TWO_TEAMS = 12;
  const NAME_MAX_LENGTH = 30;
  const ROOM_NAME_MAX_LENGTH = 32;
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

  const ROOM_COLORS = {
    green: '#16a34a',
    blue: '#2563eb',
    orange: '#ea580c',
    red: '#dc2626',
    violet: '#7c3aed',
    teal: '#0d9488',
    pink: '#db2777',
    slate: '#475569',
  };

  const COLOR_NAMES = {
    green: 'Зелёный',
    blue: 'Синий',
    orange: 'Оранжевый',
    red: 'Красный',
    violet: 'Фиолетовый',
    teal: 'Бирюзовый',
    pink: 'Розовый',
    slate: 'Серый',
  };

  const ROOM_ICONS = {
    ball: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8.2l3.6 2.6-1.4 4.2H9.8L8.4 10.8z"/><path d="M12 3v5.2M4.4 9.6l4 1.2M19.6 9.6l-4 1.2M7.2 19l2.6-4M16.8 19l-2.6-4"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2l2.7 5.5 6 .9-4.4 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.4-4.2 6-.9z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1.4 2.9 5 4.4 5 8.8a5 5 0 0 1-10 0c0-1.9.7-3.3 1.7-4.5.5 1.2 1.2 1.9 2 2.3-.2-2.4.2-4.6 1.3-6.6z"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5l4 3.5 4-5.5 4 5.5 4-3.5-1.4 9.5H5.4z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5L5.5 13.5H10l-1 8 7.5-11H12z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 2.8V11c0 4.4-2.9 7.8-7 10-4.1-2.2-7-5.6-7-10V5.8z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4M6 5h11l-2.4 4L17 13H6"/></svg>',
    diamond: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 9-9 9-9-9z"/></svg>',
  };

  const ICON_NAMES = {
    ball: 'Мяч',
    star: 'Звезда',
    flame: 'Огонь',
    crown: 'Корона',
    bolt: 'Молния',
    shield: 'Щит',
    flag: 'Флаг',
    diamond: 'Ромб',
  };

  const els = {
    splash: document.getElementById('splash'),
    splashFill: document.getElementById('splashFill'),
    roomsView: document.getElementById('roomsView'),
    roomsBanner: document.getElementById('roomsBanner'),
    roomsList: document.getElementById('roomsList'),
    roomsEmpty: document.getElementById('roomsEmpty'),
    createRoomBtn: document.getElementById('createRoomBtn'),
    createView: document.getElementById('createView'),
    backFromCreate: document.getElementById('backFromCreate'),
    createTitle: document.getElementById('createTitle'),
    createSubtitle: document.getElementById('createSubtitle'),
    createForm: document.getElementById('createForm'),
    roomNameInput: document.getElementById('roomNameInput'),
    iconOptions: document.getElementById('iconOptions'),
    colorOptions: document.getElementById('colorOptions'),
    maxPlayersInput: document.getElementById('maxPlayersInput'),
    createSubmit: document.getElementById('createSubmit'),
    roomView: document.getElementById('roomView'),
    backToRooms: document.getElementById('backToRooms'),
    editRoomBtn: document.getElementById('editRoomBtn'),
    deleteRoomBtn: document.getElementById('deleteRoomBtn'),
    roomIcon: document.getElementById('roomIcon'),
    roomName: document.getElementById('roomName'),
    roomMeta: document.getElementById('roomMeta'),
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
    gkToggle: document.getElementById('gkToggle'),
    roomLoader: document.getElementById('roomLoader'),
    playersList: document.getElementById('playersList'),
    emptyHint: document.getElementById('emptyHint'),
    startBtn: document.getElementById('startBtn'),
    startNote: document.getElementById('startNote'),
    drawSummary: document.getElementById('drawSummary'),
    teamsList: document.getElementById('teamsList'),
    reshuffleBtn: document.getElementById('reshuffleBtn'),
    resetDrawBtn: document.getElementById('resetDrawBtn'),
    newGameBtn: document.getElementById('newGameBtn'),
    modal: document.getElementById('modal'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    modalTitle: document.getElementById('modalTitle'),
    modalText: document.getElementById('modalText'),
    modalCancel: document.getElementById('modalCancel'),
    modalConfirm: document.getElementById('modalConfirm'),
    toast: document.getElementById('toast'),
  };

  // ---------- утилиты ----------

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function svgIcon(name) {
    return ROOM_ICONS[name] || ROOM_ICONS.ball;
  }

  function normalizeName(value) {
    return value.trim().replace(/\s+/g, ' ');
  }

  function cloneState(value) {
    return JSON.parse(JSON.stringify(value));
  }

  // ---------- сплэш и прелоадеры ----------

  let splashClosed = false;

  function setSplashProgress(percent) {
    if (els.splashFill) els.splashFill.style.width = `${percent}%`;
  }

  function finishSplash() {
    if (splashClosed) return;
    splashClosed = true;
    setSplashProgress(100);
    setTimeout(() => {
      els.splash.classList.add('is-hidden');
      setTimeout(() => {
        els.splash.hidden = true;
      }, 420);
    }, 200);
  }

  function createLoader(text) {
    const wrap = document.createElement('div');
    wrap.className = 'loader';
    const ball = document.createElement('span');
    ball.className = 'loader-ball';
    ball.setAttribute('aria-hidden', 'true');
    ball.innerHTML = svgIcon('ball');
    const label = document.createElement('span');
    label.className = 'loader-text';
    label.textContent = text;
    wrap.append(ball, label);
    return wrap;
  }

  function setBtnBusy(button, busy, busyLabel = '') {
    if (!button) return;
    if (busy) {
      if (!button.dataset.idleHtml) button.dataset.idleHtml = button.innerHTML;
      button.disabled = true;
      button.classList.add('is-busy');
      button.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span>${busyLabel}`;
    } else {
      button.disabled = false;
      button.classList.remove('is-busy');
      if (button.dataset.idleHtml) {
        button.innerHTML = button.dataset.idleHtml;
        delete button.dataset.idleHtml;
      }
    }
  }

  // ---------- модалка подтверждения ----------

  let confirmAction = null;
  let confirmBusy = false;

  function openModal({ title, text, confirmLabel, busyLabel = '', danger = true, action }) {
    confirmAction = action;
    confirmBusy = false;
    els.modalTitle.textContent = title;
    els.modalText.textContent = text;
    els.modalConfirm.dataset.busyLabel = busyLabel || confirmLabel;
    setBtnBusy(els.modalConfirm, false);
    els.modalConfirm.textContent = confirmLabel;
    els.modalConfirm.classList.toggle('btn-danger', danger);
    els.modalConfirm.classList.toggle('btn-primary', !danger);
    els.modalCancel.disabled = false;
    els.modal.hidden = false;
    requestAnimationFrame(() => els.modal.classList.add('is-open'));
    els.modalCancel.focus();
  }

  function closeModal() {
    if (els.modal.hidden || confirmBusy) return;
    els.modal.classList.remove('is-open');
    els.modal.hidden = true;
    confirmAction = null;
  }

  els.modalCancel.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });

  els.modalConfirm.addEventListener('click', async () => {
    if (!confirmAction || confirmBusy) return;
    confirmBusy = true;
    els.modalCancel.disabled = true;
    const action = confirmAction;
    setBtnBusy(els.modalConfirm, true, els.modalConfirm.dataset.busyLabel);
    try {
      await action();
    } catch {
      showToast('Не удалось. Проверь интернет и попробуй ещё раз.');
      setConnected(false);
    } finally {
      confirmBusy = false;
      confirmAction = null;
      setBtnBusy(els.modalConfirm, false);
      els.modalCancel.disabled = false;
      els.modal.classList.remove('is-open');
      els.modal.hidden = true;
    }
  });

  // ---------- модель данных ----------

  function normalizeRoom(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string') return null;
    const id = raw.id.replace(/[^a-z0-9]/g, '').slice(0, 12);
    if (!id) return null;
    let maxPlayers = Number(raw.maxPlayers);
    if (!Number.isInteger(maxPlayers)) maxPlayers = DEFAULT_MAX_PLAYERS;
    maxPlayers = Math.min(MAX_PLAYERS_LIMIT, Math.max(MIN_PLAYERS, maxPlayers));
    return {
      id,
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, ROOM_NAME_MAX_LENGTH) : 'Игра',
      icon: ROOM_ICONS[raw.icon] ? raw.icon : 'ball',
      color: ROOM_COLORS[raw.color] ? raw.color : 'green',
      maxPlayers,
    };
  }

  function normalizeIndex(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.rooms)) return { rooms: [] };
    const rooms = [];
    const seen = new Set();
    for (const item of raw.rooms) {
      const room = normalizeRoom(item);
      if (!room || seen.has(room.id)) continue;
      seen.add(room.id);
      rooms.push(room);
    }
    return { rooms };
  }

  function normalizeRating(value) {
    const rating = Number(value);
    if (!Number.isInteger(rating) || rating < MIN_RATING || rating > MAX_RATING) return DEFAULT_RATING;
    return rating;
  }

  function emptyState() {
    return { players: [], draw: null };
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
        team.push({
          id: player.id,
          name: player.name,
          rating: player.rating,
          goalkeeper: player.goalkeeper,
        });
      }
      teams.push(team);
    }
    if (teams.length < 2 || used.size !== players.length) return null;
    return { teams };
  }

  function normalizeRoomState(raw) {
    if (!raw || typeof raw !== 'object') return emptyState();
    const players = [];
    const seenIds = new Set();
    if (Array.isArray(raw.players)) {
      for (const p of raw.players) {
        if (!p || typeof p.id !== 'string' || typeof p.name !== 'string') continue;
        const name = p.name.trim();
        if (!name || seenIds.has(p.id)) continue;
        seenIds.add(p.id);
        players.push({
          id: p.id,
          name,
          rating: normalizeRating(p.rating),
          goalkeeper: p.goalkeeper === true,
        });
      }
    }
    return { players, draw: normalizeDraw(raw.draw, players) };
  }

  function serializeRoomState(state) {
    return JSON.stringify({
      players: state.players,
      draw: state.draw ? { teams: state.draw.teams.map((team) => team.map((p) => p.id)) } : null,
    });
  }

  // ---------- общее хранилище ----------

  function roomStateKey(roomId) {
    return `${ROOM_KEY_PREFIX}${roomId}`;
  }

  async function readRaw(key) {
    const res = await fetch(`${READ_BASE}${key}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`read failed: ${res.status}`);
    const text = (await res.text()).trim();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  async function writeRaw(key, value) {
    const body = new URLSearchParams({ key, value });
    const res = await fetch(WRITE_URL, { method: 'POST', body });
    if (!res.ok) throw new Error(`write failed: ${res.status}`);
    const data = await res.json().catch(() => null);
    if (!data || data.status !== 1) throw new Error('write rejected');
  }

  async function mutateRoomState(room, transform) {
    let lastError = null;
    const key = roomStateKey(room.id);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const current = normalizeRoomState(await readRaw(key));
        const next = transform(current);
        if (!next) return current;
        await writeRaw(key, serializeRoomState(next));
        await sleep(150);
        const check = normalizeRoomState(await readRaw(key));
        if (serializeRoomState(check) === serializeRoomState(next)) return next;
        lastError = new Error('state mismatch');
        await sleep(250);
      } catch (err) {
        lastError = err;
        await sleep(400);
      }
    }
    throw lastError || new Error('mutation failed');
  }

  async function mutateRooms(transform) {
    let lastError = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const current = normalizeIndex(await readRaw(ROOMS_KEY));
        const next = transform(current);
        if (!next) return current;
        await writeRaw(ROOMS_KEY, JSON.stringify(next));
        await sleep(150);
        const check = normalizeIndex(await readRaw(ROOMS_KEY));
        if (JSON.stringify(check.rooms) === JSON.stringify(next.rooms)) return next;
        lastError = new Error('index mismatch');
        await sleep(250);
      } catch (err) {
        lastError = err;
        await sleep(400);
      }
    }
    throw lastError || new Error('index mutation failed');
  }

  // ---------- состояние приложения ----------

  let chain = Promise.resolve();
  function enqueue(task) {
    const result = chain.then(task, task);
    chain = result.then(() => undefined, () => undefined);
    return result;
  }

  let rooms = [];
  let roomCounts = new Map();
  let roomsLoaded = false;
  let renderedRoomsSig = '';
  let renderedRoomsListSig = '';

  let currentRoom = null;
  let state = emptyState();
  let loaded = false;
  let pendingCount = 0;
  let connected = true;
  let toastTimer = null;
  let lastPlayersSig = null;
  let lastDrawSig = null;

  let selectedRating = null;
  let selectedGoalkeeper = false;

  let editingRoomId = null;

  const createFormState = { icon: 'ball', color: 'green' };

  // ---------- представления ----------

  function showView(name) {
    els.roomsView.hidden = name !== 'rooms';
    els.createView.hidden = name !== 'create';
    els.roomView.hidden = name !== 'room';
    applyConnectionUI();
    window.scrollTo(0, 0);
  }

  function applyConnectionUI() {
    els.roomsBanner.hidden = connected;
    els.banner.hidden = connected;
  }

  function setConnected(value) {
    if (connected === value) return;
    connected = value;
    applyConnectionUI();
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2800);
  }

  // ---------- список игр ----------

  function roomCardMeta(room, count) {
    return count == null ? `до ${room.maxPlayers} игроков` : `${count} / ${room.maxPlayers} записаны`;
  }

  function buildRoomCard(room, count) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'room-card';
    button.dataset.room = room.id;
    button.style.setProperty('--room-color', ROOM_COLORS[room.color]);

    const icon = document.createElement('span');
    icon.className = 'room-icon';
    icon.innerHTML = svgIcon(room.icon);

    const info = document.createElement('span');
    info.className = 'room-info';

    const name = document.createElement('span');
    name.className = 'room-card-name';
    name.textContent = room.name;

    const meta = document.createElement('span');
    meta.className = 'room-card-meta';
    meta.textContent = roomCardMeta(room, count);

    info.append(name, meta);

    const arrow = document.createElement('span');
    arrow.className = 'room-arrow';
    arrow.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

    button.append(icon, info, arrow);
    return button;
  }

  function renderRooms() {
    if (!roomsLoaded) {
      renderedRoomsSig = '';
      renderedRoomsListSig = '';
      els.roomsEmpty.hidden = true;
      els.roomsList.replaceChildren(createLoader('Загружаем игры…'));
      return;
    }

    const counts = rooms.map((room) => (roomCounts.has(room.id) ? roomCounts.get(room.id) : null));
    const sig = JSON.stringify([rooms, counts]);
    if (sig === renderedRoomsSig) return;

    const listSig = JSON.stringify(rooms);
    if (listSig === renderedRoomsListSig && els.roomsList.children.length === rooms.length) {
      rooms.forEach((room, index) => {
        const meta = els.roomsList.children[index].querySelector('.room-card-meta');
        if (meta) meta.textContent = roomCardMeta(room, counts[index]);
      });
      renderedRoomsSig = sig;
      return;
    }

    renderedRoomsSig = sig;
    renderedRoomsListSig = listSig;
    els.roomsList.replaceChildren();
    els.roomsEmpty.hidden = rooms.length > 0;
    rooms.forEach((room, index) => {
      els.roomsList.append(buildRoomCard(room, counts[index]));
    });
  }

  async function syncRooms() {
    try {
      if (!splashClosed) setSplashProgress(45);
      const index = normalizeIndex(await readRaw(ROOMS_KEY));
      if (!splashClosed) setSplashProgress(75);
      const counts = new Map();
      await Promise.all(index.rooms.map(async (room) => {
        try {
          const raw = await readRaw(roomStateKey(room.id));
          counts.set(room.id, normalizeRoomState(raw).players.length);
        } catch {
          counts.set(room.id, null);
        }
      }));
      rooms = index.rooms;
      roomCounts = counts;
      roomsLoaded = true;
      setConnected(true);
      renderRooms();
    } catch {
      setConnected(false);
      if (!roomsLoaded) renderRooms();
    } finally {
      finishSplash();
    }
  }

  function makeRoomId(existingRooms) {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let id;
    do {
      id = Array.from({ length: 8 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
    } while (existingRooms.some((room) => room.id === id));
    return id;
  }

  // ---------- создание и редактирование игры ----------

  function renderCreateOptions() {
    els.iconOptions.replaceChildren();
    Object.keys(ROOM_ICONS).forEach((key) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `icon-option${createFormState.icon === key ? ' is-selected' : ''}`;
      button.dataset.icon = key;
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', createFormState.icon === key ? 'true' : 'false');
      button.setAttribute('aria-label', ICON_NAMES[key]);
      button.title = ICON_NAMES[key];
      button.innerHTML = svgIcon(key);
      els.iconOptions.append(button);
    });

    els.colorOptions.replaceChildren();
    Object.entries(ROOM_COLORS).forEach(([key, hex]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `color-option${createFormState.color === key ? ' is-selected' : ''}`;
      button.dataset.color = key;
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', createFormState.color === key ? 'true' : 'false');
      button.setAttribute('aria-label', COLOR_NAMES[key]);
      button.title = COLOR_NAMES[key];
      button.style.setProperty('--swatch', hex);
      els.colorOptions.append(button);
    });
  }

  els.iconOptions.addEventListener('click', (event) => {
    const button = event.target.closest('[data-icon]');
    if (!button) return;
    createFormState.icon = button.dataset.icon;
    renderCreateOptions();
  });

  els.colorOptions.addEventListener('click', (event) => {
    const button = event.target.closest('[data-color]');
    if (!button) return;
    createFormState.color = button.dataset.color;
    renderCreateOptions();
  });

  function enterCreateView(editRoom) {
    editingRoomId = editRoom ? editRoom.id : null;
    if (editRoom) {
      els.createTitle.textContent = 'Редактировать игру';
      els.createSubtitle.textContent = 'Название, иконка, цвет и лимит игроков';
      els.createSubmit.textContent = 'Сохранить изменения';
      els.roomNameInput.value = editRoom.name;
      els.maxPlayersInput.value = String(editRoom.maxPlayers);
      createFormState.icon = editRoom.icon;
      createFormState.color = editRoom.color;
    } else {
      els.createTitle.textContent = 'Новая игра';
      els.createSubtitle.textContent = 'Название, иконка, цвет и лимит игроков';
      els.createSubmit.textContent = 'Создать игру';
      els.roomNameInput.value = '';
      els.maxPlayersInput.value = String(DEFAULT_MAX_PLAYERS);
      createFormState.icon = 'ball';
      createFormState.color = 'green';
    }
    renderCreateOptions();
    showView('create');
    finishSplash();
  }

  async function openEditView(id) {
    try {
      const index = normalizeIndex(await readRaw(ROOMS_KEY));
      if (location.hash !== `#/edit/${id}`) return;
      const room = index.rooms.find((r) => r.id === id);
      if (!room) {
        showToast('Игра не найдена');
        location.hash = '';
        return;
      }
      enterCreateView(room);
    } catch {
      setConnected(false);
      finishSplash();
      showToast('Не удалось загрузить игру. Проверь интернет и попробуй ещё раз.');
      location.hash = '';
    }
  }

  els.createForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = normalizeName(els.roomNameInput.value);
    if (!name) {
      showToast('Впиши название игры');
      els.roomNameInput.focus();
      return;
    }
    let maxPlayers = Math.round(Number(els.maxPlayersInput.value));
    if (!Number.isFinite(maxPlayers)) maxPlayers = DEFAULT_MAX_PLAYERS;
    maxPlayers = Math.min(MAX_PLAYERS_LIMIT, Math.max(MIN_PLAYERS, maxPlayers));

    const isEdit = Boolean(editingRoomId);
    const roomId = isEdit ? editingRoomId : makeRoomId(rooms);
    const room = {
      id: roomId,
      name: name.slice(0, ROOM_NAME_MAX_LENGTH),
      icon: createFormState.icon,
      color: createFormState.color,
      maxPlayers,
    };

    setBtnBusy(els.createSubmit, true, isEdit ? 'Сохраняем…' : 'Создаём…');
    try {
      await mutateRooms((index) => {
        if (isEdit) {
          if (!index.rooms.some((r) => r.id === roomId)) return null;
          return { rooms: index.rooms.map((r) => (r.id === roomId ? room : r)) };
        }
        if (index.rooms.some((r) => r.id === roomId)) return null;
        return { rooms: [...index.rooms, room] };
      });
      setConnected(true);
      if (isEdit) {
        showToast('Игра обновлена');
      } else {
        editingRoomId = null;
        els.roomNameInput.value = '';
        els.maxPlayersInput.value = String(DEFAULT_MAX_PLAYERS);
        createFormState.icon = 'ball';
        createFormState.color = 'green';
        renderCreateOptions();
      }
      location.hash = `/room/${roomId}`;
    } catch {
      showToast(isEdit ? 'Не удалось сохранить игру. Проверь интернет и попробуй ещё раз.' : 'Не удалось создать игру. Проверь интернет и попробуй ещё раз.');
      setConnected(false);
    } finally {
      setBtnBusy(els.createSubmit, false);
    }
  });

  // ---------- игра: шапка, загрузка, рендер ----------

  function renderRoomHeader() {
    if (!currentRoom) return;
    els.roomIcon.style.setProperty('--room-color', ROOM_COLORS[currentRoom.color]);
    els.roomIcon.innerHTML = svgIcon(currentRoom.icon);
    els.roomName.textContent = currentRoom.name;
    els.roomMeta.textContent = `до ${currentRoom.maxPlayers} игроков`;
    els.editRoomBtn.disabled = false;
    els.deleteRoomBtn.disabled = false;
  }

  function renderRoomLoading() {
    els.drawView.hidden = true;
    els.registrationView.hidden = false;
    els.count.textContent = '0';
    els.countTotal.textContent = '';
    els.progressFill.style.width = '0%';
    els.statusChip.textContent = 'Загрузка';
    els.statusChip.classList.remove('is-ready');
    els.statusChip.classList.add('is-waiting');
    els.statusHint.textContent = 'Загружаем игру…';
    els.roomLoader.hidden = false;
    els.playersList.replaceChildren();
    els.emptyHint.hidden = true;
    els.startBtn.disabled = true;
    els.startNote.textContent = '';
    els.newGameBtn.hidden = true;
    els.editRoomBtn.disabled = true;
    els.deleteRoomBtn.disabled = true;
    els.roomName.textContent = 'Загружаем…';
    els.roomMeta.textContent = '';
    els.roomIcon.innerHTML = '';
    els.roomIcon.style.setProperty('--room-color', '#475569');
    lastPlayersSig = null;
    lastDrawSig = null;
  }

  function render() {
    if (!currentRoom) return;
    const { players, draw } = state;
    els.drawView.hidden = !draw;
    els.registrationView.hidden = Boolean(draw);
    els.newGameBtn.hidden = !(loaded && (players.length > 0 || draw));
    if (draw) renderDraw(draw);
    else renderRegistration(players);
  }

  function renderRegistration(players) {
    const room = currentRoom;
    const count = players.length;
    els.count.textContent = String(count);
    els.countTotal.textContent = ` / ${room.maxPlayers}`;
    els.progressFill.style.width = `${Math.min(100, (count / room.maxPlayers) * 100)}%`;

    if (!loaded) {
      els.statusChip.textContent = 'Загрузка';
      els.statusChip.classList.remove('is-ready');
      els.statusChip.classList.add('is-waiting');
      els.statusHint.textContent = 'Загружаем список игроков…';
      els.startBtn.disabled = true;
      els.startNote.textContent = '';
      els.roomLoader.hidden = false;
      els.playersList.replaceChildren();
      els.emptyHint.hidden = true;
      lastPlayersSig = null;
      return;
    }
    els.roomLoader.hidden = true;

    const ready = count >= MIN_PLAYERS;
    els.statusChip.textContent = ready ? 'Игра состоится' : 'Мало игроков';
    els.statusChip.classList.toggle('is-ready', ready);
    els.statusChip.classList.toggle('is-waiting', !ready);

    const teamCount = count <= MAX_PLAYERS_FOR_TWO_TEAMS ? 2 : 3;

    if (count < MIN_PLAYERS) {
      const need = MIN_PLAYERS - count;
      els.statusHint.textContent = `Для игры нужно минимум ${MIN_PLAYERS} человек — не хватает ещё ${need}.`;
    } else if (teamCount === 2) {
      els.statusHint.textContent = 'Играем в 2 команды.';
    } else {
      els.statusHint.textContent = 'Играем в 3 команды — кто-то будет заходить с лавки.';
    }

    els.startBtn.disabled = !ready;
    if (count < MIN_PLAYERS) {
      els.startNote.textContent = `Кнопка станет активной, когда наберётся ${MIN_PLAYERS} человек.`;
    } else {
      let note = `Разделим на ${teamCount} команды так, чтобы силы были равны.`;
      const gkCount = players.filter((p) => p.goalkeeper).length;
      if (gkCount === 1) {
        note += ' Вратарь будет в одной из команд.';
      } else if (gkCount > 1 && gkCount <= teamCount) {
        note += ' Вратари разойдутся по разным командам.';
      } else if (gkCount > teamCount) {
        note += ' Вратарей больше, чем команд — лишние сыграют как обычные игроки.';
      }
      els.startNote.textContent = note;
    }

    const playersSig = JSON.stringify(players);
    if (playersSig !== lastPlayersSig) {
      lastPlayersSig = playersSig;
      els.playersList.replaceChildren();
      players.forEach((player, index) => {
        els.playersList.append(buildPlayerItem(player, index));
      });
    }

    els.emptyHint.hidden = players.length > 0;
    els.emptyHint.textContent = 'Пока никого нет. Впиши первого!';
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

    const gk = document.createElement('button');
    gk.type = 'button';
    gk.className = `gk-mark${player.goalkeeper ? ' is-active' : ''}`;
    gk.dataset.gk = player.id;
    gk.setAttribute('aria-pressed', player.goalkeeper ? 'true' : 'false');
    gk.setAttribute('aria-label', `Вратарь: ${player.name}`);
    gk.title = player.goalkeeper ? 'Вратарь — нажми, чтобы снять отметку' : 'Отметить как вратаря';
    gk.textContent = 'GK';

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

    li.append(num, name, gk, rating, remove);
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

        const side = document.createElement('div');
        side.className = 'team-player-side';

        if (player.goalkeeper) {
          const gk = document.createElement('span');
          gk.className = 'gk-mark is-active gk-mark--static';
          gk.textContent = 'GK';
          gk.title = 'Вратарь';
          side.append(gk);
        }

        const badge = document.createElement('span');
        badge.className = `rating-badge rating-badge--${player.rating}`;
        badge.textContent = String(player.rating);
        badge.title = `Уровень ${player.rating} из 5`;

        side.append(badge);
        li.append(playerName, side);
        list.append(li);
      }

      card.append(head, list);
      els.teamsList.append(card);
    });
  }

  // ---------- выбор уровня и вратаря в форме ----------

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

  function updateGkToggle() {
    els.gkToggle.classList.toggle('is-active', selectedGoalkeeper);
    els.gkToggle.setAttribute('aria-pressed', selectedGoalkeeper ? 'true' : 'false');
  }

  function resetFormPickers() {
    selectedRating = null;
    selectedGoalkeeper = false;
    updateRatingPicker();
    updateGkToggle();
    els.nameInput.value = '';
  }

  els.ratingOptions.addEventListener('click', (event) => {
    const button = event.target.closest('[data-rating]');
    if (!button) return;
    selectedRating = Number(button.dataset.rating);
    els.ratingOptions.classList.remove('is-invalid');
    updateRatingPicker();
  });

  els.gkToggle.addEventListener('click', () => {
    selectedGoalkeeper = !selectedGoalkeeper;
    updateGkToggle();
  });

  // ---------- действия в игре ----------

  function makeId(existing) {
    let id;
    do {
      id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    } while (existing.some((p) => p.id === id));
    return id;
  }

  function findDuplicate(players, loweredName) {
    return players.some((p) => p.name.toLocaleLowerCase('ru') === loweredName);
  }

  async function runAction(transform, { optimistic = true, busyEl = null, busyLabel = '' } = {}) {
    if (!currentRoom) return;
    const room = currentRoom;
    if (optimistic) {
      const preview = transform(cloneState(state));
      if (preview) {
        state = preview;
        render();
      }
    }
    pendingCount += 1;
    if (busyEl) setBtnBusy(busyEl, true, busyLabel);
    try {
      const next = await enqueue(() => mutateRoomState(room, transform));
      if (currentRoom && currentRoom.id === room.id) {
        state = next;
        setConnected(true);
      }
    } catch {
      showToast('Не удалось сохранить. Проверь интернет и попробуй ещё раз.');
      syncCurrentRoom();
    } finally {
      pendingCount -= 1;
      if (busyEl) setBtnBusy(busyEl, false);
      if (currentRoom && currentRoom.id === room.id) render();
    }
  }

  // ---------- жеребьёвка ----------

  function getTeamSizes(count, teamCount) {
    const base = Math.floor(count / teamCount);
    const extra = count % teamCount;
    return Array.from({ length: teamCount }, (_, t) => base + (t < extra ? 1 : 0));
  }

  // Точный перебор разбиений (игроков не больше 15): минимальная дисперсия
  // сумм уровней с учётом вратарей, среди равных вариантов — случайный
  function buildTeams(players) {
    const n = players.length;
    const teamCount = n <= MAX_PLAYERS_FOR_TWO_TEAMS ? 2 : 3;
    const sizes = getTeamSizes(n, teamCount);
    const ratings = players.map((p) => p.rating);
    const keepers = players.map((p) => (p.goalkeeper ? 1 : 0));
    const gkTotal = keepers.reduce((a, b) => a + b, 0);
    const full = (1 << n) - 1;

    const counts = new Uint8Array(1 << n);
    const sums = new Uint16Array(1 << n);
    const gkCounts = new Uint8Array(1 << n);
    for (let mask = 1; mask <= full; mask += 1) {
      const lsb = mask & -mask;
      const index = 31 - Math.clz32(lsb);
      const prev = mask ^ lsb;
      counts[mask] = counts[prev] + 1;
      sums[mask] = sums[prev] + ratings[index];
      gkCounts[mask] = gkCounts[prev] + keepers[index];
    }
    const total = sums[full];

    // Вратарей не больше, чем команд: не более одного на команду.
    // Вратарей больше, чем команд: в каждой команде хотя бы один, лишние — как обычные игроки.
    function gkValid(masks) {
      if (gkTotal === 0) return true;
      if (gkTotal < teamCount) return masks.every((mask) => gkCounts[mask] <= 1);
      return masks.every((mask) => gkCounts[mask] >= 1);
    }

    let bestCost = Infinity;
    let bestCount = 0;
    let bestMasks = null;

    function consider(masks) {
      if (!gkValid(masks)) return;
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

  // ---------- обработчики формы и списка ----------

  els.addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!currentRoom) return;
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
    if (state.players.length >= currentRoom.maxPlayers) {
      showToast(`Уже ${currentRoom.maxPlayers} человек — список заполнен`);
      return;
    }
    if (selectedRating === null) {
      showToast('Выбери свой уровень от 1 до 5');
      els.ratingOptions.classList.remove('is-invalid');
      void els.ratingOptions.offsetWidth;
      els.ratingOptions.classList.add('is-invalid');
      return;
    }
    const player = {
      id: makeId(state.players),
      name,
      rating: selectedRating,
      goalkeeper: selectedGoalkeeper,
    };
    const maxPlayers = currentRoom.maxPlayers;
    els.nameInput.value = '';
    els.nameInput.focus();
    selectedRating = null;
    selectedGoalkeeper = false;
    updateRatingPicker();
    updateGkToggle();
    runAction((current) => {
      if (current.players.length >= maxPlayers) return null;
      if (findDuplicate(current.players, lowered)) return null;
      return { ...current, players: [...current.players, player], draw: null };
    });
  });

  els.playersList.addEventListener('click', (event) => {
    const gkButton = event.target.closest('[data-gk]');
    if (gkButton) {
      const { gk: id } = gkButton.dataset;
      const player = state.players.find((p) => p.id === id);
      if (!player) return;
      const nextValue = !player.goalkeeper;
      runAction((latest) => {
        const target = latest.players.find((p) => p.id === id);
        if (!target || target.goalkeeper === nextValue) return null;
        return {
          ...latest,
          players: latest.players.map((p) => (p.id === id ? { ...p, goalkeeper: nextValue } : p)),
          draw: null,
        };
      });
      return;
    }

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
    const player = state.players.find((p) => p.id === id);
    if (!player || player.rating === rating) return;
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

  els.startBtn.addEventListener('click', () => {
    if (!currentRoom) return;
    if (state.players.length < MIN_PLAYERS) {
      showToast(`Нужно минимум ${MIN_PLAYERS} человек`);
      return;
    }
    runAction((current) => {
      if (current.players.length < MIN_PLAYERS) return null;
      return { ...current, draw: { teams: buildTeams(current.players) } };
    }, { optimistic: false, busyEl: els.startBtn, busyLabel: 'Делим команды…' });
  });

  els.reshuffleBtn.addEventListener('click', () => {
    runAction((current) => {
      if (current.players.length < MIN_PLAYERS) return null;
      return { ...current, draw: { teams: buildTeams(current.players) } };
    }, { optimistic: false, busyEl: els.reshuffleBtn, busyLabel: 'Перемешиваем…' });
  });

  els.resetDrawBtn.addEventListener('click', () => {
    runAction((current) => {
      if (!current.draw) return null;
      return { ...current, draw: null };
    }, { optimistic: true, busyEl: els.resetDrawBtn, busyLabel: 'Сбрасываем…' });
  });

  els.newGameBtn.addEventListener('click', () => {
    if (!currentRoom) return;
    openModal({
      title: 'Начать новую игру?',
      text: 'Список игроков и составы команд будут очищены — запись на новую игру начнётся с нуля.',
      confirmLabel: 'Да, начать новую',
      busyLabel: 'Очищаем…',
      danger: true,
      action: async () => {
        await runAction((current) => {
          if (current.players.length === 0 && !current.draw) return null;
          return { ...current, players: [], draw: null };
        }, { optimistic: false });
      },
    });
  });

  // ---------- редактирование и удаление игры ----------

  els.editRoomBtn.addEventListener('click', () => {
    if (!currentRoom) return;
    location.hash = `/edit/${currentRoom.id}`;
  });

  els.deleteRoomBtn.addEventListener('click', () => {
    if (!currentRoom) return;
    const room = currentRoom;
    openModal({
      title: `Удалить игру «${room.name}»?`,
      text: 'Игра, список игроков и составы исчезнут. Это действие нельзя отменить.',
      confirmLabel: 'Удалить',
      busyLabel: 'Удаляем…',
      danger: true,
      action: async () => {
        await mutateRooms((index) => {
          if (!index.rooms.some((r) => r.id === room.id)) return null;
          return { rooms: index.rooms.filter((r) => r.id !== room.id) };
        });
        await writeRaw(roomStateKey(room.id), '');
        setConnected(true);
        showToast('Игра удалена');
        location.hash = '';
      },
    });
  });

  // ---------- маршрутизация ----------

  async function openRoom(id) {
    showView('room');
    currentRoom = null;
    loaded = false;
    state = emptyState();
    resetFormPickers();
    renderRoomLoading();

    try {
      if (!splashClosed) setSplashProgress(45);
      const index = normalizeIndex(await readRaw(ROOMS_KEY));
      if (location.hash !== `#/room/${id}`) return;
      const room = index.rooms.find((r) => r.id === id);
      if (!room) {
        finishSplash();
        showToast('Игра не найдена');
        location.hash = '';
        return;
      }
      currentRoom = room;
      state = emptyState();
      renderRoomHeader();
      render();
      syncCurrentRoom();
    } catch {
      setConnected(false);
      finishSplash();
    }
  }

  function applyRoute() {
    const hash = location.hash.replace(/^#/, '');
    if (hash === '/new') {
      currentRoom = null;
      enterCreateView(null);
      return;
    }
    const editMatch = hash.match(/^\/edit\/([a-z0-9]+)$/);
    if (editMatch) {
      currentRoom = null;
      openEditView(editMatch[1]);
      return;
    }
    const roomMatch = hash.match(/^\/room\/([a-z0-9]+)$/);
    if (roomMatch) {
      openRoom(roomMatch[1]);
      return;
    }
    currentRoom = null;
    showView('rooms');
    syncRooms();
  }

  els.createRoomBtn.addEventListener('click', () => {
    location.hash = '/new';
  });
  els.backFromCreate.addEventListener('click', () => {
    if (editingRoomId) location.hash = `/room/${editingRoomId}`;
    else location.hash = '';
  });
  els.backToRooms.addEventListener('click', () => {
    location.hash = '';
  });
  els.roomsList.addEventListener('click', (event) => {
    const card = event.target.closest('[data-room]');
    if (!card) return;
    location.hash = `/room/${card.dataset.room}`;
  });

  // ---------- синхронизация ----------

  async function syncCurrentRoom() {
    if (!currentRoom) return;
    const room = currentRoom;
    try {
      const raw = await readRaw(roomStateKey(room.id));
      if (!currentRoom || currentRoom.id !== room.id) return;
      setConnected(true);
      const next = normalizeRoomState(raw);
      const wasLoaded = loaded;
      loaded = true;
      if (!wasLoaded || serializeRoomState(next) !== serializeRoomState(state)) {
        state = next;
        render();
      }
    } catch {
      setConnected(false);
      if (!loaded && currentRoom && currentRoom.id === room.id) {
        loaded = true;
        render();
      }
    } finally {
      finishSplash();
    }
  }

  function tick() {
    if (document.visibilityState !== 'visible') return;
    if (!els.roomView.hidden) {
      if (currentRoom && pendingCount === 0) syncCurrentRoom();
    } else if (!els.roomsView.hidden) {
      syncRooms();
    }
  }

  function startSync() {
    setInterval(tick, POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') tick();
    });
    window.addEventListener('online', tick);
    window.addEventListener('offline', () => setConnected(false));
  }

  // ---------- старт ----------

  function init() {
    renderCreateOptions();
    updateRatingPicker();
    updateGkToggle();
    applyConnectionUI();
    renderRooms();
    setSplashProgress(12);
    window.addEventListener('hashchange', applyRoute);
    applyRoute();
    startSync();
    setTimeout(finishSplash, 7000);
  }

  init();
})();
