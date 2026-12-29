# Paper Crown

Шахматы с нуля. Герой, пешка Пип в бумажной короне, идёт через доску и хочет стать ферзём.

- `app/`: мини-приложение. 2 уровня по 7 уроков, 3 задачи на день, партии с ботом. Обычные файлы, сборка не нужна.
- `tools/`: проверки уроков и бота, отбор задач из базы Lichess.
- `video/`: исходники первого ролика. Сцены, звук и субтитры собирает `video/build.sh`.

## Запуск

```sh
npx http-server . -p 8123 -c-1
```

Приложение откроется на http://localhost:8123/app/

## Проверки

Нужны Node.js и Playwright, сервер должен быть запущен.

```sh
cd tools && npm ci
node test-lessons.mjs
node test-engine.mjs m
node e2e.cjs pawn rook bishop queen knight king value check escape mateq mater stale castle pip
node e2e2.cjs
```

## Чужие материалы

- [chess.js](https://github.com/jhlywa/chess.js), BSD-2-Clause, текст лицензии внутри `app/chess.js`
- Задачи из [открытой базы Lichess](https://database.lichess.org/), CC0
- Шрифт Rubik, SIL Open Font License
