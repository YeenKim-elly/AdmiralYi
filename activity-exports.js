/* Student work stays in this browser. PNGs use canvas, without remote assets. */
(function () {
  'use strict';

  const DRAFT_KEY = 'admiral-yi-journal-v1';
  const MAX_TEXT = 1200;
  const MAX_NAME = 24;
  const WEATHER = ['맑음', '흐림', '비', '눈', '바람'];
  const SANS = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const SERIF = '"Gowun Batang", "Noto Serif KR", serif';
  const colours = { paper: '#fffdf9', ink: '#242a30', navy: '#1e3a5f', teal: '#3a7d7c', brass: '#c19249', red: '#b94331', line: '#e8e2d5', wood: '#7c583c' };
  let dialog;
  let exportPages = [];
  let currentPage = 0;
  let returnFocus;
  let memoryDraft = null;

  function localDate() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const check = new Date(year, month - 1, day);
    return year >= 1000 && year <= 9999 && check.getFullYear() === year && check.getMonth() === month - 1 && check.getDate() === day;
  }

  function displayDate(value) {
    const [y, m, d] = value.split('-').map(Number);
    return `${y}년 ${m}월 ${d}일`;
  }

  function status(node, message, error = false) {
    node.textContent = message;
    node.classList.toggle('is-error', error);
  }

  function readDraft() {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (!saved || typeof saved !== 'object') return null;
      return {
        name: typeof saved.name === 'string' ? saved.name.slice(0, MAX_NAME) : '',
        date: typeof saved.date === 'string' && validDate(saved.date) ? saved.date : localDate(),
        weather: WEATHER.includes(saved.weather) ? saved.weather : WEATHER[0],
        text: typeof saved.text === 'string' ? saved.text.slice(0, MAX_TEXT) : ''
      };
    } catch (_) {
      return memoryDraft;
    }
  }

  function writeDraft(value) {
    memoryDraft = value;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function graphemes(text) {
    if (typeof Intl.Segmenter === 'function') {
      return Array.from(new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(text), item => item.segment);
    }
    return Array.from(text);
  }

  // Wrap per grapheme, preserving every paragraph and avoiding clipped Korean.
  // Blank lines are retained and long entries are paginated below.
  function wrapText(ctx, text, width) {
    const lines = [];
    text.replace(/\r\n?/g, '\n').split('\n').forEach(paragraph => {
      if (!paragraph) { lines.push(''); return; }
      let line = '';
      graphemes(paragraph).forEach(character => {
        if (line && ctx.measureText(line + character).width > width) {
          lines.push(line);
          line = character;
        } else {
          line += character;
        }
      });
      lines.push(line);
    });
    return lines;
  }

  function createCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('이 브라우저에서 그림을 만들 수 없어요. 다른 브라우저로 다시 열어 주세요.');
    ctx.fillStyle = colours.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = colours.brass;
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, width - 64, height - 64);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(47, 47, width - 94, height - 94);
    ctx.textBaseline = 'top';
    return { canvas, ctx };
  }

  function centredText(ctx, text, y, size, family, colour, maxWidth, weight = 700) {
    let fitted = size;
    do { ctx.font = `${weight} ${fitted}px ${family}`; } while (ctx.measureText(text).width > maxWidth && --fitted > 18);
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.fillText(text, ctx.canvas.width / 2, y);
    ctx.textAlign = 'left';
    return fitted;
  }

  function drawWaves(ctx, y) {
    ctx.save();
    ctx.strokeStyle = colours.teal;
    ctx.lineWidth = 3;
    ctx.globalAlpha = .38;
    for (let row = 0; row < 2; row++) {
      ctx.beginPath();
      ctx.moveTo(100, y + row * 14);
      for (let x = 100; x < ctx.canvas.width - 100; x += 50) {
        ctx.bezierCurveTo(x + 13, y - 10 + row * 14, x + 37, y + 10 + row * 14, x + 50, y + row * 14);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function certificateCanvas(entry) {
    const { canvas, ctx } = createCanvas(1400, 1060);
    centredText(ctx, '한글학교 역사 탐험관 · 학습 활동 인증', 100, 27, SANS, colours.teal, 1160);
    centredText(ctx, '임  명  장', 190, 82, SERIF, colours.navy, 1180);
    drawWaves(ctx, 320);
    centredText(ctx, `${entry.name} 어린이`, 382, 54, SERIF, colours.navy, 1140);
    centredText(ctx, entry.score, 478, 31, SANS, colours.teal, 1130);
    ctx.fillStyle = colours.ink;
    ctx.font = `32px ${SANS}`;
    const description = '이순신 장군의 삶과 거북선, 학익진의 지혜를 탐험하였기에';
    const descriptionLines = wrapText(ctx, description, 1080);
    descriptionLines.forEach((line, i) => centredText(ctx, line, 566 + i * 47, 32, SANS, colours.ink, 1100, 400));
    const rankY = 588 + descriptionLines.length * 47;
    centredText(ctx, entry.rank, rankY, 42, SERIF, colours.red, 1120);
    centredText(ctx, '으로 임명합니다.', rankY + 70, 33, SANS, colours.ink, 1100, 400);
    centredText(ctx, entry.date || displayDate(localDate()), 862, 29, SANS, colours.wood, 1100, 400);
    centredText(ctx, '한글학교 역사 탐험관', 921, 34, SERIF, colours.navy, 1100);
    return [canvas];
  }

  function* diaryCanvases(entry) {
    const measure = createCanvas(1200, 700);
    measure.ctx.font = `32px ${SANS}`;
    const lines = wrapText(measure.ctx, entry.text, 990);
    measure.canvas.width = 1;
    measure.canvas.height = 1;
    // This cap keeps each canvas below 5 megapixels on tablets. No lines are discarded.
    const pageLimit = 68;
    const total = Math.max(1, Math.ceil(lines.length / pageLimit));
    for (let page = 0; page < total; page++) {
      const pageLines = lines.slice(page * pageLimit, (page + 1) * pageLimit);
      const height = Math.max(1320, 555 + pageLines.length * 49);
      const { canvas, ctx } = createCanvas(1200, height);
      centredText(ctx, '나의 역사 탐험 일기', 100, 57, SERIF, colours.navy, 1000);
      centredText(ctx, '오늘 배운 지혜를 나의 말로 기록해요', 187, 25, SANS, colours.teal, 1000, 400);
      ctx.font = `29px ${SANS}`;
      ctx.fillStyle = colours.wood;
      ctx.fillText(`${displayDate(entry.date)} · 날씨: ${entry.weather}`, 106, 268);
      ctx.font = `700 30px ${SANS}`;
      const nameLines = wrapText(ctx, `이름: ${entry.name}`, 990);
      nameLines.forEach((line, i) => ctx.fillText(line, 106, 315 + i * 38));
      const top = 394;
      ctx.strokeStyle = colours.line;
      ctx.lineWidth = 1.2;
      ctx.fillStyle = colours.ink;
      ctx.font = `32px ${SANS}`;
      pageLines.forEach((line, i) => {
        const y = top + i * 49;
        ctx.beginPath(); ctx.moveTo(104, y + 43); ctx.lineTo(1096, y + 43); ctx.stroke();
        ctx.fillText(line, 106, y);
      });
      drawWaves(ctx, height - 111);
      centredText(ctx, `한글학교 역사 탐험관${total > 1 ? ` · ${page + 1} / ${total}쪽` : ''}`, height - 82, 23, SANS, colours.teal, 980, 400);
      yield canvas;
    }
  }

  async function waitForFonts() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2500))]);
    }
  }

  function canvasBlob(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('이미지를 저장할 수 없어요. 잠시 뒤 다시 눌러 주세요.'));
    }, 'image/png'));
  }

  function clearExportPages() {
    exportPages.forEach(page => URL.revokeObjectURL(page.url));
    exportPages = [];
  }

  function closePreview() {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else {
      dialog.removeAttribute('open');
      restoreFocus();
    }
  }

  function restoreFocus() {
    // Retain URLs until the next export; a tablet's long-press save may still need them.
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
  }

  function renderPage() {
    const page = exportPages[currentPage];
    if (!page) return;
    const preview = dialog.querySelector('#export-preview-image');
    preview.src = page.url;
    preview.alt = `${dialog.querySelector('#export-dialog-title').textContent} — ${currentPage + 1}쪽`;
    const save = dialog.querySelector('#export-save-link');
    save.href = page.url;
    save.download = page.filename;
    save.textContent = exportPages.length > 1 ? `이 쪽 PNG 저장 (${currentPage + 1} / ${exportPages.length})` : 'PNG 다시 저장';
    const open = dialog.querySelector('#export-open-link');
    open.href = page.url;
    dialog.querySelector('#export-page-count').textContent = `${currentPage + 1} / ${exportPages.length}쪽`;
    dialog.querySelector('#export-prev-page').disabled = currentPage === 0;
    dialog.querySelector('#export-next-page').disabled = currentPage === exportPages.length - 1;
    dialog.querySelector('.export-page-controls').hidden = exportPages.length === 1;
  }

  function ensureDialog() {
    if (dialog) return;
    dialog = document.createElement('dialog');
    dialog.className = 'export-dialog';
    dialog.setAttribute('aria-labelledby', 'export-dialog-title');
    dialog.setAttribute('aria-describedby', 'export-dialog-instructions');
    dialog.innerHTML = `
      <div class="export-dialog-head">
        <h2 id="export-dialog-title">그림 저장하기</h2>
        <button id="export-close" class="export-button secondary" type="button">닫기</button>
      </div>
      <div class="export-dialog-content">
        <p id="export-dialog-instructions" class="export-hint">PNG 다운로드를 요청했어요. 기기의 다운로드 폴더를 확인해 주세요. 저장되지 않으면 아래 저장 버튼을 다시 누르거나, 이미지를 길게 눌러 저장해 보세요.</p>
        <p id="export-pages-hint" class="export-hint"></p>
        <div class="export-actions">
          <a id="export-save-link" class="export-button" target="_blank" rel="noopener">PNG 다시 저장</a>
          <a id="export-open-link" class="export-button secondary" target="_blank" rel="noopener">이미지만 크게 열기</a>
        </div>
        <div class="export-page-controls">
          <button id="export-prev-page" class="export-button secondary" type="button">이전 쪽</button>
          <span id="export-page-count" class="export-page-count" aria-live="polite"></span>
          <button id="export-next-page" class="export-button secondary" type="button">다음 쪽</button>
        </div>
        <div class="export-image-box"><img id="export-preview-image" alt="저장할 학습 활동 이미지"></div>
      </div>`;
    document.body.appendChild(dialog);
    dialog.querySelector('#export-close').addEventListener('click', closePreview);
    dialog.addEventListener('close', restoreFocus);
    dialog.querySelector('#export-prev-page').addEventListener('click', () => { currentPage--; renderPage(); });
    dialog.querySelector('#export-next-page').addEventListener('click', () => { currentPage++; renderPage(); });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' && typeof dialog.showModal !== 'function') {
        event.preventDefault(); closePreview();
      }
      if (event.key === 'Tab' && typeof dialog.showModal !== 'function') {
        const controls = [...dialog.querySelectorAll('button:not(:disabled), a[href]')].filter(el => !el.closest('[hidden]'));
        const first = controls[0]; const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
  }

  async function exportImages(canvases, type, name, trigger, messageNode) {
    const blobs = [];
    // Encode and release one canvas at a time to keep tablet memory use bounded.
    for (const canvas of canvases) {
      blobs.push(await canvasBlob(canvas));
      canvas.width = 1;
      canvas.height = 1;
    }
    ensureDialog();
    clearExportPages();
    const safeName = name.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 35) || '학생';
    exportPages = blobs.map((blob, i) => ({
      url: URL.createObjectURL(blob),
      filename: `이순신_${type}_${safeName}${blobs.length > 1 ? `_${i + 1}쪽` : ''}.png`
    }));
    currentPage = 0;
    returnFocus = trigger;
    dialog.querySelector('#export-dialog-title').textContent = `${type} PNG 미리보기`;
    dialog.querySelector('#export-pages-hint').textContent = exportPages.length > 1
      ? `내용을 빠짐없이 ${exportPages.length}장으로 나누었어요. 첫 쪽 다운로드를 요청했어요. 다음 쪽으로 넘겨 각 쪽을 저장해 주세요.`
      : '사진 앱에 자동으로 나타나지 않을 때는 다운로드한 이미지를 열어 사진에 저장해 주세요.';
    renderPage();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else {
      dialog.setAttribute('open', '');
      dialog.classList.add('export-dialog-fallback');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
    }
    // Only the first file is auto-requested: mobile browsers may block multiple downloads.
    dialog.querySelector('#export-save-link').click();
    dialog.querySelector('#export-close').focus();
    status(messageNode, exportPages.length > 1 ? `${exportPages.length}장의 PNG를 만들었어요. 미리보기에서 모든 쪽을 저장해 주세요.` : 'PNG를 만들었어요. 미리보기에서 저장된 내용을 확인해 주세요.');
  }

  async function runExport(trigger, messageNode, type, name, makeCanvases) {
    const label = trigger.textContent;
    trigger.disabled = true;
    trigger.textContent = '이미지 만드는 중…';
    status(messageNode, '글씨와 그림을 이미지로 만들고 있어요.');
    try {
      await waitForFonts();
      await exportImages(makeCanvases(), type, name, trigger, messageNode);
    } catch (error) {
      status(messageNode, error.message || '이미지를 만들지 못했어요. 다시 시도해 주세요.', true);
    } finally {
      trigger.disabled = false;
      trigger.textContent = label;
    }
  }

  function initCertificateExport() {
    const certificate = document.querySelector('#quiz-result-view .certificate-frame');
    const name = document.getElementById('student-name-input');
    if (!certificate || !name) return;
    name.setAttribute('aria-label', '임명장에 쓸 이름');
    const container = document.createElement('div');
    container.className = 'certificate-export';
    container.innerHTML = `<div class="export-actions"><button id="certificate-save-png" class="export-button" type="button">임명장 PNG 저장</button></div><p id="certificate-export-status" class="export-status" aria-live="polite"></p><p class="export-hint">이름과 획득한 칭호·점수가 들어간 이미지를 저장해요.</p>`;
    certificate.insertAdjacentElement('afterend', container);
    const button = container.querySelector('button');
    const message = container.querySelector('.export-status');
    name.setAttribute('aria-describedby', 'certificate-export-status');
    name.addEventListener('input', () => name.removeAttribute('aria-invalid'));
    button.addEventListener('click', () => {
      if (!name.value.trim()) {
        name.setAttribute('aria-invalid', 'true');
        status(message, '임명장에 쓸 이름을 먼저 적어 주세요.', true);
        name.focus();
        return;
      }
      const entry = {
        name: name.value.trim(),
        score: document.getElementById('cert-score-text').textContent,
        rank: document.getElementById('cert-rank-title').textContent,
        date: document.getElementById('cert-date').textContent
      };
      runExport(button, message, '임명장', entry.name, () => certificateCanvas(entry));
    });
  }

  function initJournal() {
    const panel = document.getElementById('panel-journal');
    if (!panel) return;
    panel.innerHTML = `
      <div class="journal-layout">
        <section class="journal-card" aria-labelledby="journal-heading">
          <h2 id="journal-heading">나의 역사 탐험 일기</h2>
          <p class="journal-intro">오늘 알게 된 사실과 내 생각을 나의 말로 남겨 보세요.<span class="en-gloss-block">Write what you learned and how you felt.</span></p>
          <p class="journal-prompt">오늘 새롭게 알게 된 것은? 내가 장군이었다면? 어려운 일을 만났을 때 어떤 지혜를 써 볼까?</p>
          <form id="journal-form" novalidate>
            <div class="journal-row">
              <label class="journal-field"><span>이름</span><input id="journal-name" type="text" maxlength="${MAX_NAME}" autocomplete="off" placeholder="이름을 적어요" aria-describedby="journal-export-status"></label>
              <label class="journal-field"><span>날짜</span><input id="journal-date" type="date" min="1000-01-01" max="9999-12-31" aria-describedby="journal-export-status"></label>
            </div>
            <label class="journal-field"><span>오늘의 날씨</span><select id="journal-weather">${WEATHER.map(weather => `<option>${weather}</option>`).join('')}</select></label>
            <label class="journal-field"><span>오늘의 일기</span><textarea id="journal-text" maxlength="${MAX_TEXT}" placeholder="오늘 나는 12척과 13척이 서로 다른 때의 숫자라는 것을 알았다…" aria-describedby="journal-count journal-export-status"></textarea></label>
            <div class="journal-caption-row"><span id="journal-draft-status" class="journal-note" role="status"></span><span id="journal-count" class="journal-note">0 / ${MAX_TEXT}자</span></div>
            <div class="export-actions"><button id="journal-save-png" class="export-button" type="submit">일기 PNG 저장</button><button id="journal-clear" class="export-button secondary" type="button">일기 지우기</button></div>
            <p id="journal-export-status" class="export-status" aria-live="polite"></p>
          </form>
          <p class="journal-note">이름과 일기는 이 브라우저에만 저장돼요. 공용 태블릿에서는 PNG를 저장한 뒤 ‘일기 지우기’를 눌러 주세요. 다른 사람에게 자동으로 보내지지 않아요.</p>
        </section>
        <section class="journal-card journal-preview" aria-labelledby="journal-preview-heading">
          <p class="journal-preview-kicker">내 기록 미리보기</p>
          <h3 id="journal-preview-heading">나의 역사 탐험 일기</h3>
          <p id="journal-preview-meta" class="journal-preview-meta"></p>
          <div id="journal-preview-body" class="journal-preview-body is-empty">글을 쓰면 여기에 나의 일기가 나타나요.</div>
          <p class="journal-preview-footer">이순신 장군과 거북선 · 한글학교 역사 탐험관</p>
        </section>
      </div>`;
    const form = panel.querySelector('#journal-form');
    const name = panel.querySelector('#journal-name');
    const date = panel.querySelector('#journal-date');
    const weather = panel.querySelector('#journal-weather');
    const content = panel.querySelector('#journal-text');
    const button = panel.querySelector('#journal-save-png');
    const message = panel.querySelector('#journal-export-status');
    const draftStatus = panel.querySelector('#journal-draft-status');
    const draft = readDraft();
    name.value = draft ? draft.name : '';
    date.value = draft ? draft.date : localDate();
    weather.value = draft ? draft.weather : WEATHER[0];
    content.value = draft ? draft.text : '';

    function entry() {
      return { name: name.value, date: date.value, weather: weather.value, text: content.value };
    }
    function updatePreview(persist = true) {
      const value = entry();
      panel.querySelector('#journal-preview-meta').textContent = `${validDate(value.date) ? displayDate(value.date) : '날짜를 골라 주세요'} · 날씨: ${value.weather}\n이름: ${value.name.trim() || '나의 이름'}`;
      const preview = panel.querySelector('#journal-preview-body');
      preview.textContent = value.text || '글을 쓰면 여기에 나의 일기가 나타나요.';
      preview.classList.toggle('is-empty', !value.text);
      panel.querySelector('#journal-count').textContent = `${value.text.length} / ${MAX_TEXT}자`;
      if (persist) {
        draftStatus.textContent = writeDraft(value) ? '이 브라우저에 임시 저장했어요.' : '임시 저장을 사용할 수 없어요. 창을 닫기 전에 PNG로 저장해 주세요.';
      }
    }
    [name, date, weather, content].forEach(input => input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      updatePreview();
    }));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = entry();
      const invalid = !value.name.trim() ? [name, '일기에 쓸 이름을 먼저 적어 주세요.']
        : !validDate(value.date) ? [date, '일기의 날짜를 골라 주세요.']
          : !value.text.trim() ? [content, '오늘 알게 된 사실이나 내 생각을 한 문장 이상 적어 주세요.'] : null;
      if (invalid) {
        invalid[0].setAttribute('aria-invalid', 'true');
        status(message, invalid[1], true);
        invalid[0].focus();
        return;
      }
      runExport(button, message, '탐험일기', value.name.trim(), () => diaryCanvases({ ...value, name: value.name.trim() }));
    });
    panel.querySelector('#journal-clear').addEventListener('click', () => {
      if ((name.value || content.value) && !window.confirm('이 브라우저에 쓴 이름과 일기를 지울까요? 저장한 PNG 파일은 남아 있어요.')) return;
      name.value = ''; content.value = ''; date.value = localDate(); weather.value = WEATHER[0];
      [name, date, content].forEach(input => input.removeAttribute('aria-invalid'));
      memoryDraft = null;
      let deleted = true;
      try { localStorage.removeItem(DRAFT_KEY); } catch (_) { deleted = false; }
      updatePreview(false);
      draftStatus.textContent = deleted ? '임시 저장한 이름과 일기를 지웠어요.' : '화면의 일기를 지웠어요. 브라우저 저장 공간도 확인해 주세요.';
      status(message, '새로운 일기를 쓸 수 있어요.');
      name.focus();
    });
    draftStatus.textContent = draft ? '이 브라우저에 저장한 일기를 불러왔어요.' : '글을 쓰면 이 브라우저에 임시 저장해요.';
    updatePreview(false);
  }

  function init() {
    initCertificateExport();
    initJournal();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('pagehide', event => { if (!event.persisted) clearExportPages(); });
}());
