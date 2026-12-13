const FIGHTER_THEMES = {
  '쌀국수': { color: '#5fb83c', glow: '#a9f062', spark: '#e8ffb5', move: '허브 풍압권', style: 'noodle', icon: '🌿' },
  '라멘': { color: '#e87823', glow: '#ffb84d', spark: '#ffe6a3', move: '진국 수리검 연격', style: 'noodle', icon: '🍜' },
  '김치찜': { color: '#d93025', glow: '#ff6b4a', spark: '#ffc4b0', move: '묵은지 천지강타', style: 'steam', icon: '🥘' },
  '치킨': { color: '#f29c18', glow: '#ffd644', spark: '#fff3ad', move: '황금 바삭 훅', style: 'crunch', icon: '🍗' },
  '칼국수': { color: '#4f9c76', glow: '#98e8be', spark: '#e6fff2', move: '면발 태풍각', style: 'noodle', icon: '🌪️' },
  '돈가스': { color: '#d98a16', glow: '#ffcc3d', spark: '#fff0b3', move: '황금 방패 브레이커', style: 'crunch', icon: '🛡️' },
  '마라탕': { color: '#cc1f2b', glow: '#ff5247', spark: '#ffd066', move: '마라 얼얼 뇌격', style: 'lightning', icon: '⚡' },
  '엽떡': { color: '#ff3314', glow: '#ff812b', spark: '#ffe07d', move: '지옥 매운맛 폭발', style: 'fire', icon: '🔥' },
  '햄버거': { color: '#e0691f', glow: '#ffb047', spark: '#ffe5a8', move: '트리플 스택 스매시', style: 'crunch', icon: '🍔' },
  '찜닭': { color: '#a8561e', glow: '#f09c48', spark: '#ffe0b3', move: '당면 휘감기 쇄도', style: 'lightning', icon: '⚡' },
  '피자': { color: '#eb4d24', glow: '#ffba3b', spark: '#fff0a6', move: '치즈 회오리 킥', style: 'cheese', icon: '🍕' },
  '국밥': { color: '#c45e27', glow: '#ffa252', spark: '#fff2d6', move: '뚝배기 대지분쇄', style: 'steam', icon: '💨' },
  '파스타': { color: '#d94c26', glow: '#ffba42', spark: '#fff0bd', move: '알덴테 일섬', style: 'blade', icon: '⚔️' },
  '짬뽕': { color: '#e32b1e', glow: '#ff7d2e', spark: '#ffde7a', move: '불맛 해물 화염권', style: 'fire', icon: '🔥' },
  '자장면': { color: '#38322c', glow: '#ff9633', spark: '#ffe082', move: '춘장 흑섬격', style: 'noodle', icon: '🖤' },
  '회': { color: '#1b99b8', glow: '#6de6ff', spark: '#e0fbff', move: '일도양단 회칼참', style: 'blade', icon: '⚔️' },
  '초밥': { color: '#f0633c', glow: '#ffa27a', spark: '#ffe8d6', move: '초고속 연어 일섬', style: 'blade', icon: '⚔️' },
  '덮밥': { color: '#d97a1e', glow: '#ffc247', spark: '#fff1b8', move: '풀토핑 메테오', style: 'crunch', icon: '💥' },
  '육회비빔밥': { color: '#d62828', glow: '#ffbe2e', spark: '#fff099', move: '노른자 폭발권', style: 'yolk', icon: '🌕' },
  '족발': { color: '#de4d7a', glow: '#ff94b8', spark: '#ffe0ec', move: '콜라겐 핑크 임팩트', style: 'ribbon', icon: '🎀' }
};
const DEFAULT_THEME = { color: '#ff5c29', glow: '#ffad42', spark: '#fff0a6', move: '점심 왕좌 필살기', style: 'crunch', icon: '💥' };

const foods = [
  ['쌀국수', '향긋한 한 방 · 허브 권법'],
  ['라멘', '깊은 국물 · 면발 닌자'],
  ['김치찜', '묵직한 한 방 · 김치 장군'],
  ['치킨', '바삭한 주먹 · 치킨 복서'],
  ['칼국수', '쫄깃한 승부 · 면발 도사'],
  ['돈가스', '바삭한 방어 · 황금 기사'],
  ['마라탕', '얼얼한 마법 · 마라 법사'],
  ['엽떡', '화끈한 필살기 · 매운 파이터']
].map(([name, tag], id) => ({
  id,
  name,
  tag,
  pos: `0% ${id * 100 / 7}%`,
  theme: FIGHTER_THEMES[name] || DEFAULT_THEME
}));

const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const newFighters = [
  ['햄버거', '겹겹이 쌓은 한 방 · 버거 복서'],
  ['찜닭', '짭조름한 힘 · 당면 장군'],
  ['피자', '치즈처럼 끈질긴 · 피자 킥'],
  ['국밥', '뜨끈하고 묵직한 · 뚝배기 왕'],
  ['파스타', '돌돌 감아치는 · 포크 검사'],
  ['짬뽕', '불맛 폭발 · 해물 파이터'],
  ['자장면', '춘장의 일격 · 검은 면발'],
  ['회', '날렵한 승부 · 사시미 고수'],
  ['초밥', '작지만 강력한 · 연어 닌자'],
  ['덮밥', '토핑 풀파워 · 한 그릇 챔피언']
];

newFighters.forEach(([name, tag], i) => foods.push({
  id: foods.length,
  name,
  tag,
  spriteRow: i % 5,
  spriteRows: 5,
  sheet: i < 5 ? 'food-fighters-a.png' : 'food-fighters-b.png',
  pos: `0% ${i % 5 * 25}%`,
  theme: FIGHTER_THEMES[name] || DEFAULT_THEME
}));

foods.push({
  id: foods.length,
  name: '육회비빔밥',
  tag: '노른자 파워 · 육회 챔피언',
  spriteRow: 0,
  spriteRows: 2,
  spriteCols: 3,
  sheet: 'yukhoe-fighter.png',
  pos: '0% 0%',
  theme: FIGHTER_THEMES['육회비빔밥']
});

foods.push({
  id: foods.length,
  name: '족발',
  tag: '쫀득한 한 방 · 핑크 리본 파이터',
  spriteRow: 0,
  spriteRows: 2,
  spriteCols: 3,
  sheet: 'jokbal-fighter.png',
  pos: '0% 0%',
  theme: FIGHTER_THEMES['족발']
});

const spriteStyle = f => f.sheet
  ? `background-image:url('${f.sheet}');background-size:${(f.spriteCols ?? 6) * 100}% ${f.spriteRows * 100}%;`
  : '';

const menuStorageKey = 'lunch-fighter-custom-menus-v1';
let customMenus = [];
try {
  const saved = JSON.parse(localStorage.getItem(menuStorageKey) || '[]');
  if (Array.isArray(saved)) {
    customMenus = saved
      .filter(x => x && typeof x.name === 'string' && x.name.trim().length > 0 && x.name.length <= 24)
      .slice(0, 24);
  }
} catch {}

for (const item of customMenus) {
  if (foods.some(f => f.name === item.name.trim())) continue;
  const id = foods.length;
  const spriteRow = id % 8;
  foods.push({
    id,
    name: item.name.trim(),
    tag: '추가 메뉴 · 공통 파이터',
    spriteRow,
    pos: `0% ${spriteRow * 100 / 7}%`,
    custom: true,
    theme: DEFAULT_THEME
  });
}

const $ = id => document.getElementById(id);
let selected = new Set(foods.map(f => f.id));
let rounds = [];
let roundIndex = 0;
let matchIndex = 0;
let timer = null;
let autoTimer = null;
let running = false;

const art = f =>
  `<div class="character ${f.custom ? 'neutral-character' : ''}" style="--pos:${f.pos};${spriteStyle(f)}" role="img" aria-label="${escapeHTML(f.name)} 파이터"></div>`;

function renderCards() {
  $('roster-total').textContent = foods.length;
  $('cards').innerHTML = foods.map(f => `
    <div class="menu-card-wrap">
      <button class="card ${selected.has(f.id) ? 'selected' : ''}" data-id="${f.id}" aria-pressed="${selected.has(f.id)}">
        <span class="check">${selected.has(f.id) ? '✓' : ''}</span>
        ${art(f)}
        <div class="card-info">
          <div>
            <span class="card-name">${escapeHTML(f.name)}</span>
            <span class="card-subtitle">${escapeHTML(f.tag)}</span>
          </div>
          <span class="card-number">${String(f.id + 1).padStart(2, '0')}</span>
        </div>
      </button>
      ${f.custom ? `<button class="delete-menu" data-delete="${f.id}" aria-label="${escapeHTML(f.name)} 메뉴 삭제">삭제 ×</button>` : ''}
    </div>
  `).join('');
  $('selected-count').textContent = `${selected.size}명 출전 준비 완료`;
  $('start').disabled = selected.size < 2;
  $('toggle').textContent = selected.size === foods.length ? '전체 해제' : '전체 선택';
}

$('cards').onclick = e => {
  const removal = e.target.closest('[data-delete]');
  if (removal) {
    deleteMenu(+removal.dataset.delete);
    return;
  }
  const card = e.target.closest('[data-id]');
  if (!card) return;
  const id = +card.dataset.id;
  selected.has(id) ? selected.delete(id) : selected.add(id);
  renderCards();
};

$('toggle').onclick = () => {
  selected = selected.size === foods.length ? new Set() : new Set(foods.map(f => f.id));
  renderCards();
};

function randomInt(n) {
  const a = new Uint32Array(1);
  const limit = 4294967296 - 4294967296 % n;
  do { crypto.getRandomValues(a); } while (a[0] >= limit);
  return a[0] % n;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildBracket(ids) {
  const size = 2 ** Math.ceil(Math.log2(ids.length));
  const byes = size - ids.length;
  const first = [];
  let p = 0;
  for (let i = 0; i < size / 2; i++) {
    const a = ids[p++];
    const b = i < byes ? null : ids[p++];
    first.push({ a, b, winner: b === null ? a : null, bye: b === null });
  }
  const result = [first];
  for (let len = size / 4; len >= 1; len /= 2) {
    result.push(Array.from({ length: len }, () => ({ a: null, b: null, winner: null, bye: false })));
  }
  return result;
}

function advanceWinner(r, m) {
  if (r + 1 >= rounds.length) return;
  const next = rounds[r + 1][Math.floor(m / 2)];
  next[m % 2 === 0 ? 'a' : 'b'] = rounds[r][m].winner;
}

function roundName(r) {
  const size = rounds[r].length * 2;
  return size === 2 ? '결승' : size === 4 ? '준결승' : `${size}강`;
}

function renderBracket() {
  $('bracket').innerHTML = rounds.map((matches, r) => `
    <div class="round-heading">${roundName(r)}</div>
    ${matches.map((m, i) => `
      <div class="match ${r === roundIndex && i === matchIndex ? 'active' : ''}">
        ${['a', 'b'].map(side => {
          const id = m[side];
          const f = foods[id];
          return `<div class="${m.winner !== null ? (id === m.winner ? 'winner' : 'loser') : id === null ? 'pending' : ''}">
            <span>${f ? escapeHTML(f.name) : m.bye ? '부전승' : '진출 대기'}</span>
            <span>${m.winner !== null && id === m.winner ? 'WIN' : ''}</span>
          </div>`;
        }).join('')}
      </div>
    `).join('')}
  `).join('');
}

function current() {
  return rounds[roundIndex]?.[matchIndex];
}

function displayMatch() {
  const m = current();
  const isFinal = roundIndex === rounds.length - 1;
  $('arena').className = isFinal ? 'arena final-stage' : 'arena';
  Combat.setup(foods[m.a], foods[m.b], { isFinal });
  $('round-label').textContent = isFinal ? '🏆 결승 · CHAMPIONSHIP FINAL' : `${roundName(roundIndex)} · ${matchIndex + 1}경기`;
  $('countdown').className = 'countdown';
  $('countdown').innerHTML = '10<span>SECONDS</span>';
  $('status').className = 'live';
  $('status').textContent = 'READY';
  renderBracket();
}

function seekMatch() {
  while (roundIndex < rounds.length) {
    while (matchIndex < rounds[roundIndex].length) {
      if (current().winner === null) return true;
      advanceWinner(roundIndex, matchIndex);
      matchIndex++;
    }
    roundIndex++;
    matchIndex = 0;
  }
  return false;
}

$('start').onclick = () => {
  if (selected.size < 2) return;
  rounds = buildBracket(shuffle([...selected]));
  roundIndex = 0;
  matchIndex = 0;
  for (let i = 0; i < rounds[0].length; i++) {
    if (rounds[0][i].bye) advanceWinner(0, i);
  }
  seekMatch();
  $('selection').hidden = true;
  $('tournament').hidden = false;
  $('champion').hidden = true;
  $('fight').hidden = false;
  $('fight').disabled = false;
  $('fight').textContent = '토너먼트 시작 →';
  $('status').className = 'live';
  $('status').textContent = 'READY';
  $('message').textContent = '선수 입장! 첫 경기를 시작하세요.';
  $('hint').textContent = '시작하면 결승까지 자동으로 진행됩니다.';
  displayMatch();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function startFight() {
  if (running || !current()) return;
  CombatSound.unlock();
  running = true;
  $('fight').disabled = true;
  $('fight').textContent = '경기 진행 중…';
  $('status').className = 'live fighting-badge';
  $('status').textContent = 'FIGHT!';
  const m = current();
  const winner = randomInt(2) === 0 ? m.a : m.b;
  Combat.start(winner === m.a ? 0 : 1, () => finishFight(winner));
}

function finishFight(winner) {
  running = false;
  const m = current();
  m.winner = winner;
  advanceWinner(roundIndex, matchIndex);
  $('status').className = 'live ko-badge';
  $('status').textContent = 'K.O.';
  $('message').textContent = `${foods[winner].name} 승리!`;
  renderBracket();

  if (roundIndex === rounds.length - 1) {
    $('arena').classList.add('finished');
    $('fight').hidden = true;
    $('hint').textContent = '오늘의 메뉴가 결정됐습니다!';
    $('champion').hidden = false;
    $('champion').innerHTML = `
      <div class="eyebrow">WINNER WINNER, LUNCH TIME</div>
      <h2>오늘 점심은 ${escapeHTML(foods[winner].name)}!</h2>
      <p>고민은 여기까지. 이제 맛있게 먹으러 가요.</p>
      <button class="primary" id="again">다시 한 판 ↻</button>
    `;
    $('again').onclick = reset;
    Combat.celebrate(foods[winner]);
    CombatSound.play('champion');
    return;
  }

  $('fight').textContent = '다음 경기 준비 중…';
  autoTimer = setTimeout(() => {
    matchIndex++;
    if (seekMatch()) {
      displayMatch();
      startFight();
    }
  }, 2400);
}

function reset() {
  Combat.stop();
  clearInterval(timer);
  clearTimeout(autoTimer);
  timer = null;
  autoTimer = null;
  running = false;
  rounds = [];
  $('selection').hidden = false;
  $('tournament').hidden = true;
  renderCards();
}

$('fight').onclick = startFight;
$('reset').onclick = reset;
renderCards();

$('share').onclick = async () => {
  const url = location.origin + location.pathname;
  try {
    if (navigator.share) {
      await navigator.share({
        title: '점심 파이터 — 오늘 뭐 먹지?',
        text: '메뉴 고르고 한 판 붙자! 🥊',
        url
      });
    } else {
      await navigator.clipboard.writeText(url);
      $('share').textContent = '링크 복사 완료 ✓';
      setTimeout(() => { $('share').textContent = '링크 공유 ↗'; }, 2200);
    }
  } catch (e) {
    if (e.name !== 'AbortError') {
      $('share').textContent = '주소창의 링크를 복사해 주세요';
    }
  }
};

function deleteMenu(id) {
  const food = foods[id];
  if (!food?.custom || running) return;
  const oldSelected = new Set(selected);
  foods.splice(id, 1);
  selected = new Set([...oldSelected].filter(x => x !== id).map(x => x > id ? x - 1 : x));
  foods.forEach((f, i) => { f.id = i; });
  let saved = true;
  try {
    localStorage.setItem(menuStorageKey, JSON.stringify(foods.filter(f => f.custom).map(f => ({ name: f.name }))));
  } catch {
    saved = false;
  }
  renderCards();
  $('menu-feedback').textContent = `${food.name} 메뉴를 삭제했습니다.${saved ? '' : ' 브라우저 저장이 불가능해 새로고침하면 다시 나타날 수 있어요.'}`;
}
