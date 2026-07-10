const KEY='molkkyProDataV1';
let data={players:['プレイヤー1','プレイヤー2'],scores:[0,0],throws:[],teams:[],history:[],stats:{},bracket:[]};
function load(){try{data=JSON.parse(localStorage.getItem(KEY))||data}catch(e){}; renderAll();}
function persist(){localStorage.setItem(KEY,JSON.stringify(data));}
function addPlayer(){if(data.players.length>=8)return alert('8人までです');data.players.push('プレイヤー'+(data.players.length+1));data.scores.push(0);renderAll();}
function delPlayer(i){if(data.players.length<=2)return alert('2人以上必要です');data.players.splice(i,1);data.scores.splice(i,1);renderAll();}
function setName(i,v){data.players[i]=v;persist();renderAll();}
function renderPlayers(){players.innerHTML=data.players.map((p,i)=>`<div class="player"><input value="${esc(p)}" onchange="setName(${i},this.value)"><button onclick="delPlayer(${i})">削除</button></div>`).join('');}
function startGame(){data.scores=data.players.map(_=>0);data.throws=[];game.classList.remove('hidden');renderAll();}
function addScore(i,pt){let before=data.scores[i];let after=before+pt;if(after>50)after=25;data.scores[i]=after;data.throws.push({i,pt,before,after,at:new Date().toLocaleString()}); if(after===50){alert(data.players[i]+' が勝利！');recordWin(i)} persist();renderAll();}
function undo(){let t=data.throws.pop();if(!t)return;data.scores[t.i]=t.before;persist();renderAll();}
function saveGame(){data.history.push({date:new Date().toLocaleString(),players:[...data.players],scores:[...data.scores],winner:winnerName()});persist();renderAll();alert('保存しました');}
function finishMatch(){saveGame();}
function winnerName(){let m=Math.max(...data.scores);return data.scores.includes(50)?data.players[data.scores.indexOf(50)]:data.players[data.scores.indexOf(m)];}
function recordWin(i){let n=data.players[i];data.stats[n]=data.stats[n]||{win:0,game:0,total:0};data.stats[n].win++;data.players.forEach((p,idx)=>{data.stats[p]=data.stats[p]||{win:0,game:0,total:0};data.stats[p].game++;data.stats[p].total+=data.scores[idx];});}
function renderScores(){scoreList.innerHTML=data.players.map((p,i)=>`<div class="scoreRow ${data.scores[i]===50?'winner':''}"><b>${esc(p)}</b><span class="score">${data.scores[i]}点</span>${[1,2,3,4,5,6,7,8,9,10,11,12].map(n=>`<button onclick="addScore(${i},${n})">${n}</button>`).join('')}</div>`).join('');}
function addTeam(){data.teams.push({name:'チーム'+(data.teams.length+1),members:''});renderAll();}
function makeTwoVsTwo(){data.teams=[{name:'チームA',members:data.players.slice(0,2).join('・')},{name:'チームB',members:data.players.slice(2,4).join('・')||'プレイヤー3・プレイヤー4'}];renderAll();}
function renderTeams(){teams.innerHTML=data.teams.map((t,i)=>`<div class="team"><input value="${esc(t.name)}" onchange="data.teams[${i}].name=this.value;persist()"><input value="${esc(t.members)}" placeholder="メンバー" onchange="data.teams[${i}].members=this.value;persist()"><button onclick="data.teams.splice(${i},1);renderAll()">削除</button></div>`).join('')||'<small>チーム未作成</small>';}
function makeBracket(){let list=data.teams.length?data.teams.map(t=>t.name):data.players;data.bracket=[];for(let i=0;i<list.length;i+=2)data.bracket.push({a:list[i],b:list[i+1]||'シード',winner:''});persist();renderAll();}
function renderBracket(){bracket.innerHTML=data.bracket.map((m,i)=>`<div class="match"><b>第${i+1}試合</b><span>${esc(m.a)} vs ${esc(m.b)}</span><select onchange="data.bracket[${i}].winner=this.value;persist();renderAll()"><option value="">勝者選択</option><option ${m.winner===m.a?'selected':''}>${esc(m.a)}</option><option ${m.winner===m.b?'selected':''}>${esc(m.b)}</option></select></div>`).join('')||'<small>勝ち上がり表を作成してください。</small>';}
function renderRanking(){let rows=Object.entries(data.stats).map(([n,s])=>({n,...s,avg:s.game?(s.total/s.game).toFixed(1):0,rate:s.game?Math.round(s.win/s.game*100):0})).sort((a,b)=>b.win-a.win);ranking.innerHTML=rows.length?`<table><tr><th>順位</th><th>名前</th><th>勝利</th><th>勝率</th><th>平均得点</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.n)}</td><td>${r.win}</td><td>${r.rate}%</td><td>${r.avg}</td></tr>`).join('')}</table>`:'<small>試合終了後に表示されます。</small>';}
function renderHistory(){history.innerHTML=data.history.slice().reverse().map(h=>`<div class="hist"><b>${h.date}</b> 勝者:${esc(h.winner)} / ${h.players.map((p,i)=>`${esc(p)} ${h.scores[i]}点`).join('、')}</div>`).join('')||'<small>保存された試合はありません。</small>';}
function exportCSV(){let csv='date,winner,players,scores\n'+data.history.map(h=>`"${h.date}","${h.winner}","${h.players.join('|')}","${h.scores.join('|')}"`).join('\n');download('molkky_history.csv',csv,'text/csv');}
function exportJSON(){download('molkky_tournament_data.json',JSON.stringify(data,null,2),'application/json');}
function importJSON(){fileInput.onchange=e=>{let f=e.target.files[0];let r=new FileReader();r.onload=()=>{data=JSON.parse(r.result);persist();renderAll();};r.readAsText(f)};fileInput.click();}
function makeQR(){qr.innerHTML=''; if(window.QRCode)new QRCode(qr,{text:location.href,width:180,height:180});else qr.textContent=location.href;}
function shareTournament(){let text=location.href+'#data='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(data)))));navigator.clipboard?.writeText(text);alert('共有リンクをコピーしました');}
function exportPDF(){let lines=['モルック大会結果',new Date().toLocaleString(),'','ランキング'];Object.entries(data.stats).forEach(([n,s])=>lines.push(`${n} 勝利:${s.win} 試合:${s.game}`));lines.push('','試合履歴');data.history.forEach(h=>lines.push(`${h.date} 勝者:${h.winner}`)); if(window.jspdf){const{jsPDF}=window.jspdf;let doc=new jsPDF();let y=12;lines.forEach(l=>{doc.text(String(l),10,y);y+=8;if(y>280){doc.addPage();y=12}});doc.save('molkky_result.pdf')}else{download('molkky_result.txt',lines.join('\n'),'text/plain')}}
function download(name,body,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();}
function esc(s){return String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));}
function renderAll(){renderPlayers();renderScores();renderTeams();renderBracket();renderRanking();renderHistory();persist();}
if(location.hash.startsWith('#data=')){try{data=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(location.hash.slice(6))))));persist();history.replaceState(null,'',location.pathname)}catch(e){}}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
load();
