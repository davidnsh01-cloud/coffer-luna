# SELENE · Материалы для прогулки

## За рулём · звуки

Девять файлов MP3 из src встроены в Selene.html. Они созданы для SELENE через Sound, подготовлены для игры и воспроизводятся локально. Браузер запускает звук после первого действия игрока.

- grove.mp3, drizzle.mp3, shore.mp3, ignition.mp3 и motor.mp3 дают фон улицы, воду, запуск и базовый тон мотора.
- Из семи новых исходных эффектов собраны три игровых файла. В streets.mp3 раздельно размечены шаги по твёрдой поверхности и по листве, открытие и закрытие двери машины, лёгкий и сильный удары. Петли coast.mp3 и throttle.mp3 добавляют к мотору звук движения в салоне и разгона под нагрузкой.
- В roadSounds.mp3 находятся девять участков одной записи для игры. Они получены из прежних исходных эффектов SELENE. Два участка выровнены по частоте вращения исходного двигателя до 3000 и 4200 об/мин. Остальные собраны из фрагментов листвы, шагов, воды, дождя, городской атмосферы и контакта металла. Для бесшовного повтора оставлено по 100 мс запаса по краям. В сборку попадает только готовый файл MP3, 24 кГц, моно.
- Разметка фрагментов, смешивание по оборотам, фильтры, раннее эхо тоннеля и дополнительные звуки Web Audio находятся в [acoustics.js](src/acoustics.js). При замене roadSounds.mp3 проверь времена в `bands` и перекрытия циклов. При замене streets.mp3 проверь границы всех фрагментов и начало каждого шага.

Обе текстуры созданы встроенным инструментом ImageGen для этой версии игры. В `SELENE-source.zip` сохранены игровые файлы. Команда `node build.cjs` встраивает их в `Selene.html`, так что во время игры сеть не нужна. Исходные изображения переведены из PNG в WebP с сохранением исходных размеров. Кадры для ролика сняты в самой игре.

| Файл внутри архива | Верхний ряд | Нижний ряд |
| --- | --- | --- |
| [src/leaves.webp](src/leaves.webp) | Ветви берёзы, хвоя | Луговая трава, широколиственные ветви |
| [src/materials.webp](src/materials.webp) | Кирпич, кора | Доски, газон |

## Листва и трава

Запрос для `src/leaves.webp`

```text
Create one square high-resolution photorealistic game foliage CUTOUT texture atlas on true transparent alpha for a 3D city game. A strict 2 by 2 grid of four equally sized invisible square cells. No border, NO typography or labels, no lines, no soil, no scenery, no background, no glow or shadow. Each quadrant contains ONE isolated, richly detailed, fresh, natural plant cluster, centered in its own quadrant filling 93% of it, within the edges; the 4 clusters NEVER overlap. Bottom of every cluster at the bottom centre of its quadrant. Top left: a broad outward spray of branching birch twigs with many small individual bright yellow-green to mid green delicate oval leaves, airy open gaps in the silhouette. Top right: a rich evergreen fir branch fan with many forked sprays and soft mid-green needles, main twig growing from the bottom centre upward. Bottom left: low tuft of many slender curved meadow grass blades in fresh green, curling outward, a few fine tan seed stalks, stems beginning along the bottom edge, no roots. Bottom right: a bushy spray of medium green beech / oak leaves illuminated by diffuse white light in varying directions, 40-70 leaves, branches visible between leaves, wider than high. Original PBR botanical game cutouts, fine vein and edge detail, natural varying tones, interesting individual leaf shape. Soft even illumination with clear separation of individual leaves, neutral color cast, no hard shadow. Exactly four separate clusters. Everything outside the silhouettes MUST be transparent.
```

## Поверхности

Запрос для `src/materials.webp`

```text
A single square PBR albedo texture atlas intended for a 3D game's repeating material textures, visually divided into EXACT 2 x 2 equally sized square quadrants, each texture fills its entire quadrant, the corners touch. NO padding or borders, NO text, NO frame, NO margins. Four flat perfectly front-facing matte photoreal diffuse surface scans. Top left quadrant: evenly spaced running bond aged small clay red-brown bricks on a facade, about 19 horizontal courses, straight grout joints and charming fine surface irregularity, subtle color variation, light ash grey mortar. Top right quadrant: strong vertical rough furrowed bark of a mature hardwood tree, brown-taupe with fine natural streaks, no branches and no scene. Bottom left quadrant: warm honey brown oiled hardwood boards, narrow horizontal parallel boards one above another, natural timber grain, knots, fine thin joints. Bottom right quadrant: dense lush mixed meadow lawn shot straight down, tiny clover, many individual slender dark and light olive green short blades randomly interwoven, photoreal ground covering. No directional lighting or cast shadows or perspective, no edge wear around the quadrants, evenly lit throughout. All surfaces are uniform in tone, edge-to-edge tiling albedo, so they can repeat seamlessly.
```
