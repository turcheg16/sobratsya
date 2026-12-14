#!/bin/zsh
cd -- "$(dirname -- "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
  python3 serve.py
else
  print 'Для запуска нужен Python 3. Либо открой sobratsya.html двойным щелчком.'
fi
print 'Нажми Enter, чтобы закрыть окно.'
read -r
