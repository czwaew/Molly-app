let players=[],history=[],current=0;const $=id=>document.getElementById(id);
function saveLocal(){localStorage.setItem('molkkyGame',JSON.stringify({players,history,current}));}
function render(){ $('players').innerHTML=players.map((p,i)=>`<div class="player"><b>${p.name}</b><span class="score">${p.score}</span><button onclick="removePlayer(${i})">削除</button></div>`).join('');
 let sorted=[...players].sort((a,b)=>b.score-a.score); $('ranking').innerHTML=sorted.map((p,i)=>`<div class="rank ${p.score==50?'win':''}"><b>${i+1}位 ${p.name}</b><span class="score">${p.score}</span><button onclick="selectPlayer('${p.name}')">選択</button></div>`).join('')||'<p>プレイヤーを追加してください。</p>';
 $('log').innerHTML=history.slice(-12).reverse().map(h=>`<div class="logitem">${h.name}：+${h.point} → ${h.after}${h.bust?'（50点超えで25点）':''}</div>`).join(''); renderTotals(); saveLocal();}
function selectPlayer(name){current=players.findIndex(p=>p.name===name); alert(name+'を選択しました');}
$('addPlayer').onclick=()=>{let n=$('playerName').value.trim(); if(!n)return; if(players.length>=8)return alert('8人までです'); players.push({name:n,score:0,wins:0}); $('playerName').value=''; render();}
function removePlayer(i){players.splice(i,1); render();}
$('startGame').onclick=()=>{if(players.length<2)return alert('2人以上必要です'); players.forEach(p=>p.score=0);history=[];current=0;render();}
$('addScore').onclick=()=>{if(players.length<2)return alert('2人以上登録してください');let point=Number($('points').value); if(isNaN(point)||point<0||point>12)return alert('得点は0〜12');let p=players[current];let before=p.score,after=before+point,bust=false;if(after>50){after=25;bust=true}p.score=after;if(after===50){p.wins=(p.wins||0)+1;saveTotals(p.name);setTimeout(()=>alert('🏆 '+p.name+'さん勝利！'),100)}history.push({idx:current,name:p.name,point,before,after,bust});current=(current+1)%players.length;$('points').value='';render();}
$('undo').onclick=()=>{let h=history.pop(); if(!h)return; players[h.idx].score=h.before; current=h.idx; render();}
$('saveGame').onclick=()=>{saveLocal();alert('保存しました');}
$('loadGame').onclick=()=>{let d=localStorage.getItem('molkkyGame'); if(!d)return alert('保存データなし');({players,history,current}=JSON.parse(d));render();}
$('newGame').onclick=()=>{if(confirm('新規試合にしますか？')){players.forEach(p=>p.score=0);history=[];current=0;render();}}
function saveTotals(name){let t=JSON.parse(localStorage.getItem('molkkyTotals')||'{}');t[name]=(t[name]||0)+1;localStorage.setItem('molkkyTotals',JSON.stringify(t));}
function renderTotals(){let t=JSON.parse(localStorage.getItem('molkkyTotals')||'{}');let rows=Object.entries(t).sort((a,b)=>b[1]-a[1]);$('totalRanking').innerHTML=rows.map((r,i)=>`<div class="rank"><b>${i+1}位 ${r[0]}</b><span>${r[1]}勝</span></div>`).join('')||'<p>まだ勝利記録はありません。</p>';}
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}let d=localStorage.getItem('molkkyGame'); if(d){try{({players,history,current}=JSON.parse(d));}catch(e){}}render();