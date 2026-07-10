let players = JSON.parse(localStorage.getItem('molkkyPlayers') || '[]');
let currentIndex = Number(localStorage.getItem('molkkyCurrentIndex') || 0);
let history = JSON.parse(localStorage.getItem('molkkyHistory') || '[]');

const playerName = document.getElementById('playerName');
const addPlayerBtn = document.getElementById('addPlayerBtn');
const playersEl = document.getElementById('players');
const currentPlayerEl = document.getElementById('currentPlayer');
const winnerEl = document.getElementById('winner');

function save() {
  localStorage.setItem('molkkyPlayers', JSON.stringify(players));
  localStorage.setItem('molkkyCurrentIndex', String(currentIndex));
  localStorage.setItem('molkkyHistory', JSON.stringify(history));
}

function render() {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  playersEl.innerHTML = sorted.map((p, i) => `
    <div class="player">
      <div class="rank">${i + 1}位</div>
      <div class="name">${escapeHtml(p.name)}</div>
      <div class="score">${p.score}</div>
      <button class="delete" onclick="removePlayer('${p.id}')">×</button>
    </div>
  `).join('');

  const winner = players.find(p => p.score === 50);
  if (winner) {
    winnerEl.textContent = `🏆 ${winner.name} さんの勝利！`;
    winnerEl.classList.add('show');
  } else {
    winnerEl.classList.remove('show');
  }

  if (players.length === 0) {
    currentPlayerEl.textContent = 'プレイヤーを追加してください';
  } else {
    if (currentIndex >= players.length) currentIndex = 0;
    currentPlayerEl.textContent = `次の投げ手：${players[currentIndex].name}`;
  }
  save();
}

function escapeHtml(text) {
  return text.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}

function addPlayer() {
  const name = playerName.value.trim();
  if (!name) return alert('名前を入力してください');
  if (players.length >= 8) return alert('プレイヤーは8人までです');
  players.push({ id: crypto.randomUUID(), name, score: 0 });
  playerName.value = '';
  render();
}

function removePlayer(id) {
  players = players.filter(p => p.id !== id);
  if (currentIndex >= players.length) currentIndex = 0;
  history = [];
  render();
}

function addScore(point) {
  if (players.length < 2) return alert('プレイヤーを2人以上追加してください');
  if (players.some(p => p.score === 50)) return alert('試合は終了しています。リセットしてください。');

  history.push({ players: JSON.parse(JSON.stringify(players)), currentIndex });
  const player = players[currentIndex];
  player.score += point;
  if (player.score > 50) player.score = 25;
  currentIndex = (currentIndex + 1) % players.length;
  render();
}

function undo() {
  const last = history.pop();
  if (!last) return alert('戻せる投球がありません');
  players = last.players;
  currentIndex = last.currentIndex;
  render();
}

function resetGame() {
  if (!confirm('試合をリセットしますか？')) return;
  players = players.map(p => ({ ...p, score: 0 }));
  currentIndex = 0;
  history = [];
  render();
}

addPlayerBtn.addEventListener('click', addPlayer);
playerName.addEventListener('keydown', e => { if (e.key === 'Enter') addPlayer(); });
document.querySelectorAll('[data-score]').forEach(btn => {
  btn.addEventListener('click', () => addScore(Number(btn.dataset.score)));
});
document.getElementById('missBtn').addEventListener('click', () => addScore(0));
document.getElementById('undoBtn').addEventListener('click', undo);
document.getElementById('resetBtn').addEventListener('click', resetGame);

render();
