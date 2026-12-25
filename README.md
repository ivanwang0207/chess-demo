# First Moves

An interactive chess course for complete beginners, in English, 繁體中文 and Polski. No install, no build step.

## Run it

Double-click `index.html`. It works offline; without a connection the page uses a system font.

## What is inside

| Part | Content |
| --- | --- |
| Learn the rules | 12 lessons: board, each piece, piece values, check, checkmate, castling, notation |
| Warm-up games | 4 short games that add one kind of piece at a time: pawns, knights, bishops, rooks. First pawn across wins |
| Start a game well | Opening goals plus 5 openings to follow, then repeat from memory |
| Win material | 6 tactics lessons: free pieces, forks, pins, skewers, checkmate patterns, mixed puzzles |
| Play real games | 2 checkmate drills and 4 computer opponents with a coach |

Progress, the current game and the chosen language are saved in the browser. On a first visit the app follows the browser's language.

## Code

| File | Job |
| --- | --- |
| `js/engine.js` | Chess rules, FEN and move notation |
| `js/ai.js` | Computer opponent and move judge, runs in a Web Worker |
| `js/coach.js` | Turns positions into plain-English advice |
| `js/content.js` | All lessons, puzzles, openings, mini-games and opponents, in English. Edit this to change the course |
| `js/lang/en.js`, `zh.js`, `pl.js` | Interface text, plus the course translation for Chinese and Polish |
| `js/i18n.js` | Picks the language and combines the course with its translation |
| `js/board.js`, `js/pieces.js` | Board interaction and piece drawings |
| `js/lesson.js`, `js/play.js`, `js/app.js` | Lessons, games, and the path, guide and saved progress |

## Test

```
node tests/run.js
```

Checks the rules engine against published move counts, plays the warm-up games between the computer opponents, proves every lesson position, puzzle solution and opening line, and compares each translation with the English text (missing lines, different moves or squares). Run it after editing `js/content.js` or a language file.
