(()=>{
const $=id=>document.getElementById(id),buttons=[...document.querySelectorAll('[data-mode]')],sliders=[...$('sumInputs').querySelectorAll('input')];
const samples=[[120,250,70,440,110],[850,520,610,925,780]];
const docs=['수수료 면제 규정','여신 심사 지침','감사 보고 절차서','배치 운영 매뉴얼','담보 관리 기준'];
const vectors=[[.98,.06,.02,.11],[.5,.12,.07,.57],[.03,.98,.13,.03],[.02,.09,.99,.02],[.09,.03,.03,.98]];
const queries=[[1,.1,.01,.21],[.04,1,.17,.08],[.01,.12,1,.06],[.15,.06,.03,1]];
const tasks=[['BFV　/　정수 덧셈','세 거래의 합계는 얼마일까요?'],['CKKS　/　가중 평균','평균 잔액을 구해 보세요.'],['CKKS　/　벡터 내적','어떤 문서가 가장 가까울까요?']];
let mode=0,seq=0,workers=[],timeout;
function stop(){seq++;clearTimeout(timeout);workers.forEach(w=>w.terminate());workers=[];$('runhe').disabled=false;$('runhe').textContent='암호 연산 실행 →'}
function clear(){
 stop();$('received').hidden=true;$('emptyhe').hidden=false;
 $('heState').textContent='준비 완료';$('hinthe').textContent='실행하면 암호문과 복호화 결과가 표시됩니다.';
 for(const id of ['cipher0','cipher1','bytes0','bytes1','actualhe','plainhe','rankhe','timings','matchhe'])$(id).textContent='';
 sliders.forEach(s=>s.previousElementSibling.textContent=Number(s.value).toLocaleString('ko-KR')+'만 원');
 $('amounts').textContent=samples[$('sample').selectedIndex].join(' · ')+'만 원';
 $('vectors').textContent='질문 ['+queries[$('question').selectedIndex].join(', ')+']\n'+docs.map((x,i)=>x+' ['+vectors[i].join(', ')+']').join('\n');
}
function select(i){
 mode=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 ['sumInputs','avgInputs','docInputs'].forEach((id,j)=>$(id).hidden=i!==j);
 [$('method').textContent,$('task').textContent]=tasks[i];clear();
}
buttons.forEach((b,i)=>b.onclick=()=>select(i));
[...sliders,$('sample'),$('question')].forEach(x=>x.oninput=clear);
$('clearhe').onclick=()=>{sliders.forEach(s=>s.value=s.defaultValue);$('question').selectedIndex=$('sample').selectedIndex=0;clear()};
function sample(x,i){$('bytes'+i).textContent=x.size.toLocaleString('ko-KR')+' B';$('cipher'+i).textContent=x.hex+'…'}
const top=v=>v.indexOf(Math.max(...v));
function result(expected,m,t){
 const out=m.out;
 if(out.length!==expected.length||!out.every(Number.isFinite))throw Error('decode');
 const delta=Math.max(...out.map((x,i)=>Math.abs(x-expected[i])));
 const ok=mode===0?delta===0:delta<1e-4&&(mode!==2||top(out)===top(expected));
 const label=v=>mode===2?docs[top(v)]:v[0].toLocaleString('ko-KR',{maximumFractionDigits:6})+'만 원';
 $('plainhe').textContent=label(expected);$('actualhe').textContent=label(out);
 $('matchhe').textContent=mode===0?(ok?'세 거래의 합계가 정확히 일치합니다.':'계산 결과가 다릅니다.'):'최대 절대 오차 '+delta.toExponential(2)+(mode===1?'만 원':'')+' · 체험 허용치 0.0001 미만';
 if(mode===2){
  const lines=docs.map((x,i)=>i).sort((a,b)=>out[b]-out[a]);
  $('rankhe').textContent='문서　 /　 일반 점수 → 복호화 점수\n'+lines.map((i,k)=>(k+1)+'. '+docs[i]+'　'+expected[i].toFixed(5)+' → '+out[i].toFixed(5)).join('\n');
 }
 sample(t.input,0);sample(m.output,1);
 $('timings').replaceChildren(...[t.key,t.encrypt,m.ms,m.decrypt].map((ms,i)=>{const el=document.createElement('div');el.textContent=['키 준비','암호화','암호 연산','복호화'][i];const b=document.createElement('strong');b.textContent=ms<0.01?'<0.01 ms':ms.toFixed(2)+' ms';el.append(b);return el}));
 $('heState').textContent=ok?(mode===0?'결과 일치':'허용 오차 내 일치'):'결과 확인 필요';
 $('emptyhe').hidden=true;$('received').hidden=false;stop();
}
$('runhe').onclick=()=>{
 clear();const token=seq;let values,expected,t;
 function fail(){if(seq!==token)return;stop();$('heState').textContent='실행 중단';$('hinthe').textContent='이 환경에서는 실행할 수 없습니다. 최신 Chrome 또는 Edge에서 다시 시도하거나 원리 체험을 이용해 주세요.'}
 try{
  $('runhe').disabled=true;$('runhe').textContent='계산 중…';$('heState').textContent='키 준비 중';$('hinthe').textContent='브라우저가 연산 모듈을 준비하고 있습니다.';
  if(mode===0){values=sliders.map(s=>[Number(s.value)]);expected=[values.reduce((a,x)=>a+x[0],0)]}
  else if(mode===1){const a=samples[$('sample').selectedIndex];values=a.flatMap(x=>[[x],[1/a.length]]);expected=[a.reduce((u,x)=>u+x,0)/a.length]}
  else{const q=queries[$('question').selectedIndex];values=q.flatMap((x,i)=>[docs.map(()=>x),vectors.map(v=>v[i])]);expected=vectors.map(v=>v.reduce((a,x,i)=>a+x*q[i],0))}
  const channel=new MessageChannel();
  timeout=setTimeout(fail,45000);
  for(const role of ['compute','client']){
   const port=role==='compute'?channel.port1:channel.port2;
   const w=new Worker(window.heOffline?.url||'/he7/worker.js',{type:'module'});workers.push(w);
   w.onerror=fail;w.onmessageerror=fail;
   w.onmessage=({data:m})=>{
    if(seq!==token)return;
    if(m.type==='encrypted'){t=m;$('heState').textContent='암호문 연산 중';$('hinthe').textContent='비밀키가 없는 작업자가 암호문을 계산합니다.'}
    else if(m.type==='result'){try{result(expected,m,t)}catch{fail()}}else fail()
   };
   const packet={role,ckks:mode!==0,port,wasm:window.heOffline?.wasm};
   if(role==='client')packet.values=values;
   w.postMessage(packet,[port]);
  }
 }catch{fail()}
};
window.addEventListener('pagehide',clear);select(0);
})();
