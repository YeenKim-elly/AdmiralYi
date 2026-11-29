(function () {
  'use strict';
  const quoteSource = 'https://www.kmowkc.org/front/heritage/detail.do?heritageId=U010&storyId=U010_ST00011&type=story';
  // Original classical passages are in the public domain. Korean display text is a modern learning translation.
  const quotes = [
    {
      label: '남은 힘을 바라보는 말', text: '신에게는 아직 12척의 배가 남아 있습니다.', original: '今臣戰船 尙有十二',
      meaning: '가진 것이 적어도, 남아 있는 힘으로 끝까지 해보겠다는 뜻이에요.',
      words: '<strong>신(臣)</strong> · 신하가 임금 앞에서 자신을 낮춰 부르는 말<br><strong>척</strong> · 배를 세는 단위',
      context: '이분의 「행록」에 전해지는 명량해전 전 보고. 전투 당시 전선은 13척으로 설명돼요.',
      en: 'We still have twelve warships. An earlier report, before the thirteen-ship battle.',
      prompt: '나에게 아직 남아 있는 기회나 도움은 무엇인가요?'
    },
    {
      label: '위기 앞에서 다짐하는 말', text: '죽고자 하면 살고, 살고자 하면 죽는다.', original: '必死則生 必生則死',
      meaning: '전투를 앞두고, 두려움에 물러서기보다 힘을 모아 끝까지 맞서자는 각오를 다진 말이에요.',
      words: '<strong>-고자 하다</strong> · 어떤 일을 하려는 뜻을 나타내요<br><strong>다짐</strong> · 마음먹은 일을 굳게 약속함',
      context: '『난중일기』 1597년 음력 9월 15일. 이순신이 옛 병법의 말을 인용해 장수들에게 한 훈시예요.',
      en: 'A wartime call for resolve, quoting earlier military teaching, not a phrase Yi invented.',
      prompt: '“친구와 힘을 모으고자 해요.”처럼 「-고자 하다」로 문장을 만들어 보세요.'
    },
    {
      label: '끝까지 군사들을 생각한 말', text: '싸움이 급하다. 나의 죽음을 알리지 말라.', original: '戰方急 愼勿言我死',
      meaning: '싸우는 군사들이 갑자기 동요하지 않도록, 마지막 순간에도 전투의 흐름을 걱정한 말이에요.',
      words: '<strong>급하다</strong> · 서둘러 대처해야 할 만큼 긴박하다<br><strong>-지 말라</strong> · 어떤 행동을 하지 않도록 명령하는 표현',
      context: '이분의 「행록」에 전해지는 노량해전의 마지막 말. 『난중일기』에 직접 적은 문장은 아니에요.',
      en: 'His reported final words at Noryang, preserved in Yi Bun’s account.',
      prompt: '내가 맡은 일을 끝까지 책임졌던 경험을 이야기해 보세요.'
    }
  ];

  function initQuotes() {
    const panel = document.getElementById('panel-quotes');
    if (!panel) return;
    panel.innerHTML = `<div class="activity-page custom-scroll">
      <header class="activity-heading"><div><div class="activity-kicker">말 속에 담긴 마음</div><h2>뒤집어 읽는 이순신 명언</h2><p>카드를 누르면 쉬운 풀이와 표현을 만나요.<span class="en-gloss"> Tap a card to turn it over.</span></p></div><span id="quote-progress" class="activity-tag quote-progress" role="status">0 / 3장 읽음</span></header>
      <div class="quote-grid">${quotes.map((q,i) => `<article class="quote-unit">
        <button class="quote-flip" type="button" data-quote="${i}" aria-pressed="false" aria-label="${q.text} 카드 뒤집기">
          <span class="quote-turn"><span class="quote-face quote-front" aria-hidden="false">
            <span class="quote-label">${q.label}</span><span class="quote-text">“${q.text}”</span><span class="quote-original" lang="zh-Hant">${q.original}</span><span class="quote-instruction"><span>쉬운 풀이 보기</span><span aria-hidden="true">↻</span></span>
          </span><span class="quote-face quote-back" aria-hidden="true"><span class="quote-label">이렇게 이해해요</span><span class="quote-meaning">${q.meaning}</span><span class="quote-word">${q.words}</span><span class="quote-instruction"><span>명언 다시 보기</span><span aria-hidden="true">↻</span></span></span></span>
        </button>
        <p class="quote-context">${q.context}<span class="en-gloss-block">${q.en}</span><a href="${quoteSource.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">기록의 출처 보기</a></p>
      </article>`).join('')}</div>
      <div class="quote-practice"><h3>내 말로 바꿔 보기</h3><p id="quote-prompt">${quotes[0].prompt}</p><p>떠오른 생각은 「나의 일기」에 남겨 보세요.</p></div>
      <details class="activity-source-box"><summary>명언을 읽기 전에 알아둘 점</summary><p>앞면은 한문 기록의 뜻을 오늘날 한국어로 옮긴 문장이고, 뒷면은 어린이를 위한 풀이예요. 말한 상황과 기록한 사람을 함께 살펴봐요.</p><p>「죽고자 하면…」은 전투를 앞둔 다짐이에요. 오늘의 생활에서는 무모한 행동보다 준비, 협력, 책임을 생각해 보아요.</p><p><strong>12척과 13척:</strong> 전투 전 보고의 수와 전투 당시의 전선 수를 구분해요. 명량해전은 보통 조선 전선 13척과 일본 전선 133척의 교전으로 설명하지만, 모든 배가 침몰했다는 뜻은 아니에요.</p><p><a href="https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i302300" target="_blank" rel="noopener noreferrer">국사편찬위원회 · 명량해전</a> · <a href="${quoteSource.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">한국국학진흥원 · 이순신 장군의 말</a></p></details>
    </div>`;
    const seen = new Set();
    panel.querySelectorAll('.quote-flip').forEach(button => {
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(open));
        const q = quotes[Number(button.dataset.quote)];
        button.setAttribute('aria-label', open ? `${q.text} 쉬운 풀이: ${q.meaning} 명언 다시 보기` : `${q.text} 카드 뒤집기`);
        button.querySelector('.quote-front').setAttribute('aria-hidden', String(open));
        button.querySelector('.quote-back').setAttribute('aria-hidden', String(!open));
        if (open) seen.add(button.dataset.quote);
        document.getElementById('quote-progress').textContent = `${seen.size} / ${quotes.length}장 읽음`;
        document.getElementById('quote-prompt').textContent = q.prompt;
      });
    });
  }

  const parts = {
    dragon: { title:'용머리', symbol:'🐉', position:'배 앞쪽', function:'임진왜란 기록에는 용머리 입에서 포를 쏘았다고 나와요.' },
    roof: { title:'덮개·쇠못', symbol:'🛡️', position:'배 위쪽', function:'위에 덮개와 쇠못을 두어 적이 올라오는 것을 막으려 했어요. 철판을 씌웠는지는 확실하지 않아요.' },
    oars: { title:'노', symbol:'🚣', position:'배 양옆 아래', function:'사람들이 힘을 맞춰 저어 배를 움직이고 방향을 조절했어요.' },
    cannons: { title:'대포', symbol:'💥', position:'배 옆 포문', function:'여러 방향으로 포를 쏠 수 있도록 배치했어요. 그림 속 개수는 학습용이에요.' }
  };

  function shipDrawing() {
    return `<svg viewBox="0 0 700 400" role="img" aria-label="부품을 조립하는 거북선 모형: 용머리, 덮개와 쇠못, 노, 대포를 놓아 보세요">
      <defs><linearGradient id="build-wood" x2="0" y2="1"><stop stop-color="#b38555"/><stop offset="1" stop-color="#69442e"/></linearGradient><linearGradient id="build-cover" x2="0" y2="1"><stop stop-color="#c5a16b"/><stop offset="1" stop-color="#89613d"/></linearGradient></defs>
      <circle cx="589" cy="72" r="30" fill="#e9ca83" opacity=".5"/><path d="M0 220 Q60 181 145 213 T340 207 T545 210 T700 206 V240 H0Z" fill="#8caaa1" opacity=".35"/>
      <g fill="none" stroke="#aecfd2" opacity=".4" stroke-width="2"><path d="M0 310 Q45 295 90 310 T270 310 T450 310 T630 310 T800 310"/><path d="M-50 350 Q0 335 50 350 T250 350 T450 350 T650 350 T850 350"/></g>
      <g class="build-boat">
        <path d="M170 213 L592 213 L569 275 Q560 292 529 292 H218 Q183 290 172 268Z" fill="url(#build-wood)" stroke="#553821" stroke-width="3"/>
        <path d="M183 239 H581 M196 263 H573 M220 283 H552" stroke="#d2aa74" stroke-width="2" opacity=".55"/>
        <path d="M182 214 Q220 145 380 141 Q544 144 580 214Z" fill="#c1924925" stroke="#9c7f5d" stroke-width="2" stroke-dasharray="7 7"/>
        <g data-drawing="roof" class="build-part-visual"><path d="M181 215 Q212 132 380 132 Q546 135 582 215Z" fill="url(#build-cover)" stroke="#69482f" stroke-width="3"/>
          <g fill="none" stroke="#e4c390" opacity=".65"><path d="M198 192 H564 M216 171 H544 M255 150 H505"/><path d="M275 144 L253 212 M354 134 L348 215 M426 137 L432 215 M494 148 L519 215"/></g>
          <g fill="#66747a" stroke="#35454c" stroke-width="1"><path d="M229 164 l6 -20 l7 14Z M282 145 l6 -20 l7 17Z M341 135 l6 -20 l7 19Z M399 134 l6 -20 l7 22Z M458 143 l6 -20 l7 24Z M514 164 l6 -20 l7 25Z"/></g>
        </g>
        <g data-drawing="dragon" class="build-part-visual"><path d="M183 229 L150 212 Q134 201 138 176 L157 164 L166 189 L189 206Z" fill="#bc8b41" stroke="#69482f" stroke-width="3"/><path d="M154 169 L111 172 L105 187 L147 185 L138 198 L163 195Z" fill="#d4ae60" stroke="#69482f" stroke-width="3"/><path d="M153 170 L151 151 L163 162 M137 172 L125 155 L127 173" fill="#f0d395" stroke="#69482f" stroke-width="2"/><circle cx="127" cy="179" r="3" fill="#233349"/><path d="M117 188 L106 193 L128 197" stroke="#69482f" fill="none" stroke-width="3"/></g>
        <g data-drawing="cannons" class="build-part-visual">${[242,325,408,491].map(x=>`<circle cx="${x}" cy="238" r="13" fill="#352c29" stroke="#caa165" stroke-width="3"/><path d="M${x-6} 238 h12 l4 19 h-20Z" fill="#4b606b" stroke="#2a3b48" stroke-width="2"/>`).join('')}</g>
        <g data-drawing="oars" class="build-part-visual" fill="#ae814d" stroke="#65482f" stroke-width="2">${[245,315,385,455,525].map(x=>`<path d="M${x} 267 l-28 64 l12 5 l26 -69Z"/>`).join('')}</g>
      </g>
    </svg>`;
  }

  function initBuilder() {
    const panel = document.getElementById('panel-build');
    if (!panel) return;
    panel.innerHTML = `<div class="activity-page custom-scroll">
      <header class="activity-heading"><div><div class="activity-kicker">조립하고, 균형을 맞추고, 출항!</div><h2>나만의 거북선 만들기</h2><p>부품을 고른 뒤 배의 알맞은 자리를 눌러 주세요.<span class="en-gloss"> Choose a part, then tap its place on the ship.</span></p></div><span class="activity-tag" id="build-progress">부품 0 / 4</span></header>
      <div class="build-layout"><div class="build-workshop"><div class="build-stage" id="build-stage">${shipDrawing()}
        ${Object.entries(parts).map(([key,p])=>`<button type="button" class="build-slot" data-slot="${key}" aria-label="${p.title} 자리: 비어 있음">${p.position}<br><span data-slot-label="${key}">놓기</span></button>`).join('')}
        </div><div class="build-palette" aria-label="조립할 부품">${Object.entries(parts).map(([key,p])=>`<button type="button" class="build-part" data-part-choice="${key}" draggable="true" aria-pressed="false"><span class="part-symbol" aria-hidden="true">${p.symbol}</span><span>${p.title}</span><small>고르기</small></button>`).join('')}</div>
        <p class="build-instruction">태블릿·키보드: 부품 선택 후 자리 누르기. 마우스: 끌어서 놓기도 가능해요. 조립한 부품을 다시 고르고 같은 자리를 누르면 분리할 수 있어요.</p>
      </div><aside class="build-config"><h3>출항 준비의 균형</h3><p>네 부품을 조립한 뒤 준비 점수 <strong>6점</strong>을 나눠 주세요. 각 항목에 2점씩 주면 균형 잡힌 출항이에요.</p><div class="build-count" id="build-budget">남은 준비 점수: 6점</div>
        ${[['attack','공격력','화포 준비'],['defence','방어력','덮개 보강'],['speed','속도','노 젓는 인원']].map(([key,title,sub])=>`<div class="build-stat"><label for="build-${key}"><span>${title} <small>· ${sub}</small></span><output id="build-${key}-value" for="build-${key}">0점</output></label><input id="build-${key}" type="range" min="0" max="4" value="0" step="1" disabled aria-describedby="build-budget"><progress id="build-${key}-bar" value="0" max="4" aria-label="${title} 준비 점수"></progress></div>`).join('')}
        <p>이 점수는 균형을 생각해 보는 <strong>게임 규칙</strong>이에요. 실제 거북선의 성능이나 설계를 계산한 값은 아니에요.</p><div class="build-actions"><button type="button" class="activity-button" id="build-launch" disabled>출항하기</button><button type="button" class="activity-button secondary" id="build-reset">처음부터</button></div>
      </aside></div>
      <div id="build-status" class="build-status" role="status" aria-live="polite">먼저 부품 하나를 고르고, 그 부품이 놓일 자리를 눌러 보세요.</div>
      <div class="build-facts">${Object.values(parts).map(p=>`<article><h3>${p.title}의 역할</h3><p>${p.function}</p></article>`).join('')}</div>
      <details class="activity-source-box"><summary>역사와 게임은 어떻게 다를까요?</summary><p>실제 거북선은 많은 사람들이 복잡한 과정을 거쳐 건조했어요. 여기서는 네 가지 요소만 골라 조립하며 역할을 배워요. 그림의 비율·포문·쇠못 수와 게임 점수는 실제 설계 수치가 아니에요.</p><p>철갑 여부와 내부 층수는 연구 중이에요. 명량해전의 13척을 이 거북선 모형으로 나타내지 않았어요.</p><p><a href="https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&amp;levelId=kc_r300020" target="_blank" rel="noopener noreferrer">국사편찬위원회 · 거북선</a> · <a href="https://encykorea.aks.ac.kr/Article/E0001833" target="_blank" rel="noopener noreferrer">한국민족문화대백과사전 · 거북선</a></p></details>
    </div>`;
    const placed = new Set();
    let selected = null;
    let launchTimer = null;
    const allocation = { attack:0, defence:0, speed:0 };
    const stage = document.getElementById('build-stage');
    const feedback = document.getElementById('build-status');
    const total = () => Object.values(allocation).reduce((a,b)=>a+b,0);
    function message(text,warning=false) { feedback.textContent=text; feedback.classList.toggle('is-warning',warning); }
    function stopLaunch() { clearTimeout(launchTimer); launchTimer=null; stage.classList.remove('is-launching'); }
    function refresh() {
      panel.querySelectorAll('[data-part-choice]').forEach(button => {
        const key = button.dataset.partChoice;
        button.setAttribute('aria-pressed',String(selected===key));
        button.classList.toggle('is-placed',placed.has(key));
        button.querySelector('small').textContent=placed.has(key)?'조립 완료':'고르기';
      });
      panel.querySelectorAll('[data-slot]').forEach(button => {
        const key=button.dataset.slot;
        button.classList.toggle('is-filled',placed.has(key));
        button.setAttribute('aria-label',`${parts[key].title} 자리: ${placed.has(key)?'조립 완료':'비어 있음'}`);
        button.querySelector('[data-slot-label]').textContent=placed.has(key)?`${parts[key].title} ✓`:'놓기';
        panel.querySelector(`[data-drawing="${key}"]`).classList.toggle('is-placed',placed.has(key));
      });
      document.getElementById('build-progress').textContent=`부품 ${placed.size} / 4`;
      document.getElementById('build-budget').textContent=`남은 준비 점수: ${6-total()}점`;
      for (const key of Object.keys(allocation)) {
        const slider=document.getElementById(`build-${key}`);
        slider.disabled=placed.size!==4;
        slider.value=allocation[key];
        slider.setAttribute('aria-valuetext',`${allocation[key]}점, 남은 점수 ${6-total()}점`);
        document.getElementById(`build-${key}-value`).textContent=`${allocation[key]}점`;
        document.getElementById(`build-${key}-bar`).value=allocation[key];
      }
      document.getElementById('build-launch').disabled=placed.size!==4 || total()!==6;
    }
    function choose(key) {
      stopLaunch(); selected=key; refresh();
      message(`${parts[key].title}를 골랐어요. ${parts[key].position} 자리를 눌러 주세요.${placed.has(key)?' 같은 자리를 누르면 분리해요.':''}`);
    }
    function place(key) {
      stopLaunch();
      if (!selected) { message('먼저 아래에서 놓을 부품을 골라 주세요.',true); return; }
      if (key!==selected) { message(`${parts[selected].title}는 ${parts[selected].position}에 놓아요. 다시 찾아볼까요?`,true); return; }
      if (placed.has(key)) {
        placed.delete(key); message(`${parts[key].title}를 분리했어요. 부품을 다시 놓을 수 있어요.`);
      } else {
        placed.add(key); message(`${parts[key].title} 조립 완료! ${parts[key].function}`);
      }
      selected=null; refresh();
      if (placed.size===4) message('네 부품을 모두 조립했어요! 공격력·방어력·속도에 준비 점수 6점을 나눠 주세요.');
    }
    panel.querySelectorAll('[data-part-choice]').forEach(button => {
      button.addEventListener('click',()=>choose(button.dataset.partChoice));
      button.addEventListener('dragstart',event=>{
        choose(button.dataset.partChoice);
        if (event.dataTransfer) { event.dataTransfer.setData('text/plain',button.dataset.partChoice); event.dataTransfer.effectAllowed='move'; }
      });
    });
    panel.querySelectorAll('[data-slot]').forEach(button => {
      button.addEventListener('click',()=>place(button.dataset.slot));
      button.addEventListener('dragover',event=>event.preventDefault());
      button.addEventListener('drop',event=>{
        event.preventDefault();
        const key=event.dataTransfer?.getData('text/plain');
        if (!Object.hasOwn(parts,key)) return;
        selected=key; place(button.dataset.slot);
      });
    });
    for (const key of Object.keys(allocation)) {
      document.getElementById(`build-${key}`).addEventListener('input',event=>{
        stopLaunch();
        const requested=Number(event.target.value);
        const remaining=6-total()+allocation[key];
        allocation[key]=Math.max(0,Math.min(requested,remaining,4));
        refresh();
        if (requested>remaining) message('준비 점수가 모자라요. 다른 항목의 점수를 줄이면 더 나눌 수 있어요.',true);
        else if (total()===6) message('6점을 모두 나눴어요. 어떤 준비가 강한지 살펴보고 출항해 보세요.');
        else message(`${6-total()}점이 남았어요. 점수를 모두 나누면 출항할 수 있어요.`);
      });
    }
    document.getElementById('build-launch').addEventListener('click',()=>{
      if (placed.size!==4 || total()!==6) return;
      stopLaunch(); stage.classList.add('is-launching');
      const balanced=Object.values(allocation).every(value=>value===2);
      const names={attack:'공격',defence:'방어',speed:'이동'};
      const strongest=Object.keys(allocation).sort((a,b)=>allocation[b]-allocation[a])[0];
      message(balanced?'출항! 세 가지 준비가 고르게 갖춰졌어요. 협력하는 수군처럼 균형 있게 준비했네요.':`출항! ${names[strongest]} 준비에 힘을 더 실었어요. 다른 준비가 줄어든 점도 생각해 보세요. 다시 배분해 비교할 수 있어요.`);
      launchTimer=setTimeout(()=>stage.classList.remove('is-launching'),2000);
    });
    document.getElementById('build-reset').addEventListener('click',()=>{
      stopLaunch(); selected=null; placed.clear();
      Object.keys(allocation).forEach(key=>allocation[key]=0);
      refresh(); message('새 거북선을 만들어 볼까요? 부품을 고르고 알맞은 자리를 눌러 주세요.');
    });
    refresh();
  }

  function init() { initQuotes(); initBuilder(); }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
