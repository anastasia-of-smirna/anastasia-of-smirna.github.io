# Анастасия Смирнова · 3D Technical Artist

[Открыть портфолио](https://anastasia-of-smirna.github.io/)

Интерактивная зимняя комната, коллекция стеклянных игрушек и кейс автоматизации сборки 3D-ассетов по фотографиям.

## Что можно попробовать

- В [комнате](https://anastasia-of-smirna.github.io/) включите огни на ёлке, лампу, камин и гирлянду. Потяните сцену, чтобы изменить ракурс.
- В [навыках](https://anastasia-of-smirna.github.io/skills.html) выберите логотип и поверните игрушку за него. Отражения HDR-окружения меняются при повороте.
- В [кейсе](https://anastasia-of-smirna.github.io/case.html) выберите этап, чтобы проследить путь от фотографии до ассета в Unity.

## Реализация

Сайт работает на статическом хостинге. Используются JavaScript, Three.js, WebGL 2 и GLSL.

- Геометрия комнаты хранится в двоичных файлах с разностным кодированием и gzip. Браузер распаковывает данные через DecompressionStream.
- Для комнаты подготовлено восемь наборов освещения. Сначала загружается тёмная сцена, затем в фоне подготавливается полностью освещённая. Остальные состояния запрашиваются по мере необходимости.
- Пламя, искры и снег анимируются отдельно. Для игрушек используются упрощённые меши, карты материалов и HDR-освещение.
- Шрифты, модели и библиотеки размещены вместе с сайтом.

## Локальный запуск

Из корня репозитория выполните команду и откройте [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Сборка и установка npm-пакетов не требуются. GitHub Pages публикует корень ветки main.

## Материалы и библиотеки

- [Three.js](https://threejs.org/) · [MIT](vendor/three-LICENSE.txt)
- [Manrope](assets/fonts/manrope-LICENSE.txt) и [IBM Plex Mono](assets/fonts/ibm-plex-mono-LICENSE.txt) · SIL Open Font License
- Огонь адаптирован из [3D Fire, XorDev](https://mini.gmshaders.com/p/turbulence).
- Снег основан на [Shadertoy 4cXGDs](https://www.shadertoy.com/view/4cXGDs). Алгоритм адаптирован для отрисовки частиц в Three.js. [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).
