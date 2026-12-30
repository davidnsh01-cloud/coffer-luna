# Как устроена SELENE

[Запуск и управление](README.md) · [Архитектура](ARCHITECTURE.md) · [Проверки](TESTING.md) · [Следующая задача](TASKS.md)

## Что открывает игрок

| Файл | Назначение |
| --- | --- |
| [index.html](index.html) | Вход в игру или сразу в бесплатный ангар `Selene.html?hangar=1` на GitHub Pages. Использует [planet.jpg](planet.jpg) и [selene.svg](selene.svg). |
| [Selene.html](Selene.html) | Готовая одиночная игра для сайта и автономного запуска. Сборщик создаёт этот файл целиком. |
| [selene.webmanifest](selene.webmanifest) | Запуск с иконки. Начальная страница `./Selene.html`. Вместе с сайтом публикуются `selene-180.png`, `selene-192.png` и `selene-512.png` из логотипа проекта. |
| [Coffer-Selene.html](Coffer-Selene.html) | Вход по старой ссылке с переходом к текущей игре. |
| [server.cjs](server.cjs), [start-lan.cmd](start-lan.cmd) | Отдельный сервер для совместной игры. Запускается на компьютере владельца мира. |
| [street.html](street.html) | Отдельный уличный прототип. Для обычной прогулки открой город в Selene.html. |

## Как собирается игра

[build.cjs](build.cjs) читает [шаблон](src/template.html), подставляет значок, стартовый экран, стили, Three.js, общую симуляцию и клиентские модули. Встраивает три текстуры WebP и девять звуков MP3, затем проверяет синтаксис скриптов. Точный список входных файлов и меток находится в сборщике.

```text
src/ + economy.js + selene.svg
              │
          build.cjs
              │
          Selene.html ───── GitHub Pages или локальный файл
              │
          server.cjs ────── общий мир в локальной сети
```

[economy.js](economy.js) работает и в браузере, и на сервере. Для сетевой игры нужны исходные модули и [neighbors.json](neighbors.json). Правила покупок и начислений меняй в общей логике, а отображение суммы и обработку нажатий проверяй в клиенте. Решение, которое влияет на игровой мир, должно воспроизводиться после загрузки сохранения и у второго участника.

## Где менять механику

Все пути в таблице ведут в [src/](src/). Начни с первого модуля в нужной строке.

| Задача | Основные файлы |
| --- | --- |
| Старт, интерфейс, обучение | [dawn.js](src/dawn.js), [dawn.html](src/dawn.html), [interface.css](src/interface.css), [theme.css](src/theme.css), [onboard.js](src/onboard.js) |
| Планета, города и уличная сеть | [geo.js](src/geo.js), [orbit.js](src/orbit.js), [access.js](src/access.js) |
| Мэр, работа, личные покупки, казна | [mayorEngine.js](src/mayorEngine.js), [mayorDesk.js](src/mayorDesk.js), [studio.js](src/studio.js) |
| Электричество и подземные сети | [conduits.js](src/conduits.js), [gridDesk.js](src/gridDesk.js), [gridArt.js](src/gridArt.js) |
| Дома, дворы и бизнес | [homes.js](src/homes.js), [yards.js](src/yards.js), [mainStreet.js](src/mainStreet.js), [factories.js](src/factories.js) |
| Редактор, планы этажей и интерьеры | [plotBook.js](src/plotBook.js), [roomPlans.js](src/roomPlans.js), [roomHost.js](src/roomHost.js), [rooms.js](src/rooms.js), [tenant.js](src/tenant.js) |
| Жители и занятия | [streetPeople.js](src/streetPeople.js), [neighbours.js](src/neighbours.js), [roomHost.js](src/roomHost.js) |
| Поворот камеры, управление, границы города | [streetPlay.js](src/streetPlay.js), [streetWorld.js](src/streetWorld.js), [terrainContact.js](src/terrainContact.js) |
| План парка, камни и препятствия | [parkland.js](src/parkland.js), [parks.js](src/parks.js), [fragment.js](src/fragment.js), [factories.js](src/factories.js) |
| Транспорт между городами, преобразование координат | [orbit.js](src/orbit.js), [streetWorld.js](src/streetWorld.js), [проверка Рейнтауна](trafficSpaceQA.cjs) |
| Разворот экрана, одиночная копия | [fullView.js](src/fullView.js), [mayorDesk.js](src/mayorDesk.js) |
| Парковка и стекло | [parkGuide.js](src/parkGuide.js), [vehicleGlass.js](src/vehicleGlass.js) |
| Двери, поиск места и навигация | [wayfinder.js](src/wayfinder.js), [mayorDesk.js](src/mayorDesk.js), [rooms.js](src/rooms.js), [shoreTrip.js](src/shoreTrip.js) |
| Адрес в другом городе, граф выездов, подсказки после границы | [intercity.js](src/intercity.js), [economy.js](economy.js), [streetWorld.js](src/streetWorld.js), [streetPlay.js](src/streetPlay.js) |
| Первая продажа и партии товаров | [onboard.js](src/onboard.js), [mayorEngine.js](src/mayorEngine.js), [mayorDesk.js](src/mayorDesk.js) |
| Прогулка, вода и открытка | [shoreTrip.js](src/shoreTrip.js), [waters.js](src/waters.js), [streetLens.js](src/streetLens.js) |
| Машина, столкновения, тоннели | [chassis.js](src/chassis.js), [impact.js](src/impact.js), [roadster.js](src/roadster.js), [motorCabin.js](src/motorCabin.js), [mountainRoad.js](src/mountainRoad.js) |
| Железная дорога и авиация | [regional.js](src/regional.js), [railway.js](src/railway.js), [airfield.js](src/airfield.js), [departures.js](src/departures.js) |
| Вода, берега, растения и снег | [waters.js](src/waters.js), [banks.js](src/banks.js), [botany.js](src/botany.js), [nearNature.js](src/nearNature.js), [winter.js](src/winter.js) |
| Погода, ночь, видимость и камера | [climate.js](src/climate.js), [nightField.js](src/nightField.js), [sight.js](src/sight.js), [streetLens.js](src/streetLens.js) |
| Фон звёздного неба | [galaxy.webp](src/galaxy.webp), [генератор](bakeGalaxy.cjs), [орбиты](src/orbit.js), [телескоп](src/skywatch.js) |
| Звуки города и природы | [audio.js](src/audio.js), [acoustics.js](src/acoustics.js), [звуковые материалы](STREET-ASSETS.md) |
| Положение светил и затмения | [solar.js](src/solar.js), [skywatch.js](src/skywatch.js), [streetSky.js](src/streetSky.js) |
| Межгородские заказы, сроки и остатки | [economy.js](economy.js), [orbit.js](src/orbit.js), [template.html](src/template.html) |
| Космодром, полёт и Луна | [launchGround.js](src/launchGround.js), [space.js](src/space.js), [flight.js](src/flight.js), [flight3d.js](src/flight3d.js), [lunarSurface.js](src/lunarSurface.js), [colony.js](src/colony.js) |
| Детали и стыки, симметрия, порядок сборки и прогноз | [space.js](src/space.js), [assembly.js](src/assembly.js) |
| Ангар и геометрия корабля | [workshop.js](src/workshop.js), [workshop.css](src/workshop.css), [hangar.js](src/hangar.js), [rocketArt.js](src/rocketArt.js) |
| Запись старта и лунной экспедиции | [reelTake.cjs](reelTake.cjs), [lunarTake.cjs](lunarTake.cjs), [lunarMix.py](lunarMix.py), [порядок съёмки](REELS.md) |
| Проверка поворота корпуса, сопел и RCS | [attitudeQA.cjs](attitudeQA.cjs), [lunarGuidanceQA.cjs](lunarGuidanceQA.cjs), [vectorViewQA.cjs](vectorViewQA.cjs) |
| Проверка старта, горизонта и подлёта | [portViewQA.cjs](portViewQA.cjs), [ascentQA.cjs](ascentQA.cjs), [cityAscentQA.cjs](cityAscentQA.cjs), [approachQA.cjs](approachQA.cjs) |
| Свободное падение, контакт с грунтом, отдельные амортизаторы и камера | [flightDynamicsQA.cjs](flightDynamicsQA.cjs), [suspensionQA.cjs](suspensionQA.cjs), [landingQA.cjs](landingQA.cjs) |
| Перелёт на Охрию, возврат и прогноз | [planetFlightQA.cjs](planetFlightQA.cjs), [planetViewQA.cjs](planetViewQA.cjs), [workshopQA.cjs](workshopQA.cjs) |

## Почему в корне столько скриптов

[qa.cjs](qa.cjs) ищет файлы `*QA.cjs` в корне и копирует нужные модули во временную папку `.qa/`. Перенос проверки в подпапку без изменения этого списка исключит её из общего запуска. [Проверка мира](worldQA.cjs) вынесена в отдельную группу. Сценарии `*Review.cjs` помогают проверять внешний вид, а `*Take.cjs` и `*Mix.py` используются для [съёмки](REELS.md). Готовые видео и тестовые миры остаются локально.

## Перед публикацией

1. В чистом клоне запусти `node build.cjs --check` и `npm test`. При расхождении изучи изменения в исходниках и готовой игре до пересборки.
2. После правок выполни `npm run build` и [проверки нужной механики](TESTING.md). Для браузерных тестов понадобятся Chrome и `npm ci`.
3. Просмотри `git diff --cached`. Включи все файлы, которые нужны для сборки, и обновлённый HTML. Оставь за пределами Git миры, локальные настройки, ссылки комнат, записи и резервные копии.
4. Проверь `git diff --cached --check` и сборку из чистой копии коммита. После публикации в `main` сравни файл на Pages с `HEAD:Selene.html` по [инструкции](TESTING.md). Обновление сайта не перезапускает серверы игроков.
