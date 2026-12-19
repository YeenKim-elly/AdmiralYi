
/* Accessible, user-controlled scenes. Original learning logic and exports remain in place. */
(function(){
'use strict';
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const chapters=[
 {id:'story',name:'장군 이야기',scenes:['이야기 1','이야기 2','이야기 3','이야기 4','이야기 5']},
 {id:'ship',name:'거북선 탐험',scenes:['여섯 가지 비밀']},
 {id:'battle',name:'학익진 작전',scenes:['역사적 작전 모형']},
 {id:'quotes',name:'명언 카드',scenes:['명언 1','명언 2','명언 3']},
 {id:'lab',name:'바다 실험실',scenes:['배의 회전','배의 구조','해전 지도','조류 체험']},
 {id:'build',name:'배 만들기',scenes:['부품 조립','균형과 출항','구조 복습']},
 {id:'journal',name:'나의 일기',scenes:['일기 작성','미리보기']},
 {id:'quiz',name:'수군 퀴즈',scenes:['퀴즈']}
];
const icons={menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',prev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'};
function make(tag,cls,attrs={}){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
 return el;
}
function init(){
 if(document.documentElement.classList.contains('museum-modern'))return;
 const stage=$('#app-stage'), main=stage&&$('main',stage), header=stage&&$('.museum-header',stage), nav=header&&$('.museum-nav',header), tools=header&&$('.museum-tools',header);
 if(!stage||!main||!header||!nav||!tools||typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 if(!chapters.every(c=>$('#panel-'+c.id)&&$('.nav-tab[data-tab="'+c.id+'"]',nav)))return;
 // Existing deferred scripts populate these nodes before this script's DOMContentLoaded callback.
 if(!$('#timeline-list .timeline-item')||!$('#panel-quotes .quote-unit')||!$('#sl-view-turn')||!$('#panel-build .build-layout')||!$('#journal-form'))return;
 const panels=Object.fromEntries(chapters.map(c=>[c.id,$('#panel-'+c.id)]));
 const scenes=Object.fromEntries(chapters.map(c=>[c.id,0]));
 let chapter='story', suppress=false, restoreFocus=null;
 const storyButtons=$$('#timeline-list .timeline-item'), quoteUnits=$$('#panel-quotes .quote-unit');
 chapters[0].scenes=storyButtons.map((_,i)=>'이야기 '+(i+1));
 chapters[3].scenes=quoteUnits.map((_,i)=>'명언 '+(i+1));
 function top(){main.scrollTop=0;}
 function mark(element,name){if(element)element.classList.add(name);}
 const story=panels.story, ship=panels.ship, battle=panels.battle;
 mark(story.children[0],'yi-story-sidebar');mark(story.children[1],'yi-story-card');
 const storyCard=story.children[1];
 mark(storyCard.children[0],'yi-story-overview');mark(storyCard.children[1],'yi-story-text');
 const vocab=$('#story-vocab-grid').parentElement, source=$('.museum-source-note',storyCard);
 mark(vocab,'yi-story-vocab');if(source)storyCard.append(source);
 mark(ship.children[0],'yi-visual-card');mark(ship.children[1],'yi-detail-column');
 mark(battle.children[0],'yi-visual-card');mark(battle.children[1],'yi-detail-column');
 mark($('#hakikjin-svg').parentElement,'yi-battle-stage');
 mark(battle.children[1].children[0],'yi-battle-controls');mark(battle.children[1].children[1],'yi-battle-info');
 // Make the compact timeline understandable to keyboard and screen-reader users.
 storyButtons.forEach((btn,i)=>{btn.setAttribute('aria-label','이야기 '+(i+1)+' · '+btn.textContent.trim().replace(/\s+/g,' '));});
 const menu=make('button','yi-menu-toggle',{type:'button','aria-haspopup':'dialog','aria-expanded':'false','aria-controls':'yi-menu-dialog'});
 menu.innerHTML=icons.menu+'<span>학습 메뉴</span>';
 header.append(menu);
 const dialog=make('dialog','yi-menu-dialog',{id:'yi-menu-dialog','aria-labelledby':'yi-menu-title'});
 const menuHead=make('div','yi-menu-head');
 menuHead.innerHTML='<div><h2 id="yi-menu-title">역사 탐험관</h2><p>원하는 활동으로 이동하세요.</p></div>';
 const close=make('button','yi-icon-button',{type:'button','aria-label':'학습 메뉴 닫기'});close.innerHTML=icons.close;menuHead.append(close);
 dialog.append(menuHead,nav,tools);stage.append(dialog);
 const full=make('button','yi-icon-button',{type:'button','aria-label':'전체 화면'});full.textContent='전체 화면';
 if(document.fullscreenEnabled&&typeof stage.requestFullscreen==='function'){
  tools.append(full);
  full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen();}catch(e){full.textContent='전체 화면을 사용할 수 없어요';}});
  document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'전체 화면 종료':'전체 화면';});
 }
 function openMenu(){restoreFocus=document.activeElement;menu.setAttribute('aria-expanded','true');dialog.showModal();close.focus();}
 function closeMenu(){if(dialog.open)dialog.close();}
 menu.addEventListener('click',openMenu);close.addEventListener('click',closeMenu);
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeMenu();}});
 dialog.addEventListener('close',()=>{menu.setAttribute('aria-expanded','false');if(restoreFocus&&restoreFocus.isConnected)restoreFocus.focus({preventScroll:true});});
 $$('.nav-tab',nav).forEach((btn,i)=>{const first=btn.firstElementChild; if(first){first.textContent=String(i+1).padStart(2,'0');first.className='yi-menu-number';}const arrow=make('span','yi-menu-arrow',{'aria-hidden':'true'});arrow.textContent='›';btn.append(arrow);btn.addEventListener('click',()=>closeMenu());});
 const footer=make('footer','yi-bottom',{'aria-label':'학습 장면 이동'});
 const prev=make('button','yi-nav-button',{type:'button'}),next=make('button','yi-nav-button',{type:'button'});
 const status=make('div','yi-bottom-status',{'aria-live':'polite'});
 status.innerHTML='<div class="yi-chapter-count"></div><div class="yi-scene-name"></div><span class="yi-progress-track" aria-hidden="true"><i></i></span>';
 footer.append(prev,status,next);stage.append(footer);
 const stripMap={};
 function strip(id,labels,parent,before){
  const row=make('div','yi-scene-strip',{role:'group','aria-label':chapters.find(c=>c.id===id).name+' 세부 활동'});
  labels.forEach((label,i)=>{const btn=make('button','yi-scene-button',{type:'button','aria-pressed':'false'});btn.textContent=label;btn.addEventListener('click',()=>setScene(id,i));row.append(btn);});
  parent.insertBefore(row,before||null);stripMap[id]=row;
 }
 const quotePage=$('.activity-page',panels.quotes);strip('quotes',quoteUnits.map((_,i)=>'카드 '+(i+1)),quotePage,$('.quote-grid',quotePage));
 const labShell=$('.sl-shell',panels.lab), labHead=$('.sl-head',labShell), labTabs=$('.sl-tabs',labHead),turn=$('#sl-view-turn'),map=$('#sl-view-map');
 labTabs.hidden=true;strip('lab',chapters[4].scenes,labShell,turn);
 const labTurnItems=Array.from(turn.children),labMapGrid=$('.sl-map-grid',map),labMapCards=Array.from(labMapGrid.children);
 const builder=$('.activity-page',panels.build),buildLayout=$('.build-layout',builder),workshop=$('.build-workshop',builder),config=$('.build-config',builder),palette=$('.build-palette',workshop),instruction=$('.build-instruction',workshop),buildStatus=$('#build-status'),facts=$('.build-facts',builder),buildSource=$('.activity-source-box',builder);
 strip('build',chapters[5].scenes,builder,buildLayout);
 const journalLayout=$('.journal-layout',panels.journal),journalCards=Array.from(journalLayout.children);
 strip('journal',chapters[6].scenes,panels.journal,journalLayout);
 const quotePrompts=["나에게 아직 남아 있는 기회나 도움은 무엇인가요?","“친구와 힘을 모으고자 해요.”처럼 「-고자 하다」로 문장을 만들어 보세요.","내가 맡은 일을 끝까지 책임졌던 경험을 이야기해 보세요."];
 function storyCurrent(){const n=Number($('#story-step-badge').textContent.trim().split('/')[0]);return Number.isFinite(n)?Math.max(0,Math.min(storyButtons.length-1,n-1)):0;}
 function update(){
  const ci=chapters.findIndex(c=>c.id===chapter),c=chapters[ci],n=scenes[chapter],total=c.scenes.length;
  const quizDone=chapter==='quiz'&&!$('#quiz-result-view').classList.contains('hidden');
  const quizReady=chapter==='quiz'&&!$('#quiz-feedback').classList.contains('hidden')&&!quizDone;
  const quizLabel=chapter==='quiz'?(quizDone?'학습 결과':$('#quiz-counter').textContent.trim()):null;
  const label=chapter==='story'?($('#story-title').textContent.trim()||c.scenes[n]):quizLabel||c.scenes[n];
  $('.yi-chapter-count',status).textContent=String(ci+1).padStart(2,'0')+' / 08 · '+c.name;
  $('.yi-scene-name',status).textContent=(total>1?(n+1)+'/'+total+' · ':'')+label;
  $('.yi-progress-track i',status).style.width=((ci+1)/chapters.length*100)+'%';
  prev.disabled=ci===0&&n===0;
  prev.innerHTML=icons.prev+'<span>'+(n>0?'이전':'이전 활동')+'</span>';
  if(chapter==='quiz'){
   next.disabled=!quizDone&&!quizReady;
   next.innerHTML='<span>'+(quizDone?'학습 목록':$('#quiz-next-btn').textContent.trim().includes('임명장')?'결과 보기':'다음 문제')+'</span>'+icons.next;
  }else{
   next.disabled=false;
   next.innerHTML='<span>'+(n<total-1?'다음':'다음 활동')+'</span>'+icons.next;
  }
  Object.entries(stripMap).forEach(([id,row])=>$$('button',row).forEach((b,i)=>b.setAttribute('aria-pressed',String(scenes[id]===i))));
 }
 function setScene(id,index,{resetScroll=true}={}){
  const c=chapters.find(c=>c.id===id);if(!c)return;
  const n=Math.max(0,Math.min(c.scenes.length-1,index));scenes[id]=n;panels[id].dataset.yiScene=String(n);
  if(id==='story'&&storyCurrent()!==n){suppress=true;storyButtons[n].click();suppress=false;}
  if(id==='quotes'){
   quoteUnits.forEach((el,i)=>el.hidden=i!==n);
   const p=$('#quote-prompt');if(p)p.textContent=quotePrompts[n];
  }
  if(id==='lab'){
   const isTurn=n<2;const target=$('#sl-tab-'+(isTurn?'turn':'map'));
   if(target.getAttribute('aria-selected')!=='true')target.click();
   labTurnItems.forEach(el=>{
    const isHistory=el.classList.contains('sl-history-grid'),isSource=el.classList.contains('sl-source'),isNote=el.id==='sl-assumption-note';
    el.hidden=n===1?!(isHistory||isSource||isNote):isHistory||(el.id==='yi-reflection'&&!el.textContent);
   });
   labMapCards.forEach((el,i)=>el.hidden=i!==(n===2?0:1));
  }
  if(id==='build'){
   buildLayout.hidden=n===2;workshop.hidden=n===2;config.hidden=n!==1;palette.hidden=n!==0;instruction.hidden=n!==0;
   buildStatus.hidden=n===2;facts.hidden=n!==2;buildSource.hidden=n!==2;const assemblyReset=$('.yi-assembly-reset',workshop);if(assemblyReset)assemblyReset.hidden=n!==0;
  }
  if(id==='journal')journalCards.forEach((el,i)=>el.hidden=i!==n);
  if(resetScroll&&chapter===id)top();update();
 }
 function goChapter(id,edge){
  if(!panels[id])return;
  const btn=$('.nav-tab[data-tab="'+id+'"]',nav);if(!btn)return;
  if(edge==='first')scenes[id]=0;
  if(edge==='last')scenes[id]=chapters.find(c=>c.id===id).scenes.length-1;
  btn.click();
  // setTab dispatches yi:chapter-change synchronously.
 }
 function move(delta){
  const ci=chapters.findIndex(c=>c.id===chapter),c=chapters[ci],n=scenes[chapter];
  if(chapter==='quiz'&&delta>0){
   if(!$('#quiz-result-view').classList.contains('hidden'))openMenu();
   else if(!$('#quiz-feedback').classList.contains('hidden')){$('#quiz-next-btn').click();top();update();}
   return;
  }
  if(n+delta>=0&&n+delta<c.scenes.length){setScene(chapter,n+delta);return;}
  const target=chapters[ci+delta];if(target)goChapter(target.id,delta>0?'first':'last');
 }
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 document.addEventListener('yi:chapter-change',e=>{
  const id=e.detail&&e.detail.name;if(!panels[id])return;chapter=id;setScene(id,scenes[id]);
 });
 storyButtons.forEach((btn,i)=>btn.addEventListener('click',()=>{if(suppress)return;scenes.story=i;panels.story.dataset.yiScene=String(i);top();update();}));
 // Quiz feedback is a new state on the same page, never an automatic page transition.
 new MutationObserver(update).observe($('#quiz-feedback'),{attributes:true,attributeFilter:['class']});
 new MutationObserver(update).observe($('#quiz-result-view'),{attributes:true,attributeFilter:['class']});
 new MutationObserver(update).observe($('#quiz-counter'),{childList:true,characterData:true,subtree:true});
 // Predict–observe–explain: choose a hypothesis, run the original model, reflect on its assumptions.
 const prediction=make('fieldset','yi-prediction',{id:'yi-prediction'});
 prediction.innerHTML='<legend>1. 먼저 예측해 보세요</legend><p style="margin:0 0 6px;font-size:13px">지금 설정에서 어느 모형이 더 많이 돌까요?</p><div class="yi-prediction-choices"><label><input type="radio" name="yi-turn-prediction" value="flat">평저형 A</label><label><input type="radio" name="yi-turn-prediction" value="pointed">첨저형 B</label><label><input type="radio" name="yi-turn-prediction" value="same">같아요</label><label><input type="radio" name="yi-turn-prediction" value="unsure">아직 모르겠어요</label></div><p id="yi-prediction-hint" role="status">예측을 고르고 회전 실험을 시작해 보세요.</p>';
 turn.insertBefore(prediction,$('.sl-grid',turn));
 // Keep the newly inserted fieldset in the scene filter.
 labTurnItems.push(prediction);
 const reflection=make('p','',{id:'yi-reflection',role:'status'});reflection.hidden=true;$('#sl-turn-result').after(reflection);labTurnItems.push(reflection);
 const run=$('#sl-turn'),result=$('#sl-turn-result');let pending=null;
 function clearPrediction(){pending=null;reflection.hidden=true;reflection.textContent='';$$('input',prediction).forEach(r=>r.checked=false);$('#yi-prediction-hint').textContent='설정이 바뀌었어요. 다시 예측해 보세요.';}
 $$('input',prediction).forEach(input=>input.addEventListener('change',()=>{$('#yi-prediction-hint').textContent='좋아요. 이제 모형의 회전을 관찰해 보세요.';}));
 run.addEventListener('click',event=>{
  const choice=$('input:checked',prediction);
  if(!choice){event.preventDefault();event.stopImmediatePropagation();$('#yi-prediction-hint').textContent='먼저 예측을 하나 골라 주세요. 모르겠다면 ‘아직 모르겠어요’를 선택해도 돼요.';$('input',prediction).focus({preventScroll:true});return;}
  const a=Number($('#sl-resistance-flat').value),b=Number($('#sl-resistance-pointed').value);
  pending={choice:choice.value,observed:a===b?'same':a<b?'flat':'pointed'};
  reflection.hidden=true;reflection.textContent='';
 },true);
 new MutationObserver(()=>{
  if(!pending||run.disabled)return;
  const current=pending;pending=null;
  const comparison=current.choice==='unsure'?'처음 예상하기 어려웠어도 괜찮아요.':current.choice===current.observed?'예측과 관찰이 같았어요.':'예측과 관찰이 달랐어요.';
  reflection.textContent='3. 설명하기 · '+comparison+' 두 모형의 회전 저항을 같게 하면 왜 결과가 달라지거나 같아질까요? 내 말로 설명해 보세요.';
  reflection.hidden=scenes.lab!==0;
 }).observe(result,{childList:true,characterData:true,subtree:true});
 ['#sl-effort','#sl-resistance-flat','#sl-resistance-pointed'].forEach(id=>$(id).addEventListener('input',clearPrediction));
 $('#sl-turn-reset').addEventListener('click',clearPrediction);
 // Preserve local reset functionality and make it accessible in the assembly scene.
 const resetAssembly=make('button','yi-scene-button yi-assembly-reset',{type:'button'});resetAssembly.textContent='조립 처음부터';resetAssembly.addEventListener('click',()=>$('#build-reset').click());workshop.append(resetAssembly);
 // Set initial scene visibility before enabling the compact stylesheet.
 chapters.forEach(c=>{if(c.id!=='quiz')setScene(c.id,0,{resetScroll:false});});
 resetAssembly.hidden=false;
 document.documentElement.classList.add('museum-modern');update();
}
// Deferred scripts run while readyState is interactive, BEFORE DOMContentLoaded.
// The main story bootstrap populates its timeline in DOMContentLoaded first.
if(document.readyState==='complete')init();
else {
 document.addEventListener('DOMContentLoaded',init,{once:true});
 window.addEventListener('load',init,{once:true});
}
})();
