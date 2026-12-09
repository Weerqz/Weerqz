(() => {
  'use strict';
  const data = window.CLUTCH_DATA;
  if (!data) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const formatNumber = (value) => new Intl.NumberFormat('ru-RU').format(value);
  let selectedRole = 'all';

  function renderPlayers() {
    const query = ($('#playerSearch').value || '').trim().toLowerCase();
    const sort = $('#sortPlayers').value;
    let players = data.players.filter((player) => {
      const matchesRole = selectedRole === 'all' || player.role === selectedRole;
      const matchesQuery = `${player.name} ${player.real} ${player.team}`.toLowerCase().includes(query);
      return matchesRole && matchesQuery;
    });
    players.sort((a, b) => {
      if (sort === 'kd') return b.kd - a.kd;
      if (sort === 'maps') return b.maps - a.maps;
      if (sort === 'name') return a.name.localeCompare(b.name);
      return b.rating - a.rating;
    });
    $('#playerCount').textContent = String(players.length);
    $('#tableStatus').textContent = `Найдено игроков: ${players.length}. Набор данных: ${data.players.length} записей.`;
    const tbody = $('#playersTableBody');
    if (!players.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Ничего не найдено. Попробуй другое имя или фильтр.</td></tr>';
      return;
    }
    tbody.innerHTML = players.map((player, index) => `
      <tr class="player-row" data-player="${safe(player.name)}" tabindex="0" role="button" aria-label="Открыть профиль ${safe(player.name)}">
        <td class="rank-cell">${String(index + 1).padStart(2, '0')}</td>
        <td><div class="player-cell"><span class="avatar avatar-${player.color}">${safe(player.initials)}</span><span><b>${safe(player.name)}</b><small>${player.country} ${safe(player.real)}</small></span></div></td>
        <td><span class="role-pill role-${player.role}">${safe(player.roleLabel)}</span></td>
        <td class="number-cell">${formatNumber(player.maps)}</td>
        <td class="number-cell ${player.diff >= 0 ? 'positive' : 'negative'}">${player.diff >= 0 ? '+' : ''}${formatNumber(player.diff)}</td>
        <td><strong class="kd-value">${player.kd.toFixed(2)}</strong></td>
        <td><span class="rating-value">${player.rating.toFixed(2)}</span></td>
        <td class="open-cell">↗</td>
      </tr>`).join('');
    $$('.player-row', tbody).forEach((row) => {
      const open = () => openPlayer(row.dataset.player);
      row.addEventListener('click', open);
      row.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
    });
  }

  function renderLegends() {
    $('#legendsGrid').innerHTML = data.legends.map((legend) => `
      <article class="legend-card legend-${legend.color}">
        <div class="legend-card-top"><span class="legend-rank">#${String(legend.rank).padStart(2, '0')}</span><span class="legend-tag">${safe(legend.tag)}</span></div>
        <div class="legend-avatar avatar-${legend.color}">${safe(legend.initials)}</div>
        <div class="legend-name-line"><h3>${safe(legend.name)}</h3><span>${legend.country}</span></div>
        <p class="legend-era">${safe(legend.era)}</p>
        <div class="legend-awards"><div><b>${legend.majors}</b><small>MAJORS</small></div><div><b>${legend.mvps}</b><small>MVP</small></div><div><b>${legend.slams}</b><small>SLAMS</small></div></div>
        <div class="legend-bottom"><span>${safe(legend.top20)}</span><span>TOP 20 HLTV</span></div>
        <p class="legend-desc">${safe(legend.desc)}</p>
      </article>`).join('');
  }

  function renderTeams() {
    $('#teamsGrid').innerHTML = data.teams.map((team) => `
      <a class="team-card team-${team.color}" href="${safe(team.link)}" target="_blank" rel="noopener noreferrer">
        <div class="team-logo">${safe(team.short)}</div><div class="team-info"><b>${safe(team.name)}</b><small>${safe(team.note)}</small><span>${safe(team.tags)}</span></div><span class="team-country">${safe(team.country)}</span><span class="team-arrow">↗</span>
      </a>`).join('');
  }

  function renderEvents() {
    $('#eventsList').innerHTML = data.events.map((event) => `
      <article class="event-row"><div class="event-date">${safe(event.date)}</div><div class="event-info"><span class="event-status status-${event.tone}">${safe(event.status)}</span><h4>${safe(event.name)}</h4><small>${safe(event.place)}</small></div><div class="event-prize"><small>ПРИЗОВОЙ ФОНД</small><b>${safe(event.prize)}</b></div><a class="event-arrow" href="https://www.hltv.org/events" target="_blank" rel="noopener noreferrer" aria-label="Подробнее о турнирах">↗</a></article>`).join('');
  }

  function renderMaps() {
    $('#mapsGrid').innerHTML = data.maps.map((map, index) => `
      <article class="map-card map-${map.palette}"><div class="map-art"><span class="map-code">${safe(map.symbol)}</span><span class="map-grid-lines"></span><span class="map-index">0${index + 1}</span></div><div class="map-info"><b>${safe(map.name)}</b><small>${safe(map.subtitle)}</small><span>${safe(map.style.toUpperCase())}</span></div></article>`).join('');
  }

  function renderMetrics() {
    $('#metricsGrid').innerHTML = data.metrics.map((metric) => `
      <article class="metric-card"><span class="metric-code">${safe(metric.code)}</span><div><h3>${safe(metric.name)}</h3><p>${safe(metric.text)}</p></div><span class="metric-arrow">↗</span></article>`).join('');
  }

  function openPlayer(name) {
    const player = data.players.find((item) => item.name === name);
    if (!player) return;
    $('#modalAvatar').textContent = player.initials;
    $('#modalAvatar').className = `avatar avatar-xl avatar-${player.color}`;
    $('#modalRole').textContent = player.roleLabel.toUpperCase();
    $('#modalPlayerName').textContent = player.name;
    $('#modalTeam').textContent = `${player.country} ${player.real} · ${player.team}`;
    $('#modalStats').innerHTML = [
      ['K/D', player.kd.toFixed(2)], ['Rating 1.0', player.rating.toFixed(2)], ['Карты', formatNumber(player.maps)], ['K-D diff', `${player.diff >= 0 ? '+' : ''}${formatNumber(player.diff)}`]
    ].map(([label, value]) => `<div><small>${label}</small><b>${value}</b></div>`).join('');
    $('#modalBio').textContent = player.bio;
    $('#modalSource').href = player.hltv;
    const modal = $('#playerModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    $('#modalClose').focus();
  }

  function closeModal() {
    const modal = $('#playerModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  $('#playerSearch').addEventListener('input', renderPlayers);
  $('#sortPlayers').addEventListener('change', renderPlayers);
  $('#roleFilters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-role]');
    if (!button) return;
    selectedRole = button.dataset.role;
    $$('.filter-chip').forEach((chip) => chip.classList.toggle('active', chip === button));
    renderPlayers();
  });
  $('#modalClose').addEventListener('click', closeModal);
  $('#playerModal').addEventListener('click', (event) => { if (event.target.id === 'playerModal') closeModal(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });

  const mobileMenu = $('#mobileMenu');
  mobileMenu.addEventListener('click', () => $('#sidebar').classList.toggle('sidebar-open'));
  $$('.nav-link').forEach((link) => link.addEventListener('click', () => {
    $$('.nav-link').forEach((item) => item.classList.toggle('active', item === link));
    $('#sidebar').classList.remove('sidebar-open');
  }));

  renderPlayers();
  renderLegends();
  renderTeams();
  renderEvents();
  renderMaps();
  renderMetrics();
})();
