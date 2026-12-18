const $=s=>document.querySelector(s),stage=$('#stage');
let T=[],cur=0;const best={};
const clr=()=>{T.forEach(t=>{clearInterval(t);clearTimeout(t)});T=[]};
const iv=(f,m)=>{const t=setInterval(f,m);T.push(t);return t};
const to=(f,m)=>{const t=setTimeout(f,m);T.push(t);return t};
const h=x=>stage.innerHTML=x;
let sd=1;const rnd=n=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296*n|0};
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function retry(){stage.insertAdjacentHTML('beforeend','<div class="res"><button class="btn" onclick="start()">もう一回</button></div>')}
function end(k,v,u,low){if(O.on){O.u=u;send({t:'score',v,low:low?1:0});stage.insertAdjacentHTML('beforeend','<div class="res"><div id="rk">相手を待っています…</div></div>');return}const b=best[k],nb=b==null||(low?v<b:v>b);if(nb)best[k]=v;
stage.insertAdjacentHTML('beforeend',`<div class="res"><b>${v}${u}</b><span>${nb?'ベスト更新！':'ベスト '+best[k]+u}</span><button class="btn" onclick="start()">もう一回</button></div>`)}
let CW,CH;
const cv=(W,H,x='')=>{CW=W;CH=H;h(`<p class="hud"><span id="a">0</span><span id="b"></span></p><canvas id="cv" width="${W}" height="${H}" style="display:block;margin:0 auto;max-width:100%;height:auto;border:4px solid #f4f4f4;box-shadow:4px 4px 0 #000;touch-action:none"></canvas>${x}`);return $('#cv').getContext('2d')};
const fr=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const bg=g=>fr(g,'#1a1c2c',0,0,CW,CH);
const hud=(a,b)=>{if(a!=null)$('#a').textContent=a;if(b!=null)$('#b').textContent=b};
const done=(n,v,u,low)=>{clr();document.onkeydown=null;end(n,v,u,low)};
const tap=f=>{$('#cv').onpointerdown=e=>{e.preventDefault();f(e)}};
const px=e=>{const r=e.target.getBoundingClientRect();return(e.clientX-r.left)/r.width*CW};
const key=f=>{document.onkeydown=e=>{if(f(e.key))e.preventDefault()}};
const AR={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3};
const swipe=f=>{let sx,sy;const c=$('#cv');c.onpointerdown=e=>{sx=e.clientX;sy=e.clientY};c.onpointerup=e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>20)f(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2))}};
const G=[
{n:'フラッピー',d:'タップで羽ばたいて土管をくぐれ',run(){const g=cv(300,420);let y=200,v=0,x=0;const gp=[...Array(300)].map(()=>80+rnd(220));
const fl=()=>{v=-6};tap(fl);key(k=>k==' '&&(fl(),1));
iv(()=>{v+=.35;y+=v;x+=2.4;const s=x<302?0:((x-302)/170|0)+1;hud(s+'本');bg(g);let d=y<12||y>CH-12;
for(let i=Math.max(0,s-1);i<s+3;i++){const p=300+i*170-x;fr(g,'#12c46f',p,0,50,gp[i]-55);fr(g,'#12c46f',p,gp[i]+55,50,CH);
if(72>p&&48<p+50&&(y-12<gp[i]-55||y+12>gp[i]+55))d=1}
g.fillStyle='#ffe600';g.beginPath();g.arc(60,y,12,0,7);g.fill();if(d)done('フラッピー',s,'本')},16)}},
{n:'スネーク',d:'エサを食べて伸びる。60秒でいくつ食べられる？',run(){const g=cv(300,300);const N=20,C=15;let sn=[[10,10],[9,10],[8,10]],d=1,nd=1,sc=0,f=0,t=60,k=0;
const fp=[...Array(400)].map(()=>[rnd(N),rnd(N)]);let fd=fp[0];
swipe(m=>{if(m!=(d^1))nd=m});key(kk=>{const m=AR[kk];if(m!=null){if(m!=(d^1))nd=m;return 1}});
iv(()=>{if(++f<Math.max(4,8-(sc>>2)))return;f=0;d=nd;const a=sn[0],nx=[a[0]+[-1,1,0,0][d],a[1]+[0,0,-1,1][d]];
if(nx[0]<0||nx[1]<0||nx[0]>=N||nx[1]>=N||sn.some(q=>q[0]==nx[0]&&q[1]==nx[1]))return done('スネーク',sc,'個');
sn.unshift(nx);if(nx[0]==fd[0]&&nx[1]==fd[1]){sc++;do{fd=fp[++k]}while(sn.some(q=>q[0]==fd[0]&&q[1]==fd[1]))}else sn.pop();
bg(g);fr(g,'#ff2e97',fd[0]*C+2,fd[1]*C+2,C-4,C-4);sn.forEach((q,i)=>fr(g,i?'#19f58a':'#fff',q[0]*C+1,q[1]*C+1,C-2,C-2));hud(sc+'個')},16);
iv(()=>{t--;hud(null,'残り'+t);if(t<=0)done('スネーク',sc,'個')},1000)}},
{n:'2048',d:'スワイプで数字を合体。120秒でハイスコア',run(){const g=cv(300,300);const b=Array(16).fill(0);let sc=0,t=120;
const add=()=>{const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(e.length)b[e[rnd(e.length)]]=rnd(10)?2:4};
const col={2:'#00e5ff',4:'#19f58a',8:'#ffe600',16:'#ff9f1c',32:'#ff4d6d',64:'#ff2e97',128:'#b44dff',256:'#4d7bff'};
const draw=()=>{bg(g);b.forEach((v,i)=>{const x=i%4*75,y=(i/4|0)*75;fr(g,v?(col[v]||'#fff'):'#1a1440',x+3,y+3,69,69);
if(v){g.fillStyle='#06131a';g.font='26px DotGothic16,monospace';g.textAlign='center';g.fillText(v,x+37,y+46)}});hud(sc+'点')};
const L=d=>[0,1,2,3].map(i=>[0,1,2,3].map(j=>d==0?i*4+j:d==1?i*4+3-j:d==2?j*4+i:(3-j)*4+i));
const can=()=>b.includes(0)||b.some((v,i)=>(i%4<3&&v==b[i+1])||(i<12&&v==b[i+4]));
const fin=()=>done('2048',sc,'点');
const mv=d=>{let ch=0;L(d).forEach(ix=>{const a=ix.map(i=>b[i]).filter(Boolean),o=[];
for(let k=0;k<a.length;k++){if(a[k]==a[k+1]){o.push(a[k]*2);sc+=a[k]*2;k++}else o.push(a[k])}while(o.length<4)o.push(0);
ix.forEach((i,j)=>{if(b[i]!=o[j]){ch=1;b[i]=o[j]}})});if(ch)add();draw();if(!can())fin()};
add();add();draw();swipe(mv);key(k=>{const m=AR[k];if(m!=null){mv(m);return 1}});
iv(()=>{t--;hud(null,'残り'+t);if(t<=0)fin()},1000)}},
{n:'ブロック崩し',d:'ボールを落とさず壁を崩せ。90秒・ライフ3',run(){const g=cv(300,400);let pp=150,bx=150,by=300,vx=2.6,vy=-3.6,sc=0,life=3,t=90,bk=[];
const fill=()=>{bk=[];for(let r=0;r<5;r++)for(let c=0;c<8;c++)bk.push([c*37+2,r*16+30,1])};fill();
$('#cv').onpointermove=e=>{pp=px(e)};$('#cv').onpointerdown=e=>{pp=px(e)};key(k=>{if(k=='ArrowLeft'){pp-=24;return 1}if(k=='ArrowRight'){pp+=24;return 1}});
iv(()=>{bx+=vx;by+=vy;if(bx<4||bx>296)vx=-vx;if(by<4)vy=Math.abs(vy);
if(by>380&&by<392&&Math.abs(bx-pp)<36&&vy>0){vy=-Math.abs(vy);vx=(bx-pp)/12}
if(by>405){life--;bx=150;by=300;vx=2.6*(rnd(2)?1:-1);vy=-3.6;if(life<=0)return done('ブロック崩し',sc,'点')}
bk.forEach(q=>{if(q[2]&&bx>q[0]&&bx<q[0]+35&&by>q[1]&&by<q[1]+14){q[2]=0;vy=-vy;sc+=10}});if(!bk.some(q=>q[2]))fill();
bg(g);bk.forEach((q,i)=>q[2]&&fr(g,['#ff2e97','#ffe600','#19f58a','#00e5ff','#b44dff'][i/8|0],q[0],q[1],35,14));
fr(g,'#fff',pp-36,386,72,8);g.fillStyle='#fff';g.beginPath();g.arc(bx,by,5,0,7);g.fill();hud(sc+'点 ♥'+life)},16);
iv(()=>{t--;hud(null,'残り'+t);if(t<=0)done('ブロック崩し',sc,'点')},1000)}},
{n:'タワー',d:'タップで積む。ずれた分は削れる。どこまで高く？',run(){const g=cv(300,420);const L=[[90,120]];let cx=0,cw=120,dr=1,sp=2.2,dead=0;
const drop=()=>{if(dead)return;const p=L[L.length-1],o=Math.min(cx+cw,p[0]+p[1])-Math.max(cx,p[0]);if(o<=0){dead=1;return}
const pf=Math.abs(cx-p[0])<5;L.push([pf?p[0]:Math.max(cx,p[0]),pf?p[1]:o]);cw=pf?p[1]:o;sp+=.1;cx=rnd(2)?0:300-cw;dr=cx?-1:1};
tap(drop);key(k=>k==' '&&(drop(),1));
iv(()=>{cx+=sp*dr;if(cx<0){cx=0;dr=1}if(cx+cw>300){cx=300-cw;dr=-1}
const oy=Math.max(0,(L.length-12)*18);bg(g);L.forEach((q,i)=>fr(g,`hsl(${i*25%360} 100% 60%)`,q[0],CH-20-(i+1)*18+oy,q[1],17));
if(!dead)fr(g,'#fff',cx,CH-20-(L.length+1)*18+oy,cw,17);hud(L.length-1+'段');if(dead)done('タワー',L.length-1,'段')},16)}},
{n:'ダッシュ',d:'タップでジャンプ。障害物をよけ続けろ',run(){const g=cv(300,200);let y=170,v=0,x=0;const ob=[];let p=350;
for(let i=0;i<300;i++){ob.push([p,14+rnd(16),20+rnd(28)]);p+=170+rnd(140)}
const jp=()=>{if(y>=169)v=-9.5};tap(jp);key(k=>(k==' '||k=='ArrowUp')&&(jp(),1));
iv(()=>{v+=.6;y=Math.min(170,y+v);if(y>=170)v=0;x+=3+x/2500;const s=x/20|0;bg(g);fr(g,'#3b2f7a',0,170,300,30);let d=0;
ob.forEach(o=>{const ox=o[0]-x;if(ox>-40&&ox<320){fr(g,'#ff2e97',ox,170-o[2],o[1],o[2]);if(ox<54&&ox+o[1]>30&&y>170-o[2])d=1}});
fr(g,'#00e5ff',30,y-28,24,28);hud(s+'m');if(d)done('ダッシュ',s,'m')},16)}},
{n:'シューティング',d:'画面をなぞって移動、弾は自動。60秒で何機撃墜？',run(){const g=cv(300,420);let sx=150,f=0,sc=0,t=60,k=0;const bl=[],en=[],ex=[...Array(300)].map(()=>15+rnd(270));
$('#cv').onpointermove=e=>{sx=px(e)};$('#cv').onpointerdown=e=>{sx=px(e)};key(kk=>{if(kk=='ArrowLeft'){sx-=18;return 1}if(kk=='ArrowRight'){sx+=18;return 1}});
iv(()=>{f++;if(f%12==0)bl.push([sx,380]);if(f%Math.max(14,34-(f/120|0))==0)en.push([ex[k++%300],-10]);
bl.forEach(q=>q[1]-=6);en.forEach(q=>q[1]+=1.4+f/2500);
bl.forEach(q=>en.forEach(w=>{if(!w[2]&&!q[2]&&Math.abs(q[0]-w[0])<14&&Math.abs(q[1]-w[1])<12){w[2]=q[2]=1;sc++}}));
const hit=en.some(w=>!w[2]&&Math.abs(w[0]-sx)<16&&w[1]>372);
bg(g);bl.forEach(q=>!q[2]&&fr(g,'#ffe600',q[0]-1,q[1],3,10));en.forEach(w=>!w[2]&&fr(g,'#ff2e97',w[0]-10,w[1]-8,20,16));fr(g,'#00e5ff',sx-12,384,24,14);hud(sc+'機');
for(const a of[bl,en])for(let i=a.length-1;i>=0;i--)if(a[i][2]||a[i][1]<-20||a[i][1]>440)a.splice(i,1);
if(hit)done('シューティング',sc,'機')},16);
iv(()=>{t--;hud(null,'残り'+t);if(t<=0)done('シューティング',sc,'機')},1000)}},
{n:'スライドパズル',d:'1〜15を順番に並べる。早いほど勝ち（上限150秒）',run(){const b=[...Array(15)].map((_,i)=>i+1).concat(0);let z=15,pr=-1,t0=0;
for(let i=0;i<60;i++){const nb=[];[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const x=z%4+dx,y=(z/4|0)+dy;if(x>=0&&x<4&&y>=0&&y<4&&y*4+x!=pr)nb.push(y*4+x)});
const m=nb[rnd(nb.length)];b[z]=b[m];b[m]=0;pr=z;z=m}
h('<p class="hud"><span id="a">0.0秒</span><span></span></p><div class="grid g4" id="pz"></div>');
const ok=()=>b.every((v,i)=>v==(i+1)%16);
const fin=ti=>{const s=ti?150+b.filter((v,i)=>v!=(i+1)%16).length:(performance.now()-t0)/1000;done('スライドパズル',+s.toFixed(1),'秒',1)};
const draw=()=>{$('#pz').innerHTML=b.map((v,i)=>`<button class="cell" data-i="${i}" style="${v?'':'visibility:hidden'}">${v||''}</button>`).join('');
stage.querySelectorAll('[data-i]').forEach(c=>c.onclick=()=>pick(+c.dataset.i))};
const pick=i=>{const q=b.indexOf(0);if(Math.abs(i%4-q%4)+Math.abs((i/4|0)-(q/4|0))!=1)return;if(!t0)t0=performance.now();b[q]=b[i];b[i]=0;draw();if(ok())fin(0)};
draw();iv(()=>{if(t0){const s=(performance.now()-t0)/1000;$('#a').textContent=s.toFixed(1)+'秒';if(s>=150)fin(1)}},100)}},
{n:'リズム記憶',d:'光った順番を覚えて繰り返す。長く続けた人の勝ち',run(){const C=['#ff4d6d','#4dabff','#2dff8a','#ffe600'];const sq=[...Array(80)].map(()=>rnd(4));let n=1,i=0,lock=1;
h(`<p class="hud"><span id="a">ラウンド 1</span><span id="b"></span></p><div class="grid g2">${C.map((c,j)=>`<button class="cell" data-i="${j}" style="aspect-ratio:1.4;border-color:${c};box-shadow:3px 3px 0 #000"></button>`).join('')}</div>`);
const pd=[...stage.querySelectorAll('[data-i]')];
const fl=(j,m)=>{pd[j].style.background=C[j];to(()=>pd[j].style.background='',m)};
const play=()=>{lock=1;i=0;$('#b').textContent='見て…';sq.slice(0,n).forEach((j,k)=>to(()=>fl(j,400),600+k*700));to(()=>{lock=0;$('#b').textContent='あなたの番'},600+n*700)};
pd.forEach((c,j)=>c.onclick=()=>{if(lock)return;fl(j,150);if(j!=sq[i])return done('リズム記憶',n-1,'ラウンド');i++;if(i==n){n++;$('#a').textContent='ラウンド '+n;lock=1;to(play,600)}});
play()}},
{n:'テトリス',d:'90秒でハイスコア。全員が同じミノの順番です',run(){
const W=10,H=20,S=24,P=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]]];
const K=['#00e5ff','#ffe600','#b44dff','#2dff8a','#ff4d6d','#4d7bff','#ff9f1c'];
const bag=[];for(let i=0;i<60;i++)bag.push(...shuf([0,1,2,3,4,5,6]));
const b=Array.from({length:H},()=>Array(W).fill(-1));let n=0,sc=0,t=90,over=0,cp;
h(`<p class="hud"><span id="a">スコア 0</span><span id="b">残り90</span></p><canvas id="cv" width="240" height="480" style="display:block;margin:0 auto;height:min(52vh,480px);aspect-ratio:1/2;border:4px solid #f4f4f4;box-shadow:4px 4px 0 #000"></canvas><div class="row pad"><button class="btn" data-k="l">◀</button><button class="btn" data-k="r">▶</button><button class="btn" data-k="t">↻</button><button class="btn" data-k="d">▼</button><button class="btn" data-k="h">⤓</button></div><p class="note">キーボード：←→ 移動 / ↑ 回転 / ↓ 落下 / Space 一気に落とす</p>`);
const g=$('#cv').getContext('2d');
const cell=(x,y,c)=>{g.fillStyle=K[c];g.fillRect(x*S+1,y*S+1,S-2,S-2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x*S+1,y*S+1,S-2,4)};
const draw=()=>{g.fillStyle='#1a1c2c';g.fillRect(0,0,W*S,H*S);g.strokeStyle='rgba(255,255,255,.05)';
for(let i=1;i<W;i++){g.beginPath();g.moveTo(i*S,0);g.lineTo(i*S,H*S);g.stroke()}
b.forEach((r,y)=>r.forEach((v,x)=>v>=0&&cell(x,y,v)));
if(!over)cp.m.forEach((r,j)=>r.forEach((v,i)=>v&&cell(cp.x+i,cp.y+j,cp.id)));
$('#a').textContent='スコア '+sc};
const hit=(m,x,y)=>m.some((r,j)=>r.some((v,i)=>v&&(x+i<0||x+i>=W||y+j>=H||(y+j>=0&&b[y+j][x+i]>=0))));
const fin=()=>{if(over)return;over=1;clr();document.onkeydown=null;draw();end('テトリス',sc,'点')};
const spawn=()=>{const id=bag[n++];cp={id,m:P[id],x:(W-P[id][0].length)>>1,y:0};if(hit(cp.m,cp.x,cp.y))fin()};
const lock=()=>{cp.m.forEach((r,j)=>r.forEach((v,i)=>{if(v)b[cp.y+j][cp.x+i]=cp.id}));
let c=0;for(let y=H-1;y>=0;y--)if(b[y].every(v=>v>=0)){b.splice(y,1);b.unshift(Array(W).fill(-1));c++;y++}
sc+=[0,100,300,500,800][c];spawn()};
const mv=(dx,dy)=>{if(over||hit(cp.m,cp.x+dx,cp.y+dy))return 0;cp.x+=dx;cp.y+=dy;return 1};
const step=man=>{if(over)return;if(!mv(0,1))lock();else if(man)sc++;draw()};
const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
const A={l:()=>{mv(-1,0);draw()},r:()=>{mv(1,0);draw()},d:()=>step(1),
t:()=>{if(over)return;const m=rot(cp.m);for(const dx of[0,-1,1,-2,2])if(!hit(m,cp.x+dx,cp.y)){cp.m=m;cp.x+=dx;break}draw()},
h:()=>{if(over)return;let d=0;while(mv(0,1))d++;sc+=d*2;lock();draw()}};
document.onkeydown=e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'t',ArrowDown:'d',' ':'h'}[e.key];if(k){e.preventDefault();A[k]()}};
stage.querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k;let id;const stop=()=>clearInterval(id);
el.onpointerdown=e=>{e.preventDefault();A[k]();if('lrd'.includes(k))id=setInterval(A[k],120)};
['onpointerup','onpointerleave','onpointercancel'].forEach(ev=>el[ev]=stop)});
spawn();draw();
const tick=()=>{if(over)return;step(0);to(tick,Math.max(120,500-(90-t)*4))};to(tick,500);
iv(()=>{t--;$('#b').textContent='残り'+t;if(t<=0)fin()},1000)}},
];
function start(i,seed){clr();document.onkeydown=null;if(i!=null)cur=i;sd=seed??(Math.random()*1e9|0);
document.querySelectorAll('#nav button').forEach((b,j)=>b.classList.toggle('on',j==cur));
$('#d').innerHTML=`${cur+1}. ${G[cur].n}<small>${G[cur].d}</small>`;G[cur].run()}
const O={on:false,ws:null,u:'',name:''};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const send=o=>O.ws&&O.ws.readyState==1&&O.ws.send(JSON.stringify(o));
function showMatchScreen(active){
  document.querySelector('main > h1').style.display=active?'none':'';
  document.querySelectorAll('main > .sub').forEach(el=>el.style.display=active?'none':'');
  $('#on').style.display=active?'none':'';
  $('#nav').style.display=active?'none':'';
  $('#d').style.display=active?'none':'';
}
function returnLobby(){
  O.on=false;
  showMatchScreen(false);
  $('#st').textContent=`累計ポイント：${O.points||0}pt　次の相手を探せます。`;
  h('<div class="vs">次の対戦を始めよう！</div><p class="note">名前を確認して「対戦相手を探す」を押してください。</p>');
  window.scrollTo({top:0,behavior:'smooth'});
}
function begin(d){O.on=true;cur=d.g|0;showMatchScreen(true);
document.querySelectorAll('#nav button').forEach((b,j)=>b.classList.toggle('on',j==cur));
$('#d').innerHTML=`${cur+1}. ${G[cur].n}<small>${G[cur].d}</small>`;
clr();h(`<div class="vs">3秒後に開始…<br>${G[cur].n}</div>`);to(()=>start(cur,d.seed|0),3000)}
function result(d){
  O.on=false;O.points=Number(d.points)||0;
  const won=d.tie?'引き分け':d.me?'あなたの勝ち！':'あなたの負け';
  const gain=Number(d.gain)||0;
  h(`<div class="vs">RESULT</div><div class="res"><b>${won}</b>${d.a.map(x=>`<span>${esc(x.n)}　${+x.v}${O.u}</span>`).join('')}<span>今回の獲得ポイント：+${gain}pt</span><span>累計ポイント：${O.points}pt</span><button class="btn" id="back-lobby">マッチング画面に戻る</button></div>`);
  $('#back-lobby').onclick=returnLobby;
}
$('#jn').onclick=()=>{
  const st=$('#st');O.name=$('#nm').value.trim()||'名無し';
  const code=$('#rc').value.trim().toLowerCase().replace(/[^a-z0-9_.-]/g,'');
  const joinMessage={t:'join',name:O.name,code};
  const attach=ws=>{
    O.ws=ws;
    ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}
      if(d.t=='wait'){O.points=Number(d.points)||O.points||0;st.textContent=(code?`部屋「${code}」で相手を待っています…`:'対戦相手を探しています…')+`（${O.points}pt）`;}
      else if(d.t=='start'){O.points=Number(d.points)||O.points||0;st.textContent='対戦中：相手は '+d.opp;begin(d)}
      else if(d.t=='result')result(d);
      else if(d.t=='left'){O.on=false;showMatchScreen(false);st.textContent='相手が退出しました。もう一度探してください。'}
    };
    ws.onerror=()=>st.textContent='サーバーに接続できません';
    ws.onclose=()=>{if(O.ws===ws)O.on=false};
    if(ws.readyState===1)send(joinMessage);else ws.onopen=()=>send(joinMessage);
  };
  if(O.ws&&O.ws.readyState===1){st.textContent='対戦相手を探しています…';send(joinMessage);}
  else {
    st.textContent='サーバーに接続中…';
    let ws;try{ws=new WebSocket(location.origin.replace(/^http/,'ws'));}catch(e){st.textContent='サーバーに接続できません';return;}
    attach(ws);
  }
};
$('#nav').innerHTML=G.map((g,i)=>`<button onclick="O.on=false;start(${i})">${g.n}</button>`).join('');
$('#game-start').onclick=()=>{$('#title-screen').style.display='none';start(0)};
