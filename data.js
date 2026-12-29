// 수업 정보는 이 파일만 고치면 됩니다.
const COURSES = [
  {
    id: 'trap', name: '선지판별', book: 'TRUE OR TRAP', img: 'img/trap.webp', shot: 'img/book-trap.webp',
    desc: '선지 다섯 개를 하나씩 본문 근거로 판정합니다. 틀린 선지가 만들어지는 다섯 가지 유형을 익혀, 어디가 본문과 다른지 짚어 냅니다.',
    days: '월·수', time: '15:30~16:50', dates: '1/11~2/24', on: ['1/11', '1/13', '1/18', '1/20', '1/25', '1/27', '2/1', '2/3', '2/15', '2/17', '2/22', '2/24'], fee: '250,000원', bookFee: '10,000원', seats: '20명',
    parts: ['흑석고 기출 경향 분석', '오답 선지 판정', '실전 연습', '유의어·반의어 암기'],
    plan: ['선지 다섯 개를 모두 판정하기', '반대로 뒤집은 선지 1', '반대로 뒤집은 선지 2', '주체와 대상을 바꾼 선지', '원인과 결과를 바꾼 선지', '시기와 순서, 조건을 바꾼 선지', '본문에 없는 말을 덧붙인 선지', '중간 점검', '맞는 것 2개 고르기', '맞지 않는 것 2개, 답이 없는 질문', '사례에 적용하기', '파이널 테스트']
  },
  {
    id: 'words', name: '패러프레이징', book: 'BEYOND WORDS', img: 'img/words.webp', shot: 'img/book-words.webp',
    desc: '흑석고 내신은 본문의 말을 다른 말로 바꿔서 냅니다. 바꾸는 방법 다섯 가지를 익혀, 처음 보는 표현에서도 같은 뜻을 찾아냅니다.',
    days: '화·목', time: '15:30~16:50', dates: '1/12~2/25', on: ['1/12', '1/14', '1/19', '1/21', '1/26', '1/28', '2/2', '2/4', '2/16', '2/18', '2/23', '2/25'], fee: '250,000원', bookFee: '10,000원', seats: '20명',
    parts: ['기출 경향 파악', '같은 뜻 매칭 훈련', '실전문제 적용', '유의어·반의어 암기'],
    plan: ['정답은 본문의 대용표현을 쓴다', '같은 뜻의 다른 단어 1', '같은 뜻의 다른 단어 2', '품사를 바꾼 표현', '문장 구조를 바꾼 표현', '넓게 묶거나 좁게 풀어 쓴 표현', '부정과 비교로 바꾼 표현', '중간 점검', '빈칸, 본문 단어가 든 오답', '함축 의미와 영영풀이', '요약문과 제목, 주제', '파이널 테스트']
  }
];
const PRICE = { one: '250,000원', book: '10,000원', both: '400,000원', bothFull: '500,000원' }; // 두 특강을 함께 신청하면 both, 교재비 무료
// 공개용 키입니다. 명단은 이 키로 읽을 수 없고, 신청 함수만 부를 수 있습니다.
const API = 'https://jpanpwbdlhsxnyaldddm.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_TwTgMSbRvRhIakES1ame-g_KZNBeXsw';
async function rpc(fn, body, headers) {
  const r = await fetch(API + fn, { method: 'POST', body: JSON.stringify(body || {}), headers: Object.assign({ apikey: KEY, 'Content-Type': 'application/json', 'Content-Profile': 'orunhomework' }, headers) });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
}
