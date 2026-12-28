/* APK 전용: 화면은 앱 안 파일을 쓰고, /api 요청만 서버로 보낸다 */
(function () {
  'use strict';
  var S = window.FL_SERVER = window.FL_SERVER || 'https://floxland.onrender.com';
  var f = window.fetch.bind(window);
  window.fetch = function (input, init) {
    if (typeof input === 'string' && input.indexOf('/api/') === 0) input = S + input;
    return f(input, init);
  };
})();
