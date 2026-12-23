/* 학교에서 바꿔 쓰는 값. 비워 두면 홈 아래에 문의 줄이 나오지 않아요. */
window.SABLOX_SITE = {
  operator: '',     // 운영자 (학교·학급 이름)
  teacherName: '김화진 선생님',  // 선생님 이름
  also: '김지유',  // 홈 문의 줄에 함께 적을 이름
  contact: 'gimcheonbugogcho27@gmail.com', // 연락처 (이메일이나 학교 전화)
  youtube: 'https://m.youtube.com/@SABLOX-ADMIN' // 유튜브 채널 (비우면 구독 버튼이 사라져요)
};
/* 약관·개인정보 문서의 빈칸 채우기: <span data-site="teacherName">담임 선생님</span> */
document.querySelectorAll('[data-site]').forEach(function (el) {
  var v = window.SABLOX_SITE[el.getAttribute('data-site')]; if (v) el.textContent = v;
});
