/* Learning models, not reconstructions of historic vessel performance or tides. */
(() => {
  'use strict';

  const sourceLink = (url, text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  const sources = {
    ships: 'https://waks.aks.ac.kr/rsh/dir/rview.aspx?dataID=AKS-2013-CKD-1240001_DIC%4000007319&rshID=AKS-2013-CKD-1240001',
    models: 'https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART001526298',
    japanese: 'https://www.waterfront.or.jp/portmuseum/topics/view/211',
    battle: 'https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i302300',
    tides: 'https://sciwatch.kiost.ac.kr/handle/2020.kiost/37749?mode=simple',
    geography: 'https://dh.aks.ac.kr/~heritage/wiki/index.php/통영_한산도_이충무공_유적'
  };
  const battles = {
    myeongnyang: { name: '명량', year: '1597', date: '1597년 음력 9월 16일', lat: 34.570870, lon: 126.307137, colour: '#3a7d7c', region: '전라남도 · 해남과 진도 사이', text: '조선 수군 전선 13척이 일본 전선 133척을 맞아 싸웠어요. 133척은 전투에 나선 함선 수로, 일본의 전체 함대 규모와 구별해요.', context: '“아직 12척”은 전투 전 수군을 다시 모으던 때의 보고예요. 명량해전의 전선 수는 13척으로 설명해요.', en: 'Myeongnyang: 13 Joseon warships faced 133 Japanese warships. The famous twelve-ship statement refers to an earlier report.' },
    noryang: { name: '노량', year: '1598', date: '1598년 음력 11월 18~19일', lat: 34.942958, lon: 127.875923, colour: '#ba5141', region: '경상남도 · 하동과 남해 사이', text: '조선과 명나라의 연합 수군이 일본 수군과 싸웠어요. 이순신은 이 마지막 해전에서 전사했어요.', context: '좁은 해협과 그 주변 바다에서 벌어진 싸움이에요. 지도 표시는 전투 지역을 찾기 위한 대표 지점이에요.', en: 'Noryang: the allied Joseon and Ming fleets fought the Japanese fleet. Admiral Yi died in this final battle.' },
    hansando: { name: '한산도', year: '1592', date: '1592년 음력 7월 8일', lat: 34.79, lon: 128.47, colour: '#ab7b2c', region: '경상남도 · 통영의 한산도 앞바다', text: '조선 수군은 일본 함대를 넓은 바다로 끌어내어 학익진으로 공격했어요. 학이 날개를 펼친 듯한 대형을 떠올려 보세요.', context: '한산도는 섬 이름이에요. 해전은 섬 안이 아니라 한산도 앞바다에서 벌어졌어요.', en: 'Hansando: the Joseon fleet drew the Japanese fleet into open water and used the crane-wing formation.' }
  };

  // A deliberately simplified geographic outline, drawn from approximate coastal landmarks.
  const peninsula = [[124.36,39.83],[125.35,40.48],[126.58,41.38],[127.38,41.46],[128.1,41.42],[128.50,42.04],[129.03,42.42],[129.74,42.43],[130.61,42.42],[130.70,42.29],[129.90,41.68],[129.71,40.78],[129.24,40.14],[128.68,40.18],[127.96,39.67],[127.47,39.35],[127.76,38.94],[128.17,38.62],[128.62,38.18],[129.1,37.66],[129.40,36.95],[129.49,36.12],[129.57,35.52],[129.22,35.17],[128.91,35.05],[128.63,34.94],[128.40,35.01],[128.16,34.88],[128.04,34.95],[127.88,34.98],[127.78,34.79],[127.58,34.69],[127.41,34.68],[127.28,34.47],[126.93,34.43],[126.80,34.32],[126.61,34.30],[126.46,34.48],[126.39,34.62],[126.29,34.59],[126.29,34.72],[126.43,34.86],[126.27,35.08],[126.34,35.37],[126.48,35.58],[126.51,35.86],[126.63,36.10],[126.51,36.58],[126.24,36.67],[126.34,36.92],[126.65,37.02],[126.53,37.46],[126.53,37.73],[126.01,37.79],[125.68,37.92],[125.21,37.85],[124.78,38.06],[125.02,38.29],[124.86,38.61],[125.14,38.81],[125.40,39.11],[125.15,39.43],[124.70,39.58]];
  const islands = [
    [[126.08,34.50],[126.23,34.57],[126.35,34.54],[126.38,34.45],[126.26,34.33],[126.14,34.36]],
    [[127.88,34.94],[128.00,34.88],[128.04,34.75],[127.96,34.70],[127.86,34.75],[127.85,34.85]],
    [[128.44,34.80],[128.53,34.82],[128.55,34.76],[128.48,34.72],[128.43,34.75]],
    [[128.52,34.98],[128.61,35.02],[128.73,34.94],[128.73,34.81],[128.60,34.70],[128.52,34.79]],
    [[126.18,33.35],[126.44,33.50],[126.72,33.55],[126.96,33.46],[126.88,33.30],[126.53,33.22]]
  ];
  const overviewPoint = (lon, lat) => [90 + (lon - 124.0) * 32, 15 + (43.4 - lat) * 40];
  const coastPoint = (lon, lat) => [(lon - 125.7) / 3.7 * 600, (35.6 - lat) / 1.4 * 270];
  function outline(project) {
    return [peninsula, ...islands].map(points => `<path d="${points.map((point, i) => `${i ? 'L' : 'M'}${project(...point).map(n => n.toFixed(1)).join(' ')}`).join(' ')}Z"/>`).join('');
  }
  function compass(x, y, size = 22) {
    return `<g transform="translate(${x} ${y})" fill="#1e3a5f"><path d="M0 -15L-5 1H5Z"/><path d="M0 -10V18" stroke="#1e3a5f" stroke-width="1.5"/><text x="0" y="-23" text-anchor="middle" font-size="${size}" font-weight="700">북 N</text></g>`;
  }
  function modelCard(kind, title, description, colour) {
    const flat = kind === 'flat';
    return `<article class="sl-card">
      <div class="sl-card-head"><h3>${title}</h3><span class="sl-tag ${flat ? '' : 'sl-tag-gold'}">모형 ${flat ? 'A' : 'B'}</span></div>
      <p class="sl-muted">${description}</p>
      <div class="sl-vessel-views">
        <figure><svg viewBox="0 0 220 165" role="img" aria-label="${title}의 단순화한 가로 단면">
          <rect x="6" y="72" width="208" height="70" rx="12" fill="#dfedef"/>
          <path d="M6 73Q20 66 34 73T62 73T90 73T118 73T146 73T174 73T202 73" fill="none" stroke="#83acb1" stroke-width="2"/>
          <path d="${flat ? 'M43 48L58 110Q60 116 67 116H153Q160 116 162 110L177 48Z' : 'M43 48L110 133L177 48Z'}" fill="#9b7653" stroke="#65442b" stroke-width="3" stroke-linejoin="round"/>
          <path d="M48 49H172" stroke="#cfad79" stroke-width="7"/>
          <path d="${flat ? 'M67 116H153' : 'M60 70L110 133L160 70'}" fill="none" stroke="${colour}" stroke-width="5"/>
          <text x="110" y="157" text-anchor="middle" font-size="16" fill="#655e52">${flat ? '바닥이 평평한 모양' : '아래로 좁아지는 모양'}</text>
        </svg><figcaption>정면에서 자른 단면</figcaption></figure>
        <figure><svg viewBox="0 0 220 165" role="img" aria-label="${title}이 회전하는 모습을 위에서 보기">
          <circle cx="110" cy="78" r="67" fill="#edf4ef" stroke="#b8ccc6" stroke-dasharray="4 6"/>
          <path d="M151 22A67 67 0 0 1 172 49L177 41M172 49L163 46" fill="none" stroke="#8b9e9b" stroke-width="2"/>
          <g transform="translate(110 78)"><g id="sl-rotor-${kind}">
            <path d="M0 -53Q23 -34 24 28Q20 42 0 51Q-20 42 -24 28Q-23 -34 0 -53Z" fill="${colour}" stroke="#1e3a5f" stroke-width="2"/>
            <path d="M0 -34V35M-18 -15H18M-21 7H21M-17 28H17" stroke="#fffdf9" stroke-width="2" opacity=".65"/>
            <path d="M-20 -8L-37 -18M20 -8L37 -18M-23 15L-39 5M23 15L39 5" stroke="#7c583c" stroke-width="4" stroke-linecap="round"/>
          </g></g>
        </svg><figcaption>위에서 본 회전</figcaption></figure>
      </div>
      <label class="sl-control-label" for="sl-resistance-${kind}">모형에서 가정한 회전 저항</label>
      <select id="sl-resistance-${kind}" aria-describedby="sl-assumption-note">
        <option value="1" ${flat ? 'selected' : ''}>작음 — 방향이 쉽게 바뀜</option>
        <option value="2" ${flat ? '' : 'selected'}>중간</option>
        <option value="3">큼 — 방향을 바꾸기 어려움</option>
      </select>
    </article>`;
  }
  function maps() {
    const overviewMarkers = Object.entries(battles).map(([key, b]) => {
      const [x, y] = overviewPoint(b.lon, b.lat);
      return `<circle data-sl-overview="${key}" cx="${x}" cy="${y}" r="6" fill="${b.colour}" stroke="#fffdf9" stroke-width="2"/>`;
    }).join('');
    const coastMarkers = Object.entries(battles).map(([key, b]) => {
      const [x, y] = coastPoint(b.lon, b.lat);
      const labelY = key === 'noryang' ? y - 27 : y + 34;
      return `<g class="sl-map-point" data-sl-battle="${key}" role="button" tabindex="0" aria-label="${b.name} 해전 위치와 설명 보기" aria-pressed="${key === 'myeongnyang'}">
        <circle cx="${x}" cy="${y}" r="22" fill="transparent"/>
        <circle class="sl-point-ring" cx="${x}" cy="${y}" r="15" fill="none" stroke="${b.colour}" stroke-width="3"/>
        <circle cx="${x}" cy="${y}" r="7" fill="${b.colour}" stroke="#fffdf9" stroke-width="2"/>
        <path d="M${x} ${y + (key === 'noryang' ? -10 : 10)}V${labelY + (key === 'noryang' ? 7 : -17)}" stroke="${b.colour}"/>
        <rect x="${x - 48}" y="${labelY - 24}" width="96" height="32" rx="6" fill="#fffdf9"/>
        <text x="${x}" y="${labelY + 1}" text-anchor="middle" font-size="24" font-weight="700" fill="#1e3a5f">${b.name}</text>
      </g>`;
    }).join('');
    return `<figure class="sl-map-overview">
      <svg viewBox="0 0 455 455" role="img" aria-label="북쪽이 위인 한반도 개요도. 세 해전 지역은 남해안에 모여 있습니다.">
        <rect width="455" height="455" rx="15" fill="#dfedef"/>
        <g fill="#d5d7bd" stroke="#94a28c" stroke-width="1.4" stroke-linejoin="round">${outline(overviewPoint)}</g>
        <text x="65" y="248" font-size="32" fill="#416e80">서해</text><text x="340" y="245" font-size="32" fill="#416e80">동해</text><text x="230" y="441" font-size="32" fill="#416e80">남해</text>
        <text x="218" y="225" text-anchor="middle" font-size="32" font-weight="700" fill="#55674e">한반도</text>
        <rect x="142" y="350" width="116" height="45" rx="7" fill="#fffdf9" fill-opacity=".25" stroke="#ab7b2c" stroke-width="2" stroke-dasharray="5 4"/>
        ${overviewMarkers}${compass(406, 65, 28)}
      </svg>
      <figcaption><h4>세 해전, 남해안을 따라</h4><p>북쪽이 위예요. 아래 확대 지도에서 해전 이름을 눌러 보세요.</p>
        <div class="sl-overview-key"><span class="sl-key-dot"></span>명량 · 전라남도</div>
        <div class="sl-overview-key"><span class="sl-key-dot red"></span>노량 · 경상남도</div>
        <div class="sl-overview-key"><span class="sl-key-dot gold"></span>한산도 · 경상남도</div>
        <span class="sl-en" lang="en">All three battle sites lie along Korea’s southern coast. North is up.</span>
      </figcaption>
    </figure>
    <svg class="sl-coast-map" viewBox="0 0 600 270" role="group" aria-label="남해안 확대 지도. 명량은 서쪽, 노량은 가운데, 한산도는 동쪽입니다.">
      <rect width="600" height="270" fill="#dfedef"/>
      <g fill="#d5d7bd" stroke="#94a28c" stroke-width="1.7" stroke-linejoin="round">${outline(coastPoint)}</g>
      <text x="130" y="56" fill="#55674e" font-size="24" font-weight="700">전라남도</text><text x="373" y="55" fill="#55674e" font-size="24" font-weight="700">경상남도</text>
      <text x="279" y="246" fill="#416e80" font-size="17">남해</text>
      ${coastMarkers}${compass(557, 53)}
    </svg>`;
  }
  function tideScene() {
    const arrows = [[110,63],[264,102],[438,169]].map(([x,y]) => `<g transform="translate(${x} ${y})"><g class="sl-current-arrow"><path d="M-20 0H20M10 -9L20 0L10 9" fill="none" stroke="#367a8f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join('');
    return `<svg class="sl-tide-scene" viewBox="0 0 600 260" role="img" aria-labelledby="sl-tide-svg-title sl-tide-svg-desc">
      <title id="sl-tide-svg-title">울돌목 조류 방향 모형</title><desc id="sl-tide-svg-desc">북서 흐름에서 정조를 거쳐 남동 흐름으로 바뀝니다. 노를 젓지 않는다고 가정하면 두 배 기호 모두 물살 방향으로 밀립니다.</desc>
      <rect width="600" height="260" fill="#d9ebee"/>
      <path d="M0 0H600V156C450 147 390 78 300 63C190 53 116 10 0 0Z" fill="#d5d7bd" stroke="#a3b094" stroke-width="2"/>
      <path d="M0 105C130 107 190 137 280 155C380 174 470 218 600 235V260H0Z" fill="#d5d7bd" stroke="#a3b094" stroke-width="2"/>
      <text x="393" y="40" fill="#55674e" font-size="24" font-weight="700">해남</text><text x="58" y="215" fill="#55674e" font-size="24" font-weight="700">진도</text>
      <text x="28" y="29" fill="#416e80" font-size="20">북서쪽 ↖</text><text x="480" y="231" fill="#416e80" font-size="20">↘ 남동쪽</text>
      ${arrows}
      <g transform="translate(200 93)"><g id="sl-tide-joseon" class="sl-tide-ship"><g transform="rotate(45)"><path d="M-22 -11H12L28 0L12 11H-22Z" fill="#1e3a5f" stroke="#fffdf9" stroke-width="2"/><path d="M-9 -6H12V6H-9Z" fill="#bdcfd1"/></g></g></g>
      <g transform="translate(367 142)"><g id="sl-tide-japan" class="sl-tide-ship"><g transform="rotate(225)"><path d="M-22 -11H12L28 0L12 11H-22Z" fill="#a56b33" stroke="#fffdf9" stroke-width="2"/><path d="M-9 -6H12V6H-9Z" fill="#eed6aa"/></g></g></g>
      ${compass(553, 54)}
    </svg>`;
  }
  function init() {
    const panel = document.getElementById('panel-lab');
    if (!panel || panel.dataset.seaLabReady) return;
    panel.dataset.seaLabReady = 'true';
    panel.innerHTML = `<div class="sl-shell custom-scroll">
      <header class="sl-head"><div><p class="sl-kicker">관찰하고 · 비교하고 · 생각하기</p><h2>바다 실험실</h2><span class="sl-en" lang="en">The sea laboratory</span></div>
        <div class="sl-tabs" role="tablist" aria-label="바다 실험 고르기"><button type="button" class="sl-tab" id="sl-tab-turn" role="tab" aria-selected="true" aria-controls="sl-view-turn" data-sl-view="turn">배의 회전</button><button type="button" class="sl-tab" id="sl-tab-map" role="tab" aria-selected="false" aria-controls="sl-view-map" tabindex="-1" data-sl-view="map">해전 지도·조류</button></div>
      </header>
      <section id="sl-view-turn" class="sl-view" role="tabpanel" aria-labelledby="sl-tab-turn" tabindex="0">
        <div class="sl-intro"><strong>모양을 보고, 가정을 바꾸어 보세요.</strong><p>두 모형에 같은 힘을 주면 어떻게 돌까요? 회전 저항을 바꾸고 다시 실험해 보세요.</p><span class="sl-en" lang="en">Give both models the same rowing effort. Change the assumed resistance and compare again.</span></div>
        <div class="sl-grid">${modelCard('flat','평저형 모형','밑바닥이 평평한 배의 모형이에요.','#3a7d7c')}${modelCard('pointed','첨저형 모형','밑바닥이 아래로 좁아지는 배의 모형이에요.','#ab7b2c')}</div>
        <div class="sl-controls"><label class="sl-force" for="sl-effort">두 모형의 노 젓는 힘 <input id="sl-effort" type="range" min="1" max="3" value="2" step="1" aria-valuetext="보통"><output id="sl-effort-label" for="sl-effort">보통</output></label><button type="button" class="sl-btn" id="sl-turn">함께 회전하기</button><button type="button" class="sl-btn sl-btn-secondary" id="sl-turn-reset">처음으로</button></div>
        <div class="sl-result" id="sl-turn-result" role="status" aria-live="polite">회전 저항은 방향을 바꾸는 움직임을 방해하는 정도예요. 버튼을 눌러 두 모형을 비교해 보세요.</div>
        <p class="sl-note" id="sl-assumption-note"><strong>가정을 넣은 실험:</strong> 회전 저항은 이 체험에서 선택하는 값이에요. 실제 군선의 측정값이나 바닥 모양만으로 정해지는 값이 아니에요. 두 모형의 저항을 같게 하면 어떻게 될까요?</p>
        <div class="sl-history-grid"><article class="sl-card"><h4>조선의 판옥선</h4><p>판옥선은 평저 구조를 갖춘 주력 군선이었어요. 얕은 연안에서 배를 다루고 방향을 바꾸는 데 유리한 점이 있었어요. 썰물 때 바닥이 드러나는 갯벌에도 적합한 구조였지요.</p><span class="sl-en" lang="en">The panokseon had a flat-bottomed hull suited to Korea’s shallow coastal waters and tidal shores.</span></article><article class="sl-card"><h4>일본의 여러 군선</h4><p>일본에는 큰 아타케부네와 비교적 가벼운 세키부네 등 여러 군선이 있었어요. 일본 배를 모두 같은 V자 바닥이나 둔한 배로 볼 수는 없어요. 선회에는 배의 크기·무게·노·물살도 영향을 줘요.</p><span class="sl-en" lang="en">Japanese warships varied in size and design. Turning also depends on size, load, oars, and currents.</span></article></div>
        <details class="sl-source"><summary>어떤 자료로 확인했나요?</summary><ul><li>${sourceLink(sources.ships,'한국학중앙연구원 · 판옥선')}: 평저 구조와 연안 운용의 특징.</li><li>${sourceLink(sources.models,'이호태·정호근(2008) · 평저형·첨저형 모형실험')}: 특정 모형에서 관찰한 선회 특성. 이 체험의 속도는 논문의 측정값을 재현하지 않아요.</li><li>${sourceLink(sources.japanese,'일본 항만박물관 네트워크 · 세키부네 설명')}: 일본 군선의 종류와 선회 능력을 함께 확인했어요.</li></ul></details>
      </section>
      <section id="sl-view-map" class="sl-view" role="tabpanel" aria-labelledby="sl-tab-map" tabindex="0" hidden>
        <div class="sl-map-grid"><article class="sl-card"><div class="sl-card-head"><h3>해전은 어디에서?</h3><span class="sl-tag">지리 탐험</span></div>${maps()}
          <div class="sl-battle-picker" aria-label="해전 선택">${Object.entries(battles).map(([key,b]) => `<button type="button" data-sl-battle="${key}" aria-pressed="${key === 'myeongnyang'}">${b.name} · ${b.year}</button>`).join('')}</div>
          <div class="sl-battle-detail" id="sl-battle-detail" aria-live="polite"></div><p class="sl-note">해안선은 단순화했어요. 표식은 전투 지역의 대표 위치이며, 행정구역 이름은 오늘날의 이름이에요.</p>
        </article>
        <article class="sl-card"><div class="sl-card-head"><h3>울돌목 물때 체험</h3><span class="sl-tag">명량 · 물살 관찰</span></div><p>슬라이더를 움직여 물살의 방향과 세기를 바꾸세요. <strong>노를 젓지 않는다고 가정한 두 배</strong>는 어느 쪽으로 밀릴까요?</p><span class="sl-en" lang="en">Move the slider. With no rowing in this model, both ships drift with the same current.</span>
          ${tideScene()}<div class="sl-tide-legend"><span><i class="sl-key-dot" style="background:#1e3a5f"></i>조선 배 기호</span><span><i class="sl-key-dot" style="background:#a56b33"></i>일본 배 기호</span><span>그림은 실제 배치·척수를 나타내지 않아요.</span></div>
          <label class="sl-control-label" for="sl-tide-range">물살의 흐름 바꾸기</label><input id="sl-tide-range" class="sl-tide-range" type="range" min="-100" max="100" step="5" value="-70" aria-describedby="sl-tide-note"><div class="sl-range-labels"><span>↖ 북서쪽 흐름</span><span>정조<br>물살이 약해지는 때</span><span>남동쪽 흐름 ↘</span></div>
          <div id="sl-tide-status" class="sl-tide-status" role="status" aria-live="polite"></div><p id="sl-tide-explanation"></p><p class="sl-note" id="sl-tide-note">조류의 원리를 보여 주는 모형이에요. 실제 해전의 시각·유속·진형을 재현하지 않아요. 옛 물살은 현대 관측과 계산으로 추정하며, 연구마다 세부 추정이 달라요.</p>
          <div class="sl-result"><strong>물살만으로 이긴 것은 아니에요.</strong><p>좁은 바닷길, 지휘와 협동, 군선과 화포가 함께 작용했어요. 물길을 살피고 준비한 사람들의 판단도 생각해 보세요.</p></div><div class="sl-factors"><span>지형</span><span>조류</span><span>지휘·협동</span><span>군선·화포</span></div>
        </article></div>
        <details class="sl-source"><summary>기록과 모형의 차이 · 출처 보기</summary><ul><li>${sourceLink(sources.battle,'국사편찬위원회 우리역사넷 · 명량해전')}: 전선 13척과 일본 전선 133척, 지형과 전투의 맥락.</li><li>${sourceLink(sources.tides,'박진순(2016), 한국해양과학기술원 · 명량대첩과 해양과학')}: 울돌목의 조석·조류 특성과 당시 물살의 재구성.</li><li>${sourceLink('https://www.newswire.co.kr/newsRead.php?no=504360','국립해양조사원(2010) · 울돌목 조류 재현 발표')}: 북서류에서 남동류로 바뀌는 흐름의 추정.</li><li>${sourceLink(sources.geography,'한국학중앙연구원 · 한산도 유적과 관련 지역')}: 지명과 위치 확인. 지도는 항해용이 아닌 학습용 개요도예요.</li><li>날짜는 모두 <strong>음력</strong>으로 표시했어요. 조류 슬라이더에는 역사적 시각이나 실제 물때 예보를 넣지 않았어요.</li></ul></details>
      </section>
    </div>`;

    const find = selector => panel.querySelector(selector);
    const findAll = selector => [...panel.querySelectorAll(selector)];
    const tabs = findAll('[data-sl-view]');
    function selectView(key, focus = false) {
      tabs.forEach(tab => { const selected = tab.dataset.slView === key; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; if (selected && focus) tab.focus(); });
      ['turn', 'map'].forEach(view => { find(`#sl-view-${view}`).hidden = view !== key; });
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectView(tab.dataset.slView));
      tab.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const target = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        selectView(tabs[target].dataset.slView, true);
      });
    });

    let frame = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const runButton = find('#sl-turn');
    const result = find('#sl-turn-result');
    function setAngles(a, b) { find('#sl-rotor-flat').setAttribute('transform', `rotate(${a})`); find('#sl-rotor-pointed').setAttribute('transform', `rotate(${b})`); }
    function stopTurn() { if (frame !== null) cancelAnimationFrame(frame); frame = null; runButton.disabled = false; }
    function clearTurn() { stopTurn(); setAngles(0, 0); result.textContent = '설정을 바꾸었다면 다시 회전해 보세요. 저항을 같게 설정하면 어떤 결과가 나올까요?'; }
    function syncEffort() {
      const label = ['약하게','보통','힘차게'][Number(find('#sl-effort').value) - 1];
      find('#sl-effort-label').textContent = label;
      find('#sl-effort').setAttribute('aria-valuetext', label);
    }
    findAll('#sl-effort, #sl-resistance-flat, #sl-resistance-pointed').forEach(control => control.addEventListener('input', () => { clearTurn(); syncEffort(); }));
    runButton.addEventListener('click', () => {
      stopTurn(); setAngles(0, 0);
      const effort = Number(find('#sl-effort').value);
      const flat = Number(find('#sl-resistance-flat').value);
      const pointed = Number(find('#sl-resistance-pointed').value);
      // Illustrative relative response only: identical model law for both shapes.
      const a = effort * 100 / flat, b = effort * 100 / pointed;
      const message = flat === pointed ? '같은 힘과 같은 회전 저항을 주니 두 모형이 똑같이 돌았어요. 바닥 모양만으로 결과를 단정할 수 없어요.' : `이번 설정에서는 ${flat < pointed ? '평저형' : '첨저형'} 모형이 더 많이 돌았어요. 가정한 회전 저항이 더 작기 때문이에요. 저항을 바꾸면 결과도 달라져요.`;
      if (reducedMotion.matches) { setAngles(a, b); result.textContent = message; return; }
      runButton.disabled = true; result.textContent = '같은 시간 동안 두 모형에 같은 힘을 주고 있어요…';
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / 1800);
        const eased = progress * progress * (3 - 2 * progress);
        setAngles(a * eased, b * eased);
        if (progress < 1) { frame = requestAnimationFrame(tick); }
        else { frame = null; runButton.disabled = false; result.textContent = message; }
      }
      frame = requestAnimationFrame(tick);
    });
    find('#sl-turn-reset').addEventListener('click', () => {
      find('#sl-effort').value = '2'; find('#sl-resistance-flat').value = '1'; find('#sl-resistance-pointed').value = '2'; syncEffort(); clearTurn();
      result.textContent = '처음 설정으로 돌아왔어요. 회전 저항을 고르고 두 모형을 비교해 보세요.';
    });

    function selectBattle(key) {
      const b = battles[key];
      findAll('[data-sl-battle]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.slBattle === key)));
      findAll('[data-sl-overview]').forEach(marker => marker.setAttribute('r', marker.dataset.slOverview === key ? '8' : '5'));
      find('#sl-battle-detail').innerHTML = `<div class="sl-battle-date">${b.date}</div><h4>${b.name} · ${b.region}</h4><p>${b.text}</p><p style="margin-top:7px">${b.context}</p><span class="sl-en" lang="en">${b.en}</span>`;
    }
    findAll('[data-sl-battle]').forEach(button => {
      button.addEventListener('click', () => selectBattle(button.dataset.slBattle));
      if (button.tagName.toLowerCase() === 'g') button.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectBattle(button.dataset.slBattle); } });
    });
    function updateTide() {
      const value = Number(find('#sl-tide-range').value);
      const strength = Math.abs(value) / 100;
      const slack = value === 0;
      const direction = value < 0 ? '북서쪽' : '남동쪽';
      const label = slack ? '정조 · 물살이 잠시 약해져요' : `${value < 0 ? '↖' : '↘'} ${direction}으로 흐르는 ${strength < .4 ? '약한' : strength < .8 ? '보통' : '강한'} 물살`;
      find('#sl-tide-status').textContent = label;
      find('#sl-tide-range').setAttribute('aria-valuetext', label);
      find('#sl-tide-explanation').textContent = slack ? '한 방향의 흐름이 약해지고 반대 방향의 흐름으로 바뀌는 때예요. 실제 바닷물이 모든 곳에서 완전히 멎는다는 뜻은 아니에요.' : `두 배 기호가 모두 ${direction}으로 밀려요. 물살은 어느 편의 배인지에 따라 다르게 흐르지 않아요. 실제 배의 움직임에는 노 젓기와 배의 상태도 영향을 줘요.`;
      findAll('.sl-current-arrow').forEach(arrow => { arrow.setAttribute('transform', `rotate(${value < 0 ? 225 : 45}) scale(${.35 + strength * .65})`); arrow.setAttribute('opacity', slack ? '0' : String(.4 + strength * .6)); });
      const shift = value / 100 * 28;
      ['#sl-tide-joseon', '#sl-tide-japan'].forEach(id => { find(id).style.transform = `translate(${shift}px, ${shift}px)`; });
    }
    find('#sl-tide-range').addEventListener('input', updateTide);
    selectBattle('myeongnyang'); updateTide(); syncEffort();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
