// English interface text. The English course itself lives in js/content.js.
// {x} inserts a value, {X} the same value with a capital, {p:acc} a piece or side name in a grammatical form.
// A key ending in 1 is used when n is 1.
const LANG_EN = (() => {
  const forms = n => ({ nom: n, acc: n, gen: n, w: 'white ' + n, b: 'black ' + n });
  return {
    label: 'EN', html: 'en',
    words: {
      p: forms('pawn'), n: forms('knight'), b_: forms('bishop'), r: forms('rook'), q: forms('queen'), k: forms('king'),
      White: { nom: 'White', gen: 'White' }, Black: { nom: 'Black', gen: 'Black' }
    },
    ui: {
      docTitle: 'First Moves chess', path: 'Path', play: 'Play', guide: 'Guide', language: 'Language', mainNav: 'Main',
      soundIsOn: 'Sound is on. Turn it off', soundIsOff: 'Sound is off. Turn it on', soundOn: 'Sound on', soundOff: 'Sound off',
      one: '{p:acc}', gap: ' ', listSep: ', ', listAnd: ' and ',
      // Board
      boardLabel: 'Chess board', star: 'star', canGo: 'can move here', promoLabel: 'Choose a piece for your pawn', promoAsk: 'Your pawn made it across. Turn it into:',
      // Lessons
      step: 'Step {i} of {n}', next: 'Next', nextUp: 'Next: {title}', finishLesson: 'Finish lesson', showMe: 'Show me', hint: 'Hint', startOver: 'Start over', back: 'Back', skip: 'Skip',
      tapYes: 'Yes, that is {x}.', tapAll: 'Yes, that is {x}. You found them all.', tapOther: 'That is a {x}. Try again.', tapEmpty: 'That is an empty square. Try again.', tapSquare: 'That is {x}. Letter first, then number.',
      tapMarked: 'It is the marked square. Tap it.',
      mustStop: 'You are in check, so your move has to stop it.', cantGo: 'That piece cannot move there. The dots show where it can go.',
      starsGo1: '{n} move so far, {k} to go.', starsGo: '{n} moves so far, {k} to go.', starsBest1: 'Done in {n} move. That is the shortest route.', starsBest: 'Done in {n} moves. That is the shortest route.',
      starsMore: 'Done in {n} moves. The shortest route takes {par}. Start over to try it, or move on.',
      seeReply: 'Good. See how your opponent answers.', finishIdea: 'Now finish the idea.', alsoWorks: '{san} works. {best} was the other good choice.',
      checkNotMate: 'That is check, but the king can still get out of it.', notCheck: 'That is not check. Checkmate always starts with a check.', noAttack: 'That does not attack the king yet.',
      goodToo: 'That is a good move too, but this exercise has something more direct.', stillBetter: 'You are still better after that, but there is something much stronger.', legalNotIt: 'That is a legal move, but not the one we are looking for.',
      playIt: 'Play {san}: {p:nom} from {from} to {to}.', lessonDone: 'Lesson complete', remember: 'Remember this:', repeat: 'Repeat lesson',
      // What goes wrong after a move
      rStale: 'That is stalemate: {foe:nom} has no legal move but is not in check. The game would be a draw.', rStronger: 'There is something stronger here.',
      rMate: '{foe:nom} would play {san}, and that is checkmate.', rForce: '{foe:nom} would play {san} and can force checkmate.', rTake: '{foe:nom} would play {san} and take your {p:acc}.', rWorse: '{foe:nom} would answer {san}, and you would be worse off.',
      rCross: '{foe:nom} would play {san}. That pawn reaches the last row and wins.', rRace: '{foe:nom} would play {san}, and one of those pawns gets through to the last row.',
      // Opening trainer
      follow: 'Follow along', memory: 'From memory', foePlayed: '{foe:nom} played {san}.', foeSoon: '{foe:nom} is about to move…', playSan: 'Play {san}', yourMove: 'Your move',
      openFollow: '{san} is legal, but this opening plays {you}. Follow the arrow.', openTold: 'The move is {you}. {why}', openRetry: 'Not {san}. Think about the hint above and try again.',
      openDone: 'Opening complete', openLearned: 'You played the whole opening. Now try it without the arrows.', openSlips1: 'Done from memory with {n} slip. One more round will fix that.', openSlips: 'Done from memory with {n} slips. One more round will fix that.', openPerfect: 'Perfect from memory. Now use it in a game.',
      practise: 'Practise from memory', playOn: 'Play on from here', replaces: 'Playing on replaces your unfinished game.',
      // New game
      newGame: 'New game', unfinished: 'You have an unfinished game against {name}.', continueIt: 'Continue it', opponent: 'Opponent', beaten: 'Beaten', level: 'Level {n}', yourSide: 'Your side', white: 'White', black: 'Black', random: 'Random',
      coachSet: 'Coach warns before mistakes', on: 'On', off: 'Off', start: 'Start game',
      // During a game
      drill: 'Checkmate drill', moves: 'Moves', drillStart: 'Your job: checkmate the lone king. Follow the steps below, and use a hint when you are stuck.', youWhite: 'You are White, so you move first.', youBlack: 'You are Black, so White moves first.',
      noMoves: 'Your moves will appear here.', computer: 'Computer', you: 'You', thinking: '{name} is thinking…',
      toEnd: 'Back to the end', toGame: 'Back to the game', showMove: 'Show the move', takeBack: 'Take back', flip: 'Flip board', restart: 'Restart', resign: 'Resign', resignSure: 'Really resign?',
      careful: 'Careful with {san}.', retake: 'Take it back', keepIt: 'Play it anyway', retaken: 'Good decision. Have another look.', undone: 'Move taken back.',
      moveMissed: '{san} is fine, but you had a checkmate starting with {best}.', moveSlip: 'You played {san}. {best} was the better choice.', moveGood: '{san} is a good move. {why}', moveOk: '{san} is playable. {best} was a little stronger. {why}',
      hintLook: 'Look at your {p:acc} on {from}. Where would it do the most good?', hintPlay: 'Play {san}. {why}',
      advMove: 'Your move.', advCastle: 'You can castle now. That is usually a good idea.', advCentre: 'First goal: put a pawn in the centre.', advKnights: 'Next goal: bring out your knights, toward the centre.', advKnight: 'Next goal: bring out your other knight, the one on {sq}.',
      advBishop: 'Next goal: bring out a bishop.', advClear: 'Next goal: clear the squares between king and rook, then castle.', advThink: 'Your move. Look at checks first, then captures, then threats.',
      // Pawn battle
      miniGame: 'Mini-game', tryMini: 'Want something shorter?', pawnStart: 'You are White, so you move first. Get one pawn to the last row before {name} does.', advPawn: 'Your move. Look for captures first, then for a pawn with a clear road.', playNext: 'Play {name}',
      overCross: 'Your pawn made it to the last row. You won!', overCrossed: 'An enemy pawn reached the last row first. You lost this one.', raceMissed: '{san} is fine, but {best} would have won the race for sure.', raceAgain: 'Play again and keep an eye on both sides of the board.',
      // After a game
      overResign: 'You resigned.', overLoss: 'Checkmate. You lost this one.', overWin: 'Checkmate. You won!', drawStale: 'A draw by stalemate.', drawFew: 'A draw: not enough pieces left to checkmate.', drawRep: 'A draw: the same position came up three times.', draw50: 'A draw by the fifty-move rule.',
      took: 'It took {n} moves.', drillAgain: 'Restart and follow the steps below.', moments: 'These moments mattered most. Practise them once and they will stick.', noSlips: 'No big mistakes in this game.',
      slip: 'Move {n}: you played {san}. Better was <strong>{best}</strong>. {why}', practiseThese: 'Practise these moments', again: 'Do it again',
      retryTitle: 'Moments from your game', retrySay: 'Move {n}. You played {san} here. Find something better.', retryHint: 'Look at your {p:acc}.', exactly: 'Exactly.',
      // Coach
      xMate: 'It is checkmate.', xCastle: 'Castling tucks the king into safety and brings a rook toward the centre.', xPromo: 'The pawn becomes a {p:acc}.', xFree: 'It wins a {p:acc} for free.', xUp: 'It takes a {p:acc}, which is worth more than what you give back.', xEven: 'It is an even trade for the {p:acc}.',
      xFork: 'It attacks the {list} at the same time. That is a fork.', xCheck: 'It gives check, so your opponent must respond.', xHit: 'It attacks the {p:acc} on {sq}.', xSafe: 'It gets your {p:acc} out of danger.', xGuard: 'It protects your {p:gen} on {sq}.',
      xDevelop: 'It brings a new {p:acc} into the game.', xCentre: 'It claims space in the centre.', xSupport: 'It supports the centre and opens a path for a bishop.', xRook: 'It puts the rook where it has more room to work.', xKing: 'It improves the position of your king.', xPawn: 'A useful pawn move that keeps everything protected.', xBetter: 'It gives your {p:acc} a better square.',
      xCross: 'The pawn reaches the last row, and that wins the game.', xRun: 'It moves a free pawn closer to the last row.', xPassed: 'No enemy pawn can stop this pawn any more.', xKingUp: 'It brings your king into the fight, where he can attack pawns and protect yours.', xChase: 'It brings your king closer to the dangerous pawn on {sq}.',
      gCentre: 'Put a pawn in the centre', gKnights: 'Bring out both knights', gBishop: 'Bring out a bishop', gCastle: 'Castle your king to safety',
      nCheck: 'You are in check. Move the king, block the line, or capture the attacker.', nDanger: 'Your {p:nom} on {sq} is in danger from the {by:nom} on {from}.', nGuarded: 'It is protected, but the trade would favour your opponent.', nLoose: 'Nothing protects it.', nWin: 'Look closely: one of {foe:gen}’s pieces can be won right now.',
      nCross: 'Look closely: you can win the game right now.', nClose: 'Danger! The pawn on {sq} is one step from the last row. Stop it now.', nWinPawn: 'Look closely: you can win a pawn right now.', nRunner: 'Watch the pawn on {sq}. None of your pawns can stop it, so use your king.', nFree: 'Your pawn on {sq} is free: no enemy pawn can stop it. Only the king can.',
      nRunnerAny: 'Watch the pawn on {sq}. None of your pawns can stop it, so block it or capture it with another piece.', nFreeAny: 'Your pawn on {sq} is free: no enemy pawn can stop it. Protect it and push it when it is safe.',
      // Home
      hero: 'Learn chess, one move at a time', heroText: 'Short lessons on a live board, then real games with a coach who warns you before a mistake. No experience needed.', heroStart: 'Start: {title}', heroGo: 'Continue: {title}', playGame: 'Play a game', resume: 'Resume game: {name}',
      progress: '{n} of {total} steps done', ofN: '{n} of {total}', done: 'Done', startTag: 'Start', scene: 'Chess pieces standing on a board', canMove: 'Where a piece on d4 can move: {p:nom}'
    },
    guide: {
      intro: 'Everything from the lessons on one page, for a quick look while you play.',
      piecesTitle: 'The pieces',
      pieces: {
        p: ['Pawn', '1 point', 'Moves forward one square, or two from its starting square. Captures one square diagonally forward. Promotes on the last row.'],
        n: ['Knight', '3 points', 'Two squares in a line, then one to the side. The only piece that jumps.'],
        b: ['Bishop', '3 points', 'Any distance diagonally. Stays on one colour all game.'],
        r: ['Rook', '5 points', 'Any distance along rows and columns. Best on open files.'],
        q: ['Queen', '9 points', 'Rook and bishop combined. Do not bring her out too early.'],
        k: ['King', 'Priceless', 'One square in any direction, never onto an attacked square. Castle him to safety early.']
      },
      duringTitle: 'What to do during a game',
      during: [
        ['In your first ten moves', ['Put a pawn in the centre.', 'Bring out knights and bishops, each to an active square.', 'Castle.', 'Connect your rooks by moving the queen off the back row.']],
        ['Before every move', ['What does my opponent’s last move threaten?', 'Checks: can I give one, and does it help?', 'Captures: is anything free?', 'After my move, can they take something?']],
        ['Later in the game', ['Ahead? Trade pieces, keep pawns.', 'Put rooks on open files.', 'With few pieces left, bring your king to the centre.', 'Push passed pawns, the ones no enemy pawn can stop.']]
      ],
      endsTitle: 'How a game ends',
      ends: [
        ['Win or loss', ['Checkmate: the king is attacked and cannot escape.', 'Resignation: a player gives up.']],
        ['Draw', ['Stalemate: no legal move, but not in check.', 'The same position occurs three times.', 'Fifty moves each without a capture or pawn move.', 'Neither side has enough pieces left to checkmate.']],
        ['Reading moves', ['Nf3: knight to f3. e4: pawn to e4.', 'x captures, + is check, # is checkmate.', 'O-O castles king’s side, O-O-O queen’s side.', 'e8=Q: the pawn becomes a queen.']]
      ],
      wordsTitle: 'Chess words',
      words: [
        ['Fork', 'One piece attacks two or more targets at once.'], ['Pin', 'A piece cannot move because something more valuable stands behind it.'], ['Skewer', 'The valuable piece is in front. When it moves, you take what is behind it.'],
        ['Discovered attack', 'Moving one piece opens a line for another.'], ['Back rank', 'The row where the pieces start. Kings often get trapped there.'], ['Development', 'Bringing pieces from their starting squares into play.'],
        ['Open file', 'A column without pawns, ideal for rooks.'], ['Material', 'The total value of the pieces each side has left.'], ['Trade', 'Both sides capture pieces of similar value.']
      ]
    }
  };
})();
if (typeof module !== 'undefined') module.exports = LANG_EN;
