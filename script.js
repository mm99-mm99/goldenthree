const prizes = [
  { amount: '4.888', rate: 5 },
  { amount: '6.888', rate: 5 },
  { amount: '8.888', rate: 25 },
  { amount: '9.888', rate: 25 },
  { amount: '10.888', rate: 10 },
  { amount: '12.888', rate: 10 },
  { amount: '13.888', rate: 8 },
  { amount: '14.888', rate: 6 },
  { amount: '15.888', rate: 3 },
  { amount: '18.888', rate: 3 }
];
const MAX_DAILY = 2;
const LS_KEY = 'mm99_golden_tree_v3_daily';
const DEVICE_KEY = 'mm99_golden_tree_v3_device';
let busy = false;
let deviceId = localStorage.getItem(DEVICE_KEY);
if(!deviceId){ deviceId = 'MM99-' + cryptoRandom(8); localStorage.setItem(DEVICE_KEY, deviceId); }
const $ = s => document.querySelector(s);
const applesEl = $('#apples'), crown = $('#crown'), fallLayer = $('#fallLayer');
$('#deviceId').textContent = deviceId;
function cryptoRandom(n){
  const arr = new Uint8Array(n); crypto.getRandomValues(arr);
  return Array.from(arr).map(x => (x%36).toString(36).toUpperCase()).join('');
}
function vnDateKey(){ return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
function vnTime(){ return new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date()); }
function getData(){
  const today = vnDateKey();
  let data = JSON.parse(localStorage.getItem(LS_KEY)||'{}');
  if(data.date !== today) data = { date: today, draws: [] };
  localStorage.setItem(LS_KEY, JSON.stringify(data));
  return data;
}
function saveData(data){ localStorage.setItem(LS_KEY, JSON.stringify(data)); }
function leftCount(){ return Math.max(0, MAX_DAILY - getData().draws.length); }
function updateInfo(){
  const left = leftCount();
  $('#currentTime').textContent = vnTime();
  $('#verifyCode').textContent = 'VC-' + Math.floor(Date.now()/10000).toString(36).toUpperCase() + '-' + deviceId.slice(-4);
  $('#leftCount').textContent = `${left} / ${MAX_DAILY}`;
  $('#randomBtn').disabled = busy || left <= 0;
}
setInterval(updateInfo,1000); updateInfo();
function pickPrize(){
  let r = Math.random()*100, s=0;
  for(const p of prizes){ s += p.rate; if(r < s) return p.amount; }
  return prizes[prizes.length-1].amount;
}
function renderLeaves(){
  const leaves = [
    [5,34], [9,42], [10,24], [14,51], [16,35], [17,18], [20,61], [23,27], [24,45], [27,12],
    [29,57], [31,33], [34,18], [36,48], [38,66], [41,30], [43,8], [45,52], [47,21], [50,38],
    [52,61], [55,16], [57,43], [60,29], [62,55], [65,9], [67,38], [70,24], [72,59], [75,44],
    [78,28], [81,52], [84,35], [87,45], [89,25], [19,73], [33,76], [49,74], [64,72], [77,69],
    [12,67], [6,53], [91,54], [93,42], [3,48], [96,49]
  ];
  crown.innerHTML = leaves.map((p,i)=>`<i class="leaf" style="left:${p[0]}%;top:${p[1]}%;--r:${(i*37)%160-80}deg;--d:${2+(i%5)*.25}s"></i>`).join('');
}
const applePos = [[17,52],[27,38],[39,48],[52,34],[66,45],[80,36],[22,68],[35,62],[49,68],[62,60],[76,66],[31,22],[46,20],[61,24],[72,52],[14,34],[84,56],[55,51]];
function renderApples(){
  applesEl.innerHTML = applePos.map((p,i)=>`<button class="apple" data-index="${i}" style="left:${p[0]}%;top:${p[1]}%;--d:${1.6+(i%5)*.18}s" aria-label="Chọn táo"></button>`).join('');
  applesEl.querySelectorAll('.apple').forEach(a=>a.addEventListener('click',()=>startDraw(a)));
}
renderLeaves(); renderApples();
$('#randomBtn').addEventListener('click',()=>{
  const available = [...document.querySelectorAll('.apple:not(.used)')];
  if(available.length) startDraw(available[Math.floor(Math.random()*available.length)]);
});
function renderHistory(){
  const data = getData();
  const list = $('#historyList');
  if(!data.draws.length){ list.innerHTML = '<div class="empty">Chưa có lịch sử hôm nay</div>'; return; }
  list.innerHTML = data.draws.map(d=>`<div class="history-item"><span>${d.time}</span><b>${d.amount}</b></div>`).join('');
}
renderHistory();
async function startDraw(apple){
  if(busy) return;
  const data = getData();
  if(data.draws.length >= MAX_DAILY){ updateInfo(); return; }
  busy = true; updateInfo();
  apple.classList.add('used');
  const sceneRect = $('#treeScene').getBoundingClientRect();
  const aRect = apple.getBoundingClientRect();
  const clone = document.createElement('div');
  clone.className = 'falling-apple';
  clone.style.left = (aRect.left - sceneRect.left) + 'px';
  clone.style.top = (aRect.top - sceneRect.top) + 'px';
  const targetX = sceneRect.width/2 - (aRect.left - sceneRect.left) - 21;
  const targetY = sceneRect.height - 105 - (aRect.top - sceneRect.top);
  clone.style.setProperty('--dx', `${targetX}px`);
  clone.style.setProperty('--dy', `${targetY}px`);
  fallLayer.appendChild(clone);
  clone.classList.add('drop');
  await wait(1500);
  clone.classList.add('open');
  await wait(500);
  const amount = pickPrize();
  const record = { amount, time: vnTime(), code: $('#verifyCode').textContent };
  data.draws.push(record); saveData(data);
  $('#winAmount').textContent = amount;
  $('#winTime').textContent = record.time;
  $('#winCode').textContent = record.code;
  $('#resultModal').classList.add('show');
  renderHistory(); updateInfo();
  setTimeout(()=>clone.remove(),700);
}
$('#closeModal').addEventListener('click',()=>{ $('#resultModal').classList.remove('show'); busy=false; updateInfo(); });
function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }
// Mobile shake: triggers a random apple after one normal touch/click has loaded the page.
let lastShake = 0;
window.addEventListener('devicemotion', e=>{
  const a = e.accelerationIncludingGravity; if(!a || busy || leftCount()<=0) return;
  const power = Math.abs(a.x||0)+Math.abs(a.y||0)+Math.abs(a.z||0);
  if(power > 38 && Date.now()-lastShake > 2500){ lastShake = Date.now(); $('#randomBtn').click(); }
});
