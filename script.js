const KEY='molkkyTournamentAffiliateV1';
const defaultState={players:[],turn:0,started:false,log:[],history:[],winner:null};
let state=load();
let deferredPrompt=null;
const $=id=>document.getElementById(id);
function load(){try{return {...defaultState,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...defaultState}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));}
function render(){renderPlayers();renderTurn();renderRanking();renderHistory();save();}
function addPlayer(){const name=$('playerName').value.trim();if(!name)return alert('名前を入力してください');if(state.players.length>=8)return alert('最大8人までです');state.players.push({name,score:0,throws:0});$('playerName').value='';render();}
function removePlayer(i){if(state.started)return alert('試合中は削除できません');state.players.splice(i,1);render();}
function startGame(){if(state.players.length<2)return alert('2人以上登録してください');state.started=true;state.turn=0;state.winner=null;state.log=[];state.players=state.players.map(p=>({...p,score:0,throws:0}));render();}
function resetAll(){if(confirm('全データをリセットしますか？')){state={...defaultState,history:state.history||[]};render();}}
function current(){return state.players[state.turn%state.players.length];}
function addScore(point){if(!state.started)return alert('試合を開始してください');if(state.winner)return alert('勝者が決まっています。履歴保存かリセットしてください。');point=Number(point);if(Number.isNaN(point)||point<0||point>12)return alert('0〜12点で入力してください');const p=current();const before=p.score;let after=before+point;if(after>50)after=25;p.score=after;p.throws++;state.log.push({player:state.turn%state.players.length,point,before,after,at:new Date().toLocaleString()});if(after===50){state.winner=p.name;state.started=false;}else{state.turn=(state.turn+1)%state.players.length;}$('customScore').value='';render();}
function undo(){const last=state.log.pop();if(!last)return alert('戻せる投球がありません');const p=state.players[last.player];p.score=last.before;p.throws=Math.max(0,p.throws-1);state.turn=last.player;state.winner=null;state.started=true;render();}
function ranking(){return [...state.players].sort((a,b)=>b.score-a.score||a.throws-b.throws||a.name.localeCompare(b.name));}
function saveHistory(){if(!state.players.length)return alert('保存する試合がありません');state.history.unshift({date:new Date().toLocaleString(),winner:state.winner||'未確定',players:ranking().map(p=>({name:p.name,score:p.score,throws:p.throws}))});state.history=state.history.slice(0,50);render();alert('試合履歴に保存しました');}
function exportCsv(){const rows=[['date','winner','rank','name','score','throws']];state.history.forEach(h=>h.players.forEach((p,i)=>rows.push([h.date,h.winner,i+1,p.name,p.score,p.throws])));const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='molkky-history.csv';a.click();}
function clearHistory(){if(confirm('履歴を削除しますか？')){state.history=[];render();}}
function renderPlayers(){const box=$('playerList');box.innerHTML='';state.players.forEach((p,i)=>{const el=document.createElement('span');el.className='chip';el.innerHTML=`${p.name}<button onclick="removePlayer(${i})">×</button>`;box.appendChild(el);});}
function renderTurn(){const cp=$('currentPlayer'),help=$('turnHelp'),win=$('winnerBox');if(state.winner){cp.textContent='試合終了';win.textContent=`🏆 優勝：${state.winner}`;win.classList.remove('hidden');help.textContent='試合履歴に保存できます。';return;}win.classList.add('hidden');if(state.started&&current()){cp.textContent=current().name;help.textContent=`現在 ${current().score} 点。次の得点を入力してください。`;}else{cp.textContent='未開始';help.textContent='2〜8人を登録して試合開始してください。';}}
function renderRanking(){const box=$('rankingTable');box.innerHTML='';ranking().forEach((p,i)=>{const row=document.createElement('div');row.className='rankRow';row.innerHTML=`<span>${i+1}</span><strong>${p.name}</strong><span>${p.score}点</span><span>${p.throws}投</span>`;box.appendChild(row);});}
function renderHistory(){const box=$('historyList');box.innerHTML='';if(!state.history.length){box.innerHTML='<p class="muted">履歴はまだありません。</p>';return;}state.history.forEach(h=>{const div=document.createElement('div');div.className='historyItem';div.style.gridTemplateColumns='1fr';div.innerHTML=`<strong>${h.date}　🏆 ${h.winner}</strong><small>${h.players.map((p,i)=>`${i+1}位 ${p.name}:${p.score}点`).join(' / ')}</small>`;box.appendChild(div);});}
function initSkittles(){const grid=$('skittleGrid');for(let i=1;i<=12;i++){const b=document.createElement('button');b.className='skittle';b.textContent=i;b.onclick=()=>addScore(i);grid.appendChild(b);}}
function addAnalytics(){
  // Google Analyticsを使う場合は、G-XXXXXXXXXXを自分の測定IDに変更してください。
  const GA_ID='';
  if(!GA_ID)return;
  const s=document.createElement('script');s.async=true;s.src=`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config',GA_ID);
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').classList.remove('hidden');});
$('installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;}};
$('addPlayerBtn').onclick=addPlayer;$('startBtn').onclick=startGame;$('resetBtn').onclick=resetAll;$('addScoreBtn').onclick=()=>addScore($('customScore').value);$('undoBtn').onclick=undo;$('saveHistoryBtn').onclick=saveHistory;$('exportCsvBtn').onclick=exportCsv;$('clearHistoryBtn').onclick=clearHistory;
$('playerName').addEventListener('keydown',e=>{if(e.key==='Enter')addPlayer();});
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});}initSkittles();addAnalytics();render();
