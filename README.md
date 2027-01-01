# Paper Crown

Шахматы с нуля. Герой, пешка Пип в бумажной короне, идёт через доску и хочет стать ферзём.

- `app/`: мини-приложение. 2 уровня, 15 уроков, 3 задачи на день (разминка для новичка или позиции из партий), партии с ботом и задачи из роликов. Обычные файлы, сборка не нужна.
- `tools/`: проверки уроков и бота, отбор задач из базы Lichess.
- `video/`: исходники роликов. В `01`, `02` и так далее лежат сцены, голос и звук каждого, в `kit` общие инструменты. Ролик собирает `video/build.sh 02`.

## Запуск

```sh
npx http-server . -p 8123 -c-1
```

Приложение откроется на http://localhost:8123/app/

Разделы: `#path`, `#daily`, `#play`, `#videos`. Задачи из роликов: `#rook`, `#shadow`, `#choice`. В Telegram то же самое пишут после `?startapp=`; адрес `pip` стоит в профилях каналов и ведёт в «Видео».

## Что где лежит в `app/`

| Файл | Что делает |
| --- | --- |
| `app.js` | экраны, уроки, партия, запуск в Telegram |
| `lessons.js` | тексты и позиции уроков, задачи из роликов |
| `coach.js` | слова тренера: почему это мат, чем закончилась задача, подсказки |
| `drill.js` | разминка дня из фигур, которые человек уже знает |
| `save.js` | складывает прогресс с телефона и планшета |
| `board.js`, `pieces.js`, `solo.js` | доска, рисунки фигур, ходы одной фигурой |
| `engine.js` | бот |
| `puzzles.js` | задачи дня из базы Lichess |

Перед каждым выпуском поднимите номер версии, иначе телефон может взять старый файл из памяти рядом с новым:

```sh
sed -i 's/?v=4/?v=5/g' app/*.js app/index.html
```

## Проверки

Нужны Node.js и Playwright, сервер должен быть запущен.

```sh
cd tools && npm ci
node test-lessons.mjs
node test-engine.mjs m
node e2e.cjs pawn rook bishop queen knight king value check escape mateq mater stale castle passant pip
node e2e2.cjs
node layout.cjs
node tg.cjs
```

`e2e.cjs` проходит уроки, `e2e2.cjs` повторяет целые сценарии, `layout.cjs` смотрит, что на маленьких экранах ничего не обрезано, `tg.cjs` запускает приложение так, как это делает Telegram. Снимки всех экранов делает `views.cjs`, они попадают в `tools/shots`. После выпуска `live.cjs` проверяет сам живой сайт.

## Чужие материалы

- [chess.js](https://github.com/jhlywa/chess.js), BSD-2-Clause, текст лицензии внутри `app/chess.js`
- Задачи из [открытой базы Lichess](https://database.lichess.org/), CC0
- Шрифт Rubik, SIL Open Font License, текст лицензии в `app/fonts/OFL.txt`
