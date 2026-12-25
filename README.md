# First Moves

An interactive chess course for complete beginners. No install, no build step.

## Run it

Double-click `index.html`. It works offline; without a connection the page uses a system font.

## What is inside

| Part | Content |
| --- | --- |
| Learn the rules | 12 lessons: board, each piece, piece values, check, checkmate, castling, notation |
| Start a game well | Opening goals plus 5 openings to follow, then repeat from memory |
| Win material | 6 tactics lessons: free pieces, forks, pins, skewers, checkmate patterns, mixed puzzles |
| Play real games | 2 checkmate drills and 4 computer opponents with a coach |

Progress and the current game are saved in the browser.

## Code

| File | Job |
| --- | --- |
| `js/engine.js` | Chess rules, FEN and move notation |
| `js/ai.js` | Computer opponent and move judge, runs in a Web Worker |
| `js/coach.js` | Turns positions into plain-English advice |
| `js/content.js` | All lessons, puzzles, openings and opponents. Edit this to change the course |
| `js/board.js`, `js/pieces.js` | Board interaction and piece drawings |
| `js/lesson.js`, `js/play.js`, `js/app.js` | Lessons, games, and the path, guide and saved progress |

## Test

```
node tests/run.js
```

Checks the rules engine against published move counts, and proves every lesson position, puzzle solution and opening line. Run it after editing `js/content.js`.
