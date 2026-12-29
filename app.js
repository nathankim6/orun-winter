const $ = id => document.getElementById(id);
const picked = new Set();

const days = (c, m) => c.on.filter(d => d.startsWith(m + '/')).map(d => d.split('/')[1]).join(', ');
const wday = d => '일월화수목금토'[new Date(2027, d.split('/')[0] - 1, d.split('/')[1]).getDay()];

$('courses').innerHTML = COURSES.map(c => `
<article class="card" data-id="${c.id}">
  <img src="${c.img}" alt="${c.book}" width="1080" height="539">
  <div class="in">
    <h2>${c.name}</h2>
    <p class="desc">${c.desc}</p>
    <dl>
      <div><dt>시간</dt><dd>${c.days} ${c.time} <small>회당 80분</small></dd></div>
      <div><dt>기간</dt><dd>${c.dates} <small>설 연휴(2/6~2/9) 휴강</small></dd></div>
      <div><dt>수업일</dt><dd>1월 ${days(c, 1)}일<br>2월 ${days(c, 2)}일<br><small>총 12회, 16시간</small></dd></div>
      <div><dt>수강료</dt><dd>${c.fee}</dd></div>
      <div><dt>교재</dt><dd>${c.book} <small>자체 제작, 교재비 ${c.bookFee}</small></dd></div>
      <div><dt>정원</dt><dd>${c.seats}</dd></div>
    </dl>
    <details><summary>날짜별 12차시 커리큘럼 보기</summary>
      <ol class="plan">${c.plan.map((p, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><time>${c.on[i]} (${wday(c.on[i])})</time><span>${p}</span></li>`).join('')}</ol>
      <p class="parts"><b>교재 구성</b><br>${c.parts.join(' → ')}</p>
      <img class="shot" src="${c.shot}" alt="${c.book} 교재 화면" loading="lazy" width="1000" height="${c.id === 'trap' ? 516 : 468}">
    </details>
    <button class="pick" type="button" aria-pressed="false"><i aria-hidden="true"></i><span>${c.name} 선택</span></button>
  </div>
</article>`).join('');

const priceHtml = n => n === 2
  ? `<div><span>수강료</span><b><s>${PRICE.bothFull}</s> ${PRICE.both}</b></div><div><span>교재비</span><b><s>20,000원</s> 무료</b></div>`
  : `<div><span>수강료</span><b>${PRICE.one}</b></div><div><span>교재비</span><b>${PRICE.book}</b></div><p>다른 특강도 함께 신청하면 두 과목 ${PRICE.both}, 교재비는 무료입니다.</p>`;

let formSeen = false;
function render() {
  const list = COURSES.filter(c => picked.has(c.id));
  document.querySelectorAll('.card').forEach(el => {
    const on = picked.has(el.dataset.id), b = el.querySelector('.pick');
    el.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    b.lastElementChild.textContent = COURSES.find(c => c.id === el.dataset.id).name + (on ? ' 선택함' : ' 선택');
  });
  $('chosen').innerHTML = list.length
    ? list.map(c => `<li data-id="${c.id}"><b>${c.name}</b><span>${c.days} ${c.time}</span></li>`).join('')
    : '<li class="none">위에서 들을 수업을 선택해 주세요.</li>';
  $('price').hidden = !list.length; $('price').innerHTML = list.length ? priceHtml(list.length) : '';
  $('barText').textContent = list.length === 2 ? `두 특강 ${PRICE.both}, 교재비 무료` : list.map(c => c.name + ' ' + PRICE.one).join('');
  const bar = list.length > 0 && !formSeen && !$('main').hidden;
  $('bar').hidden = !bar; document.body.classList.toggle('has-bar', bar);
}
$('courses').addEventListener('click', e => {
  const b = e.target.closest('.pick'); if (!b) return;
  const id = b.closest('.card').dataset.id;
  picked.has(id) ? picked.delete(id) : picked.add(id);
  say(''); render();
});
new IntersectionObserver(es => { formSeen = es[0].isIntersecting; render(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('apply'));
render();

function say(t) { $('msg').textContent = t; $('msg').hidden = !t; }

const WHY = {
  too_many: '접수가 잠시 멈췄습니다. 10분 뒤에 다시 신청해 주세요.',
  invalid: '학생 이름을 확인해 주세요.'
};
$('apply').addEventListener('input', () => say(''));
let busy = false;
async function submit(courses) {
  if (busy) return;
  const name = $('name').value.trim();
  if (name.length < 2) { say('학생 이름을 적어 주세요.'); return $('name').focus(); }
  busy = true; say(''); $('send').disabled = $('no').disabled = true; $('send').textContent = '보내는 중…';
  try {
    const r = await rpc('special_lecture_apply', { p_name: name, p_courses: courses, p_memo: $('memo').value.trim() || null });
    r.ok ? finish(r, name) : say(WHY[r.reason] || WHY.invalid);
  } catch (e) { say('연결이 원활하지 않아 접수되지 않았습니다. 잠시 뒤 다시 눌러 주세요.'); }
  busy = false; $('send').disabled = $('no').disabled = false; $('send').textContent = '특강 신청하기';
}
$('apply').addEventListener('submit', e => {
  e.preventDefault();
  if (!picked.size) return say('들을 수업을 먼저 선택해 주세요. 신청하지 않으시면 아래 버튼을 눌러 주세요.');
  submit([...picked]);
});
$('no').addEventListener('click', () => submit([]));

function finish(r, name) {
  const got = COURSES.filter(c => r[c.id]), wait = got.some(c => r[c.id] === 'wait');
  $('done').innerHTML = `
    <img src="img/${got.length ? 'bird' : 'magnifier'}.webp" alt="" width="560" height="${got.length ? 269 : 306}">
    <h2>${got.length ? '신청이 접수되었습니다' : '답변해 주셔서 감사합니다'}</h2>
    <p class="who">학생 이름 <b id="who"></b></p>
    ${got.length ? `<ul class="chosen">${got.map(c => `<li data-id="${c.id}"><b>${c.name}${r[c.id] === 'wait' ? ' (대기)' : ''}</b><span>${c.dates} ${c.days} ${c.time}</span></li>`).join('')}</ul>${wait ? '' : `<div class="price">${got.length === 2 ? priceHtml(2) : priceHtml(1).replace(/<p>.*<\/p>/, '')}</div>`}` : '<p>이번 특강은 신청하지 않는 것으로 접수했습니다.</p>'}
    ${wait ? '<p>정원이 차서 대기로 접수된 수업이 있습니다. 자리가 나면 연락드리겠습니다.</p>' : ''}
    <p class="fine">내용을 바꾸시려면 같은 이름으로 다시 신청해 주세요. 마지막 내용으로 저장됩니다. 이름을 잘못 적으셨다면 학원으로 알려 주세요.</p>
    <button class="no" type="button" onclick="location.reload()">다시 신청하기</button>`;
  $('who').textContent = name;
  $('main').hidden = true; document.querySelector('.top p').hidden = document.querySelector('.deal').hidden = true; $('done').hidden = false; render();
  scrollTo(0, 0); $('done').focus({ preventScroll: true });
}
