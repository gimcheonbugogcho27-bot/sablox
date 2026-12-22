#!/usr/bin/env bash
# 모든 자바스크립트 파일의 문법을 검사해요.
set -e
for f in server.js public/sw.js public/js/*.js public/games/*.js; do node --check "$f"; done
echo "문법 검사 통과"
