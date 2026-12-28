/* FloxLand IB 퀴즈 — 게임 안에서 IB 학습자상 퀴즈·성찰·배지·게임 보상 */
/* IB 퀴즈 데이터 — 학습자상(10) + 게임 속 상황 문제 */
const TR = {
  inq:  { n: '탐구하는 사람', e: '🔍', d: '호기심을 갖고 스스로 질문하며 알아가요' },
  know: { n: '지식이 풍부한 사람', e: '📚', d: '여러 분야를 깊이 있게 알고 이해해요' },
  think:{ n: '생각하는 사람', e: '💡', d: '비판적·창의적으로 생각하고 문제를 풀어요' },
  comm: { n: '소통하는 사람', e: '💬', d: '생각을 여러 방법으로 표현하고 협력해요' },
  prin: { n: '원칙을 지키는 사람', e: '⚖️', d: '정직하고 공정하며 책임을 져요' },
  open: { n: '열린 마음을 가진 사람', e: '🌈', d: '다른 사람의 생각과 문화를 존중해요' },
  care: { n: '배려하는 사람', e: '💗', d: '공감하고 친절하게 다른 사람과 환경을 도와요' },
  risk: { n: '도전하는 사람', e: '🧗', d: '낯선 일에도 용기 내어 도전하고 끈기 있어요' },
  bal:  { n: '균형 잡힌 사람', e: '⚖️', d: '몸·마음·학습·휴식의 균형을 맞춰요' },
  refl: { n: '성찰하는 사람', e: '🪞', d: '내 배움과 행동을 돌아보고 더 나아져요' }
};
const COMMON = [
 { t:'inq', q:'새로운 것을 보면 "왜 그럴까?" 하고 스스로 질문을 만들어 알아보는 학습자상은?', o:['탐구하는 사람','도전하는 사람','균형 잡힌 사람','원칙을 지키는 사람'], a:0, e:'궁금한 것을 질문하고 스스로 찾아보는 것이 탐구하는 사람이에요.' },
 { t:'know', q:'한 가지 주제를 깊이 알고, 여러 분야와 연결해서 이해하는 사람은?', o:['소통하는 사람','지식이 풍부한 사람','배려하는 사람','성찰하는 사람'], a:1, e:'지식이 풍부한 사람은 다양한 분야의 지식을 깊이 있게 이해해요.' },
 { t:'think', q:'문제가 생겼을 때 여러 방법을 떠올리고, 어떤 방법이 가장 좋을지 따져 보는 사람은?', o:['생각하는 사람','열린 마음을 가진 사람','균형 잡힌 사람','도전하는 사람'], a:0, e:'비판적·창의적으로 생각해 해결 방법을 찾는 것이 생각하는 사람이에요.' },
 { t:'comm', q:'내 생각을 말, 글, 그림 등 여러 방법으로 전하고 친구의 말도 잘 듣는 사람은?', o:['성찰하는 사람','소통하는 사람','원칙을 지키는 사람','탐구하는 사람'], a:1, e:'잘 말하고 잘 듣고 협력하는 것이 소통하는 사람이에요.' },
 { t:'prin', q:'아무도 안 보는데도 규칙을 지키고, 잘못했을 땐 솔직하게 말하는 사람은?', o:['도전하는 사람','배려하는 사람','원칙을 지키는 사람','지식이 풍부한 사람'], a:2, e:'정직하고 공정하며 자기 행동에 책임지는 것이 원칙을 지키는 사람이에요.' },
 { t:'open', q:'나와 다른 생각이나 문화를 가진 친구의 의견도 존중하며 들어 보는 사람은?', o:['열린 마음을 가진 사람','균형 잡힌 사람','탐구하는 사람','생각하는 사람'], a:0, e:'다른 관점을 존중하고 배우려는 것이 열린 마음을 가진 사람이에요.' },
 { t:'care', q:'힘들어하는 친구를 보고 도와주고, 환경도 소중히 여기는 사람은?', o:['소통하는 사람','도전하는 사람','배려하는 사람','지식이 풍부한 사람'], a:2, e:'공감하고 친절하게 행동하는 것이 배려하는 사람이에요.' },
 { t:'risk', q:'처음 해 보는 어려운 일도 용기를 내서 시도하고, 실패해도 다시 하는 사람은?', o:['도전하는 사람','성찰하는 사람','원칙을 지키는 사람','균형 잡힌 사람'], a:0, e:'낯선 일에 용기 내어 도전하고 끈기를 갖는 것이 도전하는 사람이에요.' },
 { t:'bal', q:'공부·운동·놀이·휴식을 골고루 하며 몸과 마음을 챙기는 사람은?', o:['균형 잡힌 사람','탐구하는 사람','소통하는 사람','열린 마음을 가진 사람'], a:0, e:'몸과 마음, 배움과 휴식의 균형을 맞추는 것이 균형 잡힌 사람이에요.' },
 { t:'refl', q:'오늘 내가 한 일을 돌아보고 "다음엔 이렇게 해 봐야지" 하고 생각하는 사람은?', o:['배려하는 사람','성찰하는 사람','도전하는 사람','지식이 풍부한 사람'], a:1, e:'배움과 행동을 돌아보며 성장하는 것이 성찰하는 사람이에요.' },
 { t:'think', q:'PYP의 "핵심 개념" 중 "왜 그렇게 되었을까?"처럼 일이 생긴 까닭을 묻는 개념은?', o:['형태','원인','책임','연계'], a:1, e:'원인은 "왜 그렇게 되었을까?"를 묻는 핵심 개념이에요.' },
 { t:'inq', q:'PYP의 "핵심 개념" 중 "어떻게 변할까?"를 묻는 개념은?', o:['변화','관점','기능','형태'], a:0, e:'변화는 "어떻게 변할까?"를 묻는 핵심 개념이에요.' },
 { t:'open', q:'PYP의 "핵심 개념" 중 "다른 사람은 어떻게 볼까?"를 묻는 개념은?', o:['기능','연계','관점','책임'], a:2, e:'관점은 "다른 사람은 어떻게 볼까?"를 묻는 개념이에요.' },
 { t:'prin', q:'PYP의 "핵심 개념" 중 "우리는 어떤 책임이 있을까?"를 묻는 개념은?', o:['책임','형태','원인','변화'], a:0, e:'책임은 "우리는 어떻게 행동해야 할까?"를 묻는 개념이에요.' },
 { t:'know', q:'PYP의 "핵심 개념" 중 "서로 어떻게 연결되어 있을까?"를 묻는 개념은?', o:['형태','기능','연계','원인'], a:2, e:'연계는 사물과 생각이 서로 어떻게 이어지는지 묻는 개념이에요.' },
 { t:'comm', q:'IB의 "학습 접근 방법(ATL)"에 들어 있는 기술이 아닌 것은?', o:['사고 기술','소통 기술','자기 관리 기술','게임 점수 올리기 기술'], a:3, e:'ATL에는 사고·소통·사회성·자기 관리·연구 기술이 있어요.' },
 { t:'bal', q:'숙제와 게임 시간을 스스로 계획해서 지키는 것은 어떤 ATL 기술일까요?', o:['자기 관리 기술','소통 기술','연구 기술','사고 기술'], a:0, e:'계획하고 시간을 관리하는 것은 자기 관리 기술이에요.' },
 { t:'comm', q:'모둠 활동에서 친구들과 역할을 나누고 협력하는 것은 어떤 ATL 기술일까요?', o:['연구 기술','사회성 기술','자기 관리 기술','사고 기술'], a:1, e:'함께 일하고 협력하는 것은 사회성 기술이에요.' },
 { t:'inq', q:'궁금한 것을 책·인터넷·인터뷰로 알아내고 믿을 만한지 확인하는 것은 어떤 ATL 기술일까요?', o:['소통 기술','자기 관리 기술','연구 기술','사회성 기술'], a:2, e:'정보를 찾고 확인하는 것은 연구 기술이에요.' },
 { t:'know', q:'PYP의 초학문적 주제 중 "지구를 공유하기"와 가장 가까운 내용은?', o:['한정된 자원을 나누고 환경을 지키는 일','친구와 게임으로 대결하는 일','시계 보는 법을 배우는 일','옛날이야기를 외우는 일'], a:0, e:'"지구를 공유하기"는 한정된 자원, 환경, 모두의 권리를 함께 생각하는 주제예요.' },
 { t:'know', q:'PYP의 초학문적 주제 중 "우리가 자신을 표현하는 방법"과 가장 가까운 활동은?', o:['그림·음악·글로 내 생각과 감정 표현하기','쓰레기 분리배출 하기','날씨 관측하기','곱셈구구 외우기'], a:0, e:'이 주제는 문화·예술·생각과 감정을 표현하는 방법을 탐구해요.' },
 { t:'refl', q:'성찰할 때 가장 도움이 되는 질문은?', o:['오늘 무엇을 배웠고 다음엔 어떻게 해 볼까?','누가 제일 못했지?','어떻게 하면 안 들키고 이길까?','왜 나만 힘들까?'], a:0, e:'배운 것과 다음 행동을 생각하는 질문이 성찰을 도와요.' },
 { t:'care', q:'게임 채팅에서 친구가 실수했을 때 배려하는 사람이 할 말은?', o:['괜찮아, 다음에 같이 해 보자!','너 때문에 졌잖아.','아무도 너랑 안 해.','그것도 못 해?'], a:0, e:'배려하는 사람은 친구의 마음을 생각하며 따뜻하게 말해요.' },
 { t:'prin', q:'게임에서 버그를 발견했을 때 원칙을 지키는 사람의 행동은?', o:['이용하지 않고 알려 준다','몰래 계속 이용한다','친구에게만 알려 주고 같이 이용한다','일부러 더 크게 만든다'], a:0, e:'정직하고 공정한 행동은 버그를 이용하지 않고 알리는 거예요.' }
];
const BYGAME = {
 garden: [
  { t:'care', q:'🌱 정원에서 키운 채소를 수확했어요. 이웃 친구 밭은 아직 비어 있어요. 배려하는 행동은?', o:['씨앗을 나눠 주고 키우는 법을 알려 준다','내 채소만 비싸게 판다','친구 밭을 몰래 구경만 한다','아무 말도 안 한다'], a:0, e:'나눔과 도움이 배려예요.' },
  { t:'inq', q:'🌱 같은 씨앗인데 어떤 밭은 더 잘 자라요. 탐구하는 사람은 어떻게 할까요?', o:['물·햇빛·거름 같은 조건을 바꿔 가며 비교한다','그냥 운이라고 생각한다','포기한다','다른 사람 밭을 따라 한다고만 말한다'], a:0, e:'조건을 바꿔 비교하는 것이 탐구예요.' },
  { t:'know', q:'🌱 식물이 자라려면 꼭 필요한 것 세 가지에 가까운 것은?', o:['햇빛·물·양분','소음·그림자·모래','게임 점수·시간·돈','별빛·바람·소금'], a:0, e:'식물은 빛, 물, 양분(과 공기)으로 자라요.' }
 ],
 forest99: [
  { t:'risk', q:'🔥 99일 밤 숲에서 처음 보는 위험한 길을 가야 할 때 도전하는 사람은?', o:['준비물을 챙기고 계획을 세워 용기 내서 간다','아무 준비 없이 달려간다','무서워서 아예 시도하지 않는다','친구에게 대신 시킨다'], a:0, e:'도전은 무모함이 아니라 준비하고 용기 내는 거예요.' },
  { t:'care', q:'🔥 숲에서 길 잃은 아이를 만났어요. 배려하는 행동은?', o:['안심시키고 모닥불로 안전하게 데려간다','그냥 지나간다','내 자원만 챙긴다','웃으며 놀린다'], a:0, e:'어려운 사람을 돕는 것이 배려예요.' },
  { t:'bal', q:'🔥 밤새 쉬지 않고 숲을 탐험하면 힘이 떨어져요. 균형 잡힌 사람은?', o:['적당히 쉬고 먹으며 체력을 관리한다','무조건 쉬지 않는다','아예 아무것도 안 한다','남에게 모든 일을 시킨다'], a:0, e:'쉬기와 활동의 균형이 중요해요.' }
 ],
 petride: [
  { t:'care', q:'🐾 펫이 많아졌어요. 책임감 있게 돌보는 사람의 행동은?', o:['밥과 쉴 곳을 챙기며 끝까지 돌본다','귀찮아서 방치한다','좋은 펫만 챙긴다','일부러 괴롭힌다'], a:0, e:'펫을 끝까지 돌보는 것이 책임과 배려예요.' },
  { t:'prin', q:'🐾 친구가 펫 교환을 제안했어요. 원칙을 지키는 사람은?', o:['서로 이익이 되는지 정직하게 말하고 공정하게 교환한다','모른다고 속여 이득을 챙긴다','일부러 가치가 낮다고 거짓말한다','무조건 거절한다'], a:0, e:'공정하고 정직한 거래가 원칙이에요.' },
  { t:'inq', q:'🐾 어떤 알에서 희귀 펫이 더 자주 나오는지 궁금해요. 탐구하는 사람은?', o:['여러 번 기록하고 규칙이 있는지 비교한다','한 번만 해 보고 끝낸다','추측으로 단정한다','소문만 믿는다'], a:0, e:'기록하고 비교하는 것이 탐구예요.' }
 ],
 fisch: [
  { t:'prin', q:'🎣 어린 물고기가 잡혔어요. 지구를 공유하는 마음으로 가장 알맞은 행동은?', o:['놓아 주어 자원을 지킨다','전부 잡아 판다','일부러 잡아 버린다','친구 바다에서 잡는다'], a:0, e:'자원을 아껴 쓰는 것이 책임 있는 행동이에요.' },
  { t:'risk', q:'🎣 깊은 바다는 위험하지만 희귀한 물고기가 있어요. 도전하는 사람은?', o:['장비를 갖추고 계획해서 도전한다','준비 없이 뛰어든다','아예 가지 않는다','남에게 가라고 한다'], a:0, e:'준비된 도전이 좋은 도전이에요.' },
  { t:'know', q:'🎣 물고기가 사는 곳(강·바다)에 따라 달라지는 것에 가까운 것은?', o:['먹이와 생김새','게임 점수','내 이름','화면 밝기'], a:0, e:'서식지에 따라 먹이, 생김새, 행동이 달라져요.' }
 ],
 zombie: [
  { t:'comm', q:'🧟 좀비 웨이브에서 팀이 이기려면 어떤 소통이 가장 도움이 될까요?', o:['"왼쪽에 몰려와! 엄호해 줘" 하고 정확히 알려 준다','아무 말 없이 혼자 한다','화를 낸다','다른 이야기만 한다'], a:0, e:'정확하고 시기에 맞는 소통이 협력의 시작이에요.' },
  { t:'think', q:'🧟 탄약이 부족해요. 생각하는 사람은?', o:['좁은 길로 유인하고 효율적인 무기를 고른다','무조건 쏜다','포기한다','친구 탓을 한다'], a:0, e:'상황을 분석해 방법을 찾는 것이 사고예요.' },
  { t:'refl', q:'🧟 쓰러지고 나서 성찰하는 사람이 가장 먼저 하는 일은?', o:['어디서 실수했는지 떠올리고 다음 계획을 세운다','게임 탓을 한다','바로 같은 방식으로 다시 한다','화면을 끈다'], a:0, e:'실수를 돌아보고 다음 방법을 정하는 것이 성찰이에요.' }
 ],
 mm2: [
  { t:'prin', q:'🔪 마더 미스터리에서 반칙(핵)이 있다는 걸 알았어요. 원칙을 지키는 사람은?', o:['사용하지 않고 공정하게 겨룬다','나도 몰래 쓴다','친구에게 쓰라고 한다','자랑한다'], a:0, e:'공정한 경쟁이 원칙이에요.' },
  { t:'think', q:'🔪 누가 범인인지 단서를 모았어요. 생각하는 사람은?', o:['행동과 증거를 비교해 근거 있게 추리한다','기분대로 찍는다','제일 약한 사람을 의심한다','모두를 의심하고 아무도 안 믿는다'], a:0, e:'근거로 판단하는 것이 비판적 사고예요.' },
  { t:'care', q:'🔪 친구가 첫 판이라 규칙을 잘 몰라요. 배려하는 사람은?', o:['규칙을 쉽게 설명해 준다','못한다고 놀린다','무시한다','일부러 먼저 공격한다'], a:0, e:'새 친구를 돕는 것이 배려예요.' }
 ],
 doors: [
  { t:'risk', q:'🚪 어두운 방 다음 문 뒤에 뭐가 있을지 몰라요. 도전하는 사람은?', o:['단서를 살피고 침착하게 한 걸음 나아간다','눈을 감고 달린다','돌아서서 포기한다','친구를 앞세운다'], a:0, e:'용기와 침착함이 함께 필요해요.' },
  { t:'think', q:'🚪 열쇠가 하나뿐이고 문이 두 개예요. 생각하는 사람은?', o:['힌트를 비교해 어느 문이 맞을지 추론한다','아무 문이나 연다','열쇠를 버린다','소리만 지른다'], a:0, e:'단서를 비교해 추론하는 것이 사고예요.' },
  { t:'comm', q:'🚪 같이 하는 친구가 위험을 못 봤어요. 소통하는 사람은?', o:['"앞에 위험해! 잠깐 멈춰!" 하고 빠르게 알린다','말없이 지나간다','비웃는다','나중에 알려 준다'], a:0, e:'필요한 순간에 정확히 알리는 것이 소통이에요.' }
 ],
 feedthrow: [
  { t:'care', q:'🐮 동물들에게 먹이를 던져 줘요. 배려하는 사람은?', o:['모든 동물이 골고루 먹도록 나눠 준다','큰 동물만 챙긴다','일부러 멀리 던져 약 올린다','먹이를 낭비한다'], a:0, e:'모두를 생각하는 것이 배려예요.' },
  { t:'bal', q:'🐮 훈련만 계속하면 재미가 줄어요. 균형 잡힌 사람은?', o:['훈련·놀이·휴식을 번갈아 한다','쉬지 않고 한 가지만 한다','아무것도 하지 않는다','남에게 맡긴다'], a:0, e:'균형이 오래 즐겁게 해 줘요.' },
  { t:'inq', q:'🐮 어떤 던지기 각도가 가장 멀리 갈까요? 탐구하는 사람은?', o:['각도를 바꿔 여러 번 던지고 결과를 비교한다','한 번 던지고 끝낸다','운이라고 한다','남의 결과만 본다'], a:0, e:'변수를 바꿔 실험하는 것이 탐구예요.' }
 ],
 toh: [
  { t:'risk', q:'🗼 무지개 탑에서 떨어졌어요. 도전하는 사람은?', o:['어디가 어려웠는지 살펴보고 다시 시도한다','탑을 탓하며 그만둔다','친구를 밀어 올린다','일부러 치트를 쓴다'], a:0, e:'끈기 있게 다시 도전하는 것이 도전하는 사람이에요.' },
  { t:'prin', q:'🗼 지름길로 벽을 통과하는 오류를 찾았어요. 원칙을 지키는 사람은?', o:['이용하지 않고 정당한 방법으로 오른다','몰래 이용한다','친구에게 알려 같이 이용한다','일부러 퍼뜨린다'], a:0, e:'정직한 방법으로 도전하는 것이 원칙이에요.' },
  { t:'bal', q:'🗼 오래 도전하면 손이 아프고 집중이 떨어져요. 균형 잡힌 사람은?', o:['잠깐 쉬고 스트레칭한다','참고 계속한다','화를 낸다','밤새 한다'], a:0, e:'몸을 챙기는 것도 학습자의 일이에요.' }
 ],
 poop: [
  { t:'care', q:'💩 하수구 친구들이 열심히 일해요. 배려하는 사장은?', o:['고마워하고 쉬는 시간과 보상을 챙긴다','일만 시키고 무시한다','일부러 괴롭힌다','월급을 숨긴다'], a:0, e:'함께 일하는 사람을 존중하는 것이 배려예요.' },
  { t:'think', q:'💩 가판대가 부족해요. 생각하는 사장은?', o:['가장 많이 파는 곳에 먼저 투자한다','아무 곳에나 쓴다','돈을 쓰지 않는다','남이 하는 대로만 한다'], a:0, e:'데이터를 보고 효율적으로 선택하는 것이 사고예요.' },
  { t:'prin', q:'💩 손님에게 거스름돈을 잘못 많이 줬어요. 원칙을 지키는 사람은?', o:['정직하게 말하고 돌려받는다','모른 척한다','더 가져간다','손님을 탓한다'], a:0, e:'정직은 장사의 기본 원칙이에요.' }
 ],
 egg: [
  { t:'prin', q:'🥚 다른 친구의 알을 훔칠 수 있는 상황이에요. 게임 규칙 안에서 원칙을 지키려면?', o:['규칙이 허용하는 방법으로 공정하게 도전한다','규칙을 어기고 몰래 한다','친구를 속인다','일부러 방해한다'], a:0, e:'게임의 규칙도 약속이라 지켜야 해요.' },
  { t:'inq', q:'🥚 어떤 알이 더 희귀한 펫이 나올까 궁금해요. 탐구하는 사람은?', o:['기록해서 비교하고 규칙을 찾는다','소문만 믿는다','한 번만 해 본다','남의 결과를 따라만 한다'], a:0, e:'기록과 비교가 탐구예요.' },
  { t:'risk', q:'🥚 경비가 있는 곳으로 가야 해요. 도전하는 사람은?', o:['지형과 타이밍을 살펴 계획하고 시도한다','눈 감고 뛴다','포기한다','남을 대신 보낸다'], a:0, e:'계획된 도전이 성공 확률을 높여요.' }
 ],
 speed: [
  { t:'bal', q:'⌨️ 타이핑 연습을 너무 오래 하면 손목이 아파요. 균형 잡힌 사람은?', o:['중간중간 손을 풀고 쉰다','계속 한다','아파도 참는다','아예 안 한다'], a:0, e:'몸의 건강도 중요해요.' },
  { t:'refl', q:'⌨️ 오타가 많았어요. 성찰하는 사람은?', o:['어떤 글자에서 틀렸는지 확인하고 연습한다','키보드를 탓한다','그냥 다음 판을 한다','포기한다'], a:0, e:'원인을 찾아 개선하는 것이 성찰이에요.' },
  { t:'risk', q:'⌨️ 더 어려운 단계가 열렸어요. 도전하는 사람은?', o:['실수해도 괜찮다고 생각하고 도전한다','쉬운 것만 한다','남에게 시킨다','시도하지 않는다'], a:0, e:'어려운 단계에 도전하며 성장해요.' }
 ],
 tower: [
  { t:'risk', q:'🏰 아무도 못 깨는 타워는 매우 어려워요. 도전하는 사람은?', o:['한 층씩 연습하며 포기하지 않는다','한 번 해 보고 그만둔다','치트를 쓴다','남이 깨 주길 기다린다'], a:0, e:'끈기가 도전하는 사람의 힘이에요.' },
  { t:'refl', q:'🏰 같은 곳에서 계속 떨어져요. 성찰하는 사람은?', o:['왜 떨어지는지 원인을 생각하고 방법을 바꾼다','같은 방법으로 계속 한다','화를 낸다','포기한다'], a:0, e:'방법을 바꾸려면 먼저 돌아봐야 해요.' },
  { t:'open', q:'🏰 다른 친구가 나와 다른 방법으로 올라갔어요. 열린 마음을 가진 사람은?', o:['그 방법도 들어보고 시도해 본다','내 방법만 맞다고 한다','무시한다','비웃는다'], a:0, e:'다른 방법에서도 배워요.' }
 ],
 rivals: [
  { t:'prin', q:'🔫 라이벌 대전에서 이겼어요. 원칙을 지키는 사람은?', o:['공정하게 겨뤘음을 자랑스러워하고 상대에게 인사한다','상대를 비웃는다','반칙을 자랑한다','결과를 속인다'], a:0, e:'스포츠맨십도 원칙이에요.' },
  { t:'refl', q:'🔫 졌을 때 성찰하는 사람은?', o:['상대의 장점과 내 실수를 돌아본다','상대 탓을 한다','게임이 이상하다고 말한다','화면을 끈다'], a:0, e:'패배도 배움의 기회예요.' },
  { t:'comm', q:'🔫 팀전에서 가장 필요한 소통은?', o:['위치와 계획을 짧고 정확하게 알린다','말없이 각자 한다','욕한다','계속 수다만 떤다'], a:0, e:'정확한 소통이 팀을 강하게 해요.' }
 ],
 blockblast: [
  { t:'think', q:'🧩 블록 퍼즐에서 높은 점수를 얻으려면?', o:['다음 블록을 예상하며 줄이 완성되도록 계획한다','아무 곳에나 놓는다','눈 감고 한다','시간을 재지 않는다'], a:0, e:'미리 계획하는 것이 사고예요.' },
  { t:'bal', q:'🧩 퍼즐이 재미있어서 3시간 했어요. 균형 잡힌 사람은?', o:['적당한 시간에 멈추고 다른 활동도 한다','계속한다','밥도 안 먹는다','숙제를 미룬다'], a:0, e:'건강한 시간 관리가 균형이에요.' },
  { t:'refl', q:'🧩 게임이 끝났어요. 성찰하는 사람은?', o:['어떤 판단이 좋았는지 돌아본다','바로 닫는다','점수만 본다','남과 비교만 한다'], a:0, e:'어떤 선택이 좋았는지 돌아보면 더 잘할 수 있어요.' }
 ]
};
/* ===== 엔진 ===== */
(function () {
  'use strict';
  const inFrame = window.parent !== window;
  const KEY = 'sbxib_v1';
  const post = o => { try { parent.postMessage(o, '*'); } catch (e) { /* 무시 */ } };
  const load = () => { try { return Object.assign({ stars: {}, seen: {}, rounds: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { stars: {}, seen: {}, rounds: 0 }; } };
  const store = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 무시 */ } };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  function pick(game, st) {
    const gl = (BYGAME[game] || []).map((q, i) => ({ q, id: game + ':' + i }));
    const cl = COMMON.map((q, i) => ({ q, id: 'c:' + i }));
    const fresh = arr => { const f = arr.filter(x => !st.seen[x.id]); return f.length ? f : arr; };   // 안 푼 문제 먼저
    const out = [];
    if (gl.length) out.push(shuffle(fresh(gl))[0]);
    const pool = shuffle(fresh(cl));
    while (out.length < 3 && pool.length) out.push(pool.shift());
    return shuffle(out);
  }

  function mount(opt) {
    const game = opt.game;
    const css = document.createElement('style');
    css.textContent = '#ibBox{position:fixed;inset:0;z-index:85;background:#000c;display:none;align-items:center;justify-content:center;font-family:system-ui,sans-serif}#ibBox .ibc{background:#10213f;border:3px solid #34d399;border-radius:18px;padding:16px;width:min(94vw,460px);max-height:92vh;overflow:auto;color:#fff}#ibBox h3{margin:0 0 6px;font-size:18px}#ibBox p{margin:6px 0;line-height:1.5}#ibBox button{border:0;border-radius:12px;padding:11px 14px;font-weight:900;font-size:14px;margin:4px 0;cursor:pointer;width:100%;text-align:left}#ibBox .ibo{background:#1e3a5f;color:#fff;border:2px solid #355d8e}#ibBox .ibo.ok{background:#166534;border-color:#4ade80}#ibBox .ibo.no{background:#7f1d1d;border-color:#f87171}#ibBox .ibp{background:#34d399;color:#052e16;text-align:center}#ibBox .ibg{background:#334155;color:#fff;text-align:center}#ibBox .ibt{display:grid;grid-template-columns:1fr 1fr;gap:6px}#ibBox .ibt div{background:#1e3a5f;border-radius:10px;padding:7px;font-size:12px}#ibBox .ibt .got{background:#166534}#ibBox small{color:#9fb3d1}';
    document.head.appendChild(css);
    const box = document.createElement('div'); box.id = 'ibBox'; document.body.appendChild(box);
    const close = () => { box.style.display = 'none'; };
    const draw = html => { box.style.display = 'flex'; box.innerHTML = '<div class="ibc">' + html + '</div>'; };
    const cdKey = 'sbxibrw_' + game;
    const rwLeft = () => { let t = 0; try { t = +localStorage.getItem(cdKey) || 0; } catch (e) { /* 무시 */ } return Math.max(0, Math.ceil((t - Date.now()) / 1000)); };

    function badges(st) {
      let n = 0;
      const cells = Object.keys(TR).map(k => {
        const s = st.stars[k] || 0, got = s >= 3; if (got) n++;
        return '<div class="' + (got ? 'got' : '') + '">' + TR[k].e + ' <b>' + TR[k].n + '</b><br>' + '⭐'.repeat(Math.min(3, s)) + '☆'.repeat(Math.max(0, 3 - s)) + (got ? ' 배지!' : '') + '</div>';
      }).join('');
      return { n, html: '<div class="ibt">' + cells + '</div>' };
    }

    function home() {
      const st = load(), b = badges(st);
      draw('<h3>🌍 IB 탐험</h3><p>IB 학습자상 퀴즈를 풀며 <b>3개 별</b>을 모으면 배지를 얻어요.</p><p><small>내 배지 ' + b.n + '/10' + (b.n >= 10 ? ' · 🏅 IB 마스터!' : '') + '</small></p>' + b.html +
        '<button class="ibp" id="ibGo" style="margin-top:10px">▶ 퀴즈 시작 (3문제)</button><button class="ibg" id="ibX">닫기</button>');
      box.querySelector('#ibGo').onclick = () => round(0, pick(game, st), 0, []);
      box.querySelector('#ibX').onclick = close;
    }

    function round(i, qs, okN, stars) {
      const st = load(), item = qs[i], q = item.q;
      const idx = shuffle([0, 1, 2, 3]);
      draw('<h3>🌍 IB 퀴즈 ' + (i + 1) + '/3 · ' + TR[q.t].e + ' ' + TR[q.t].n + '</h3><p>' + esc(q.q) + '</p>' +
        idx.map((o, k) => '<button class="ibo" data-k="' + k + '">' + esc(q.o[o]) + '</button>').join(''));
      box.querySelectorAll('.ibo').forEach(btn => {
        btn.onclick = () => {
          const k = +btn.dataset.k, right = idx[k] === q.a;
          box.querySelectorAll('.ibo').forEach((b2, kk) => { b2.disabled = true; if (idx[kk] === q.a) b2.classList.add('ok'); });
          if (!right) btn.classList.add('no');
          st.seen[item.id] = Date.now();
          if (right) { st.stars[q.t] = (st.stars[q.t] || 0) + 1; stars.push(q.t); }
          store(st);
          const nx = document.createElement('div');
          nx.innerHTML = '<p>' + (right ? '✅ <b>정답!</b> ' + TR[q.t].e + ' 별 +1' : '❌ 아쉬워요.') + '</p><p><small>' + esc(q.e) + '</small></p><button class="ibp" id="ibNext">' + (i < 2 ? '다음 문제 ▶' : '결과 보기 ▶') + '</button>';
          box.querySelector('.ibc').appendChild(nx);
          box.querySelector('#ibNext').onclick = () => { const ok2 = okN + (right ? 1 : 0); i < 2 ? round(i + 1, qs, ok2, stars) : reflect(ok2, stars); };
        };
      });
    }

    function reflect(okN, stars) {
      const keys = Object.keys(TR);
      draw('<h3>🪞 성찰 시간</h3><p>맞힌 문제 <b>' + okN + '/3</b><br>오늘 내가 게임을 하며 가장 보여 준 학습자상은 무엇인가요? (정답 없음!)</p>' +
        keys.map(k => '<button class="ibo" data-k="' + k + '">' + TR[k].e + ' ' + TR[k].n + ' <small>— ' + TR[k].d + '</small></button>').join(''));
      box.querySelectorAll('.ibo').forEach(btn => {
        btn.onclick = () => {
          const st = load(); st.stars[btn.dataset.k] = (st.stars[btn.dataset.k] || 0) + 1; st.rounds = (st.rounds || 0) + 1; store(st);
          done(okN, btn.dataset.k);
        };
      });
    }

    function done(okN, chosen) {
      const st = load(), b = badges(st);
      let rw = '';
      if (okN >= 2 && opt.give) {
        const l = rwLeft();
        if (l > 0) rw = '<p><small>🎁 퀴즈 보상은 ' + Math.floor(l / 60) + '분 ' + (l % 60) + '초 뒤에 다시 받을 수 있어요.</small></p>';
        else {
          try { localStorage.setItem(cdKey, String(Date.now() + 300000)); } catch (e) { /* 무시 */ }
          let msg = ''; try { msg = opt.give() || ''; } catch (e) { console.error('SBXIB give', e); }
          rw = '<p>🎁 <b>IB 퀴즈 보상!</b> ' + esc(msg) + '</p>';
        }
      } else if (okN < 2 && opt.give) rw = '<p><small>2문제 이상 맞히면 게임 보상을 받아요.</small></p>';
      draw('<h3>🎉 오늘의 IB 탐험 끝!</h3><p>맞힌 문제 ' + okN + '/3 · 성찰: ' + TR[chosen].e + ' ' + TR[chosen].n + ' ⭐+1</p>' + rw + '<p><small>내 배지 ' + b.n + '/10' + (b.n >= 10 ? ' · 🏅 IB 마스터 달성!' : '') + '</small></p>' + b.html +
        '<button class="ibp" id="ibAgain" style="margin-top:10px">한 번 더 ▶</button><button class="ibg" id="ibX">닫기</button>');
      box.querySelector('#ibAgain').onclick = () => home();
      box.querySelector('#ibX').onclick = close;
    }

    addEventListener('message', e => { if (e.data && e.data.type === 'sablox-ib-open') home(); });
    post({ type: 'sablox-ib-ready', game });
    if (!inFrame) {                         // 단독 실행: 작은 버튼
      const b = document.createElement('button'); b.textContent = '🌍 IB';
      b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:35;border:2px solid #fff;border-radius:18px;background:#059669;color:#fff;font-weight:900;padding:6px 12px';
      b.onclick = home; document.body.appendChild(b);
    }
    /* ===== 게임 속 IB 스토리: 게임 진행 중 선택 상황이 나타나고, 선택이 실제 결과에 영향을 줘요 ===== */
    const SK = 'sbxibs_' + game;
    let lastFire = Date.now() - 60000, shown = 0;
    const seenSet = () => { try { return JSON.parse(localStorage.getItem(SK) || '[]'); } catch (e) { return []; } };
    function pickStory(kind) {
      const all = (window.SBXIB_STORY && window.SBXIB_STORY[game]) || [];
      let seen = seenSet();
      const ok = (x, i) => !seen.includes(i) && (kind === 'any' || x[0] === kind);
      let c = all.map((x, i) => [x, i]).filter(([x, i]) => ok(x, i));
      if (!c.length) { seen = []; try { localStorage.removeItem(SK); } catch (e) { /* 무시 */ } c = all.map((x, i) => [x, i]).filter(([x, i]) => ok(x, i)); }
      return c.length ? c[Math.floor(Math.random() * c.length)] : null;
    }
    function story(kind) {
      if (document.hidden || window.SBXIB_HOLD || box.style.display === 'flex') return false;
      const pk = pickStory(kind); if (!pk) return false;
      const [sc, idx] = pk; lastFire = Date.now(); shown++;
      try { document.exitPointerLock && document.exitPointerLock(); } catch (e) { /* 무시 */ }
      const badgeN = badges(load()).n, mul = 1 + 0.1 * badgeN;
      const order = shuffle([0, 1, 2]);
      draw('<h3>🌍 IB 이야기 · 핵심 개념: ' + esc(sc[1]) + '</h3><p>' + esc(sc[2]) + '</p><p><small>어떻게 할까요? 선택에 따라 게임 결과가 달라져요.</small></p>' +
        order.map((o, k) => '<button class="ibo" data-k="' + k + '">' + esc(sc[3][o][0]) + '</button>').join('') +
        '<button class="ibg" id="ibLater">나중에 할래요</button>');
      box.querySelector('#ibLater').onclick = () => { close(); lastFire = Date.now() - 100000; };
      box.querySelectorAll('.ibo').forEach(btn => {
        btn.onclick = () => {
          const ch = sc[3][order[+btn.dataset.k]], tr = ch[1];
          const st = load(); st.stars[tr] = (st.stars[tr] || 0) + 1; store(st);
          try { const sn = seenSet(); sn.push(idx); localStorage.setItem(SK, JSON.stringify(sn)); } catch (e) { /* 무시 */ }
          let fx = [];
          try {
            if (opt.ib) {
              if (ch[2] > 0 && opt.ib.gain) { const t = opt.ib.gain(ch[2] * mul); if (t) fx.push(t); }
              if (ch[3] > 0 && opt.ib.lose) { const t = opt.ib.lose(ch[3]); if (t) fx.push(t); }
            }
          } catch (e) { console.error('SBXIB fx', e); }
          draw('<h3>' + TR[tr].e + ' ' + TR[tr].n + ' ⭐+1</h3><p>' + esc(ch[4]) + '</p>' + (fx.length ? '<p><b>' + fx.map(esc).join(' &nbsp; ') + '</b></p>' : '') +
            (badgeN ? '<p><small>🏅 배지 ' + badgeN + '개 보너스 +' + (badgeN * 10) + '%</small></p>' : '') + '<button class="ibp" id="ibOk">계속하기 ▶</button>');
          box.querySelector('#ibOk').onclick = close;
        };
      });
      return true;
    }
    // 게임 사건(수확·부화·라운드 시작 등)에서 호출 → 확률적으로 이야기 등장
    function fire(kind) {
      const now = Date.now();
      if (now - lastFire < 130000) return false;
      if (Math.random() > 0.55) return false;
      return story(kind || 'e');
    }
    // 시간이 지나도 사건이 안 일어나면 시간 이야기가 나타나요
    setInterval(() => {
      const idle = Date.now() - lastFire;
      if (idle > 200000) story('t') || (idle > 360000 && story('any'));
    }, 15000);
    window.SBXIB.fire = fire; window.SBXIB.story = story;
    if (!window.SBXIB_STORY) { const sc = document.createElement('script'); sc.src = '/games/ibstory.js?v=2'; document.head.appendChild(sc); }
    window.SBXIB.home = home;
  }
  window.SBXIB = { mount, TR, fire: () => false, story: () => false };
})();
