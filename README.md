# Coffer Luna

3D-градостроительный симулятор на вымышленной планете (одиночный режим и совместная игра по локальной сети).

## Играть в браузере

- **GitHub Pages:** https://davidnsh01-cloud.github.io/coffer-luna/
- **Автономный HTML-файл:** откройте `Coffer-Luna.html` в Chrome или Edge с поддержкой WebGL 2 (интернет и установка не требуются, прогресс сохраняется в хранилище браузера).

## Совместная игра (Co-op сервер)

Требуется Node.js 20 или новее (внешние зависимости не нужны).

- **Локально на одном компьютере:**
  ```bash
  node server.cjs
  ```
  По умолчанию сервер запускается на порту `48636`. Состояние мира сохраняется в `world.json`.
- **В локальной сети (Windows):** запустите `start-lan.cmd` и отправьте друзьям напечатанный LAN-адрес.

## Сборка и тесты

- Сборка автономного файла `Coffer-Luna.html` из исходников:
  ```bash
  node build.cjs
  ```
- Проверка экономического движка, орбитальных аппаратов и сетевого сервера:
  ```bash
  node engineQA.cjs
  node orbitQA.cjs
  node serverQA.cjs
  ```

## Структура и документация

- `src/template.html`, `src/orbit.js`, `src/geo.js`, `src/fragment.js`, `src/three.js` — клиентская часть и Three.js.
- `economy.js` — общий игровой движок.
- `server.cjs`, `tickets.cjs`, `neighbors.json` — мультиплеерный сервер и валидация талонов.
- Подробное описание игровых механик: [README.txt](./README.txt).
- Интеграция достижений Coffer: [COFFER.md](./COFFER.md).
- Лицензия Three.js: [THREE-LICENSE.txt](./THREE-LICENSE.txt).
