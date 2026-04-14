const API_BASE = '';

const COMPETITIONS = {
  2001: 'UEFA Champions League',
  2152: 'Copa Libertadores',
};

let currentCompetitionId = 2001;
let currentMatches = [];

function getSelectedCompetitionId() {
  return parseInt(document.getElementById('competition-filter').value);
}

async function fetchUpcomingMatches(days = 7) {
  try {
    currentCompetitionId = getSelectedCompetitionId();
    const response = await fetch(`${API_BASE}/competitions/${currentCompetitionId}/matches?days=${days}`);
    if (!response.ok) throw new Error('Error al obtener partidos');
    const data = await response.json();
    return data.matches;
  } catch (error) {
    console.error('Error:', error);
    showError('Error al cargar los partidos. Verifica que el backend esté funcionando.');
    return [];
  }
}

async function fetchPrediction(homeTeamId, awayTeamId) {
  try {
    const response = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        homeTeamId,
        awayTeamId,
        isFinal: false,
        isQualified: false,
        hasRecentCoachChange: false,
        leagueId: currentCompetitionId
      })
    });
    if (!response.ok) throw new Error('Error al obtener predicción');
    return await response.json();
  } catch (error) {
    console.error('Prediction error:', error);
    return null;
  }
}

function formatDate(utcDate) {
  const date = new Date(utcDate);
  const options = { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
  return date.toLocaleDateString('es-ES', options);
}

function renderMatches(matches) {
  const container = document.getElementById('matches-container');
  const noMatches = document.getElementById('no-matches');
  const loading = document.getElementById('loading');

  loading.classList.add('hidden');

  if (matches.length === 0) {
    container.innerHTML = '';
    noMatches.classList.remove('hidden');
    return;
  }

  noMatches.classList.add('hidden');
  currentMatches = matches;

  container.innerHTML = matches.map(match => `
    <div class="match-card" data-match='${JSON.stringify(match)}'>
      <div class="match-card-header">
        <span class="league-badge">${match.competition?.name || 'Champions League'}</span>
        <span class="match-date">${formatDate(match.utcDate)}</span>
      </div>
      <div class="match-teams">
        <div class="team-info">
          <img src="${match.homeTeam.crest || '/placeholder.svg'}" alt="${match.homeTeam.name}">
          <div>
            <div class="team-name">${match.homeTeam.name}</div>
            <div class="team-short">${match.homeTeam.shortName || ''}</div>
          </div>
        </div>
        <span class="vs-badge">VS</span>
        <div class="team-info right">
          <img src="${match.awayTeam.crest || '/placeholder.svg'}" alt="${match.awayTeam.name}">
          <div>
            <div class="team-name">${match.awayTeam.name}</div>
            <div class="team-short">${match.awayTeam.shortName || ''}</div>
          </div>
        </div>
      </div>
      <button class="predict-btn">Ver Predicción</button>
    </div>
  `).join('');

  document.querySelectorAll('.match-card').forEach(card => {
    card.addEventListener('click', () => {
      const match = JSON.parse(card.dataset.match);
      showPredictionModal(match);
    });
  });
}

async function showPredictionModal(match) {
  const modal = document.getElementById('prediction-modal');
  
  document.getElementById('modal-home-name').textContent = match.homeTeam.name;
  document.getElementById('modal-away-name').textContent = match.awayTeam.name;
  document.getElementById('modal-home-crest').src = match.homeTeam.crest || '';
  document.getElementById('modal-away-crest').src = match.awayTeam.crest || '';
  document.getElementById('modal-match-date').textContent = formatDate(match.utcDate);
  
  document.getElementById('bar-home-label').textContent = match.homeTeam.shortName || match.homeTeam.name;
  document.getElementById('bar-away-label').textContent = match.awayTeam.shortName || match.awayTeam.name;
  
  document.getElementById('home-prob').textContent = '...';
  document.getElementById('draw-prob').textContent = '...';
  document.getElementById('away-prob').textContent = '...';
  
  document.getElementById('home-bar').style.width = '0%';
  document.getElementById('draw-bar').style.width = '0%';
  document.getElementById('away-bar').style.width = '0%';
  
  document.getElementById('recommended-bet').textContent = 'Cargando...';
  document.getElementById('confidence-badge').textContent = '...';
  document.getElementById('features-list').innerHTML = '<p>Cargando factores...</p>';
  
  modal.classList.remove('hidden');
  
  const prediction = await fetchPrediction(match.homeTeam.id, match.awayTeam.id);
  
  if (prediction) {
    renderPrediction(prediction);
  } else {
    document.getElementById('features-list').innerHTML = '<p style="color: var(--danger)">Error al cargar predicción</p>';
  }
}

function renderPrediction(prediction) {
  document.getElementById('home-prob').textContent = `${(prediction.homeTeamProbability * 100).toFixed(0)}%`;
  document.getElementById('draw-prob').textContent = `${(prediction.drawProbability * 100).toFixed(0)}%`;
  document.getElementById('away-prob').textContent = `${(prediction.awayTeamProbability * 100).toFixed(0)}%`;
  
  document.getElementById('home-bar').style.width = `${prediction.homeTeamProbability * 100}%`;
  document.getElementById('draw-bar').style.width = `${prediction.drawProbability * 100}%`;
  document.getElementById('away-bar').style.width = `${prediction.awayTeamProbability * 100}%`;
  
  const betMap = { 'HOME': 'Local', 'AWAY': 'Visitante', 'DRAW': 'Empate' };
  const betEl = document.getElementById('recommended-bet');
  betEl.textContent = prediction.recommendedBet ? betMap[prediction.recommendedBet] : 'Sin recomendación';
  
  const confEl = document.getElementById('confidence-badge');
  confEl.textContent = prediction.confidence;
  confEl.className = `badge ${prediction.confidence}`;
  
  const featuresContainer = document.getElementById('features-list');
  if (prediction.features && prediction.features.length > 0) {
    featuresContainer.innerHTML = prediction.features.map(f => `
      <div class="feature-item">
        <span class="feature-name">${f.name}</span>
        <div class="feature-values">
          <span class="home-value">${f.homeValue}</span>
          <span class="away-value">${f.awayValue}</span>
        </div>
      </div>
    `).join('');
  } else {
    featuresContainer.innerHTML = '<p>No hay factores disponibles</p>';
  }
}

function showError(message) {
  const container = document.getElementById('matches-container');
  container.innerHTML = `<p style="color: var(--danger); text-align: center;">${message}</p>`;
  document.getElementById('loading').classList.add('hidden');
}

async function loadMatches() {
  const days = document.getElementById('days-filter').value;
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('matches-container').innerHTML = '';
  document.getElementById('no-matches').classList.add('hidden');
  
  const matches = await fetchUpcomingMatches(parseInt(days));
  renderMatches(matches);
}

document.addEventListener('DOMContentLoaded', () => {
  loadMatches();
  
  document.getElementById('refresh-btn').addEventListener('click', loadMatches);

  document.getElementById('competition-filter').addEventListener('change', loadMatches);
  document.getElementById('days-filter').addEventListener('change', loadMatches);
  
  document.querySelector('.close-modal').addEventListener('click', () => {
    document.getElementById('prediction-modal').classList.add('hidden');
  });
  
  document.getElementById('prediction-modal').addEventListener('click', (e) => {
    if (e.target.id === 'prediction-modal') {
      document.getElementById('prediction-modal').classList.add('hidden');
    }
  });
});