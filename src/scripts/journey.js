const inventory = [
  {id:'AX-21',name:'상담용 단말기',part:'운영체제',day:28,total:8,limit:5,cost:120,place:'고객 상담실',history:'도입 5년 차 · 메모리 증설 1회',path:'M3 5h26v17H3zM16 22v5M10 27h12M7 17h18'},
  {id:'AX-34',name:'문서 처리 서버',part:'서버 펌웨어',day:65,total:4,limit:3,cost:640,place:'문서 처리실',history:'도입 6년 차 · 저장장치 교체 2회',path:'M4 4h24v10H4zM4 18h24v10H4zM8 9h1m4 0h1M8 23h1m4 0h1'},
  {id:'AX-57',name:'업무용 노트북',part:'장치 드라이버',day:110,total:12,limit:8,cost:150,place:'교육센터',history:'도입 4년 차 · 배터리 교체 1회',path:'M6 6h20v15H6zM6 21l-4 5h28l-4-5M14 24h4'}
];
const steps=['자산 선택','EOS 대응','예산 편성','전자입찰'];
const money=n=>n.toLocaleString('ko-KR')+'만 원';
const btn=(key,label,main=false)=>'<button class="'+(main?'jmain':'jminor')+'" data-do="'+key+'">'+label+'</button>';
const pair=(a,b)=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>';
const rows=(...items)=>'<dl class="jrows">'+items.join('')+'</dl>';
const stat=(a,b)=>'<div><span>'+a+'</span><strong>'+b+'</strong></div>';
const icon=a=>'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+a.path+'"/></svg>';
function init(root){
 const q=s=>root.querySelector(s), body=q('.jbody');
 let step=0,index=0,plan=false,qty=0,applied=false,role='buyer',sent=false,done=false;
 function render(focus=''){
  const a=inventory[index], key=a.id.slice(3), approved=Math.min(qty,a.limit), short=qty-approved;
  const planId='PL-'+key, budgetId='BG-'+key, orderId='PO-'+key;
  const heading=(title,info)=>'<h3>'+title+'</h3><div class="jdesc">'+info+'</div>';
  const actions=(...buttons)=>'<div class="jactions">'+buttons.join('')+'</div>';
  const notice=t=>'<div class="jnotice" role="status">'+t+'</div>';
  const metrics=(...items)=>'<div class="jmetrics">'+items.join('')+'</div>';
  q('[data-title]').textContent=a.name+'　·　'+a.id+(done?'　/　견적 접수':'');
  q('.jsteps').innerHTML=steps.map((name,i)=>'<li '+(i===step?'aria-current="step"':'')+' class="'+(i<step||done?'past':'')+'"><b>'+(i<step||done?'✓':'0'+(i+1))+'</b>'+name+'</li>').join('');
  let html='';
  if(step===0){
   html=heading('어떤 장비부터 교체할까요?','기술지원 종료까지 남은 일수와 장비 이력을 비교한 뒤 한 종류를 선택하세요.')+
    '<div class="jchoices">'+inventory.map((x,i)=>'<button aria-pressed="'+(index===i)+'" data-do="pick'+i+'">'+icon(x)+'<span>D−'+x.day+'</span><strong>'+x.name+'</strong>'+x.part+' · '+x.total+'대</button>').join('')+'</div>'+
    rows(pair('사용 장소',a.place),pair('운영 이력',a.history),pair('지원 종료 대상',a.part+' · '+a.day+'일 남음'))+
    actions(btn('next','EOS 위험 확인 →',true));
  }else if(step===1){
   html=heading('기술지원이 끝나기 전에 무엇을 준비할까요?','운영 담당자가 지원 종료(EOS) 대상의 교체 계획을 등록하면 예산 담당자가 같은 계획을 이어받습니다.')+
    metrics(stat('지원 종료까지',a.day+'일'),stat('대상 장비',a.total+'대'),stat('미등록 계획',plan?'0건':'1건'))+
    rows(pair('운영 담당자',a.place+' · '+a.part),pair('조치 방안','지원 종료 전 교체 · 예산에 따라 분할 구매'),pair('목표 시점','지원 종료 14일 전까지 · 오늘부터 '+(a.day-14)+'일 이내'))+
    (plan?notice(planId+' 등록 완료 · 미등록 1건 → 0건. 예산 신청에서 교체 수량을 정하세요.'):'')+
    actions(btn('back','← 자산 재선택'),plan?btn('next','예산 신청으로 →',true):btn('plan','교체 계획 등록',true));
  }else if(step===2){
   html=heading(applied?'편성액으로 몇 대를 구매할 수 있을까요?':'이번에 몇 대를 신청할까요?',planId+' · '+a.name+' '+a.total+'대 중 교체 수량을 정합니다. 금액은 체험용 가상 예산입니다.')+
    '<div class="jquantity"><label for="jcount">교체 신청 수량</label>'+(applied?'<b>'+qty+'대</b>':'<select id="jcount">'+Array.from({length:a.total},(_,i)=>'<option value="'+(i+1)+'" '+(qty===i+1?'selected':'')+'>'+(i+1)+'대</option>').join('')+'</select>')+'<span>대당 '+money(a.cost)+'</span></div>'+
    metrics(stat('신청액',money(qty*a.cost)),stat(applied?'편성액':'예상 편성액',money(approved*a.cost)),stat('예산 부족',short+'대'))+
    '<div class="jmeter"><div style="width:'+approved/qty*100+'%"></div></div>'+
    rows(pair('편성 한도',money(a.cost*a.limit)),pair('구매 가능',approved+'대 · 전체 중 '+(a.total-approved)+'대는 추가 계획 필요'),pair('집행 내역',applied?budgetId+' · 집행 0원 (발주 전)':'신청 전'))+
    notice((applied?'편성 완료. ':'')+(short?'신청한 '+qty+'대 중 '+short+'대에 필요한 '+money(short*a.cost)+'이 부족합니다. '+approved+'대만 구매 요청에 반영합니다.':'신청한 '+qty+'대 모두 예산 범위에 들어옵니다.'))+
    actions(applied?btn('adjust','수량 다시 정하기'):btn('back','← 조치계획'),applied?btn('next',approved+'대 구매 요청 →',true):btn('apply','예산 신청 및 편성 결과 확인',true));
  }else if(!done){
   const buy=role==='buyer';
   html=heading(buy?'구매 담당자에게 견적이 도착했나요?':'요청받은 수량을 확인하고 견적을 제출하세요.',buy?'구매 담당자와 공급자가 같은 구매 건을 어떻게 확인하는지 살펴보세요.':'가상의 공급자 화면입니다. 제출하면 구매 담당자의 접수 현황이 바뀝니다.')+
    '<div class="jroles" role="group" aria-label="업무 역할"><button data-do="buyer" aria-pressed="'+buy+'">구매 담당자</button><button data-do="vendor" aria-pressed="'+!buy+'">공급자</button></div>'+
    rows(pair('구매 번호',orderId+' · '+budgetId),pair('구매 요청',a.name+' '+approved+'대'),pair(buy?'견적 접수':'견적 제출',sent?(buy?'접수 완료 · 1건':'제출 완료 · 1건'):(buy?'미접수 · 0건':'제출 전')))+
    notice(sent?(buy?'견적 1건이 접수됐습니다. 발주와 예산 집행은 아직 진행되지 않았습니다.':'견적을 제출했습니다. 구매 담당자로 돌아가 접수 결과를 확인하세요.'):(buy?'아직 견적이 없습니다. 공급자로 전환해 같은 구매 건에 견적을 제출하세요.':'구매 요청 수량과 견적 수량이 '+approved+'대로 일치합니다.'))+
    actions(...(sent?[]:[btn('back','← 예산 확인')]),buy?(sent?btn('finish','전체 처리 이력 보기 →',true):btn('vendor','공급자로 전환 →',true)):(sent?btn('buyer','구매 담당자로 돌아가기 →',true):btn('send','가상 견적 제출',true)));
  }else{
   html=heading('견적 접수까지 마쳤습니다','선택한 장비가 조치계획, 예산, 구매 기록에 어떻게 연결됐는지 확인하세요.')+
    rows(pair('자산 '+a.id,a.name+' '+a.total+'대 · '+a.part),pair('계획 '+planId,'지원 종료 전 교체 · '+qty+'대 신청'),pair('예산 '+budgetId,money(qty*a.cost)+' 신청 → '+money(approved*a.cost)+' 편성 · 집행 0원'),pair('구매 '+orderId,approved+'대 요청 · 견적 1건 접수'))+
    notice('다음 업무는 견적 검토와 발주입니다. 장비 교체는 아직 완료되지 않았습니다.'+(a.total>approved?' 나머지 '+(a.total-approved)+'대도 지원 종료 전에 추가 대응이 필요합니다.':''))+
    actions(btn('reset','다른 장비로 다시 체험하기',true));
  }
  body.innerHTML=html;
  if(focus){
   const el=focus==='count'?q('#jcount'):focus.startsWith('pick')?q('[data-do="'+focus+'"]'):body;
   el.focus({preventScroll:true});
   if(el===body) body.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  root.querySelectorAll('[data-mode]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  q('[data-basic]').hidden=b.dataset.mode!=='basic';q('[data-flow]').hidden=!q('[data-basic]').hidden;
 });
 root.addEventListener('change',e=>{if(e.target.id==='jcount'){qty=Number(e.target.value);render('count')}});
 root.addEventListener('click',e=>{
  const k=e.target.closest('[data-do]')?.dataset.do;if(!k)return;
  if(k==='reset'||k.startsWith('pick')||(step===1&&k==='back')){
   index=k==='reset'?0:k==='back'?index:Number(k.slice(4));step=0;plan=applied=sent=done=false;qty=inventory[index].total;role='buyer';
  }else if(k==='plan')plan=true;
  else if(k==='apply'||k==='adjust')applied=k==='apply';
  else if(k==='buyer'||k==='vendor')role=k;
  else if(k==='send')sent=true;
  else if(k==='finish')done=true;
  else if(k==='next'||k==='back'){step+=k==='next'?1:-1;role='buyer'}
  render(k);
 });
 qty=inventory[0].total;render();
}
document.querySelectorAll('.journey').forEach(init);
