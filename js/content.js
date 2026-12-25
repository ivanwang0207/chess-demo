// All teaching content. tests/content.js checks every position, solution and line against the engine.
//
// Step types:
//   info   text plus a position
//   tap    tap the listed squares in order
//   stars  move one kind of piece to collect every star (or capture every enemy piece); par = fewest moves
//   move   find a move. ok: accepted moves | goal: 'mate' | 'check' | 'any' | 'safe' | line: your move, reply, your move...
//   quiz   opts: [answer, correct?, explanation]
// A position comes from `fen`, or from `after` (moves played from the start).

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const STAGES = [
  { id: 'rules', title: 'Learn the rules', text: 'How each piece moves, what check means, and how a game is won.' },
  { id: 'mini', title: 'Warm-up games', text: 'Short games that add one kind of piece at a time, until you are ready for the full board.' },
  { id: 'openings', title: 'Start a game well', text: 'What to do with your first ten moves, four openings you can rely on, and the trap everyone tries once.' },
  { id: 'tactics', title: 'Win material', text: 'The short tricks that decide almost every beginner game.' },
  { id: 'play', title: 'Play real games', text: 'Finish off won positions, then beat four computer opponents with a coach beside you.' }
];

const LESSONS = [
  /* ------------------------------------------------ Rules ------------------------------------------------ */
  {
    id: 'board', stage: 'rules', icon: 'wp', title: 'The board', sub: 'Names of the squares and how to set up',
    keep: 'Light square in the right-hand corner, and each queen starts on her own colour.',
    steps: [
      { t: 'info', fen: START_FEN, say: 'Two armies face each other: White and Black. White always moves first. After that you take turns, one move at a time.' },
      { t: 'info', fen: '8/8/8/8/8/8/8/8 w - - 0 1', glow: ['e4'], arrows: [['e1', 'e4'], ['a4', 'e4']], say: 'Every square has a name. The letter runs left to right, a to h. The number runs bottom to top, 1 to 8. The marked square is e4: column e, row 4.' },
      { t: 'tap', fen: '8/8/8/8/8/8/8/8 w - - 0 1', taps: ['e4', 'c6', 'g2'], say: 'Your turn. Find the square with this name and tap it.' },
      { t: 'info', fen: START_FEN, glow: ['h1', 'd1', 'd8'], say: 'Two checks when you set up a real board. A light square goes in the right-hand corner nearest you. Each queen stands on her own colour: the white queen on a light square, the black queen on a dark one.' },
      { t: 'tap', fen: START_FEN, taps: ['d1', 'e1', 'a8'], names: ['White’s queen', 'White’s king', 'a black rook'], say: 'Find this piece and tap it.' }
    ]
  },
  {
    id: 'rook', stage: 'rules', icon: 'wr', title: 'The rook', sub: 'Straight lines, any distance',
    keep: 'Rooks move in straight lines and love open space.',
    steps: [
      { t: 'info', fen: '8/8/8/8/3R4/8/8/8 w - - 0 1', arrows: [['d4', 'd8'], ['d4', 'd1'], ['d4', 'a4'], ['d4', 'h4']], say: 'The rook moves in straight lines: up, down, left or right, as far as it likes.' },
      { t: 'stars', fen: '8/8/8/8/8/8/8/R7 w - - 0 1', piece: 'r', stars: ['a6', 'f6'], par: 2, say: 'Collect both stars. Drag the rook, or tap it and then tap a square.' },
      { t: 'stars', fen: '8/8/8/8/P7/8/8/R7 w - - 0 1', piece: 'r', stars: ['a8'], par: 3, say: 'A rook cannot jump. Your own pawn is in the way, so find a route around it.' },
      { t: 'stars', fen: '8/8/3p3p/8/8/8/7p/3R4 w - - 0 1', piece: 'r', par: 3, say: 'To capture, move onto a square with an enemy piece. That piece leaves the board and yours takes its place. Capture all three pawns.' }
    ]
  },
  {
    id: 'bishop', stage: 'rules', icon: 'wb', title: 'The bishop', sub: 'Diagonals, any distance',
    keep: 'A bishop never leaves the colour it starts on. Your two bishops cover one colour each.',
    steps: [
      { t: 'info', fen: '8/8/8/8/3B4/8/8/8 w - - 0 1', arrows: [['d4', 'g7'], ['d4', 'a7'], ['d4', 'g1'], ['d4', 'a1']], say: 'The bishop moves diagonally, as far as it likes. This one is on a dark square, and it will stay on dark squares for the whole game.' },
      { t: 'stars', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', piece: 'b', stars: ['g5', 'e7'], par: 2, say: 'Collect both stars.' },
      { t: 'stars', fen: '8/8/8/8/8/8/8/5B2 w - - 0 1', piece: 'b', stars: ['b5', 'e8', 'h5'], par: 3, say: 'Three stars, three moves. Can you do it?' }
    ]
  },
  {
    id: 'queen', stage: 'rules', icon: 'wq', title: 'The queen', sub: 'Rook and bishop in one piece',
    keep: 'The queen is your strongest piece. That also makes her the piece you least want to lose.',
    steps: [
      { t: 'info', fen: '8/8/8/8/3Q4/8/8/8 w - - 0 1', arrows: [['d4', 'd8'], ['d4', 'd1'], ['d4', 'a4'], ['d4', 'h4'], ['d4', 'g7'], ['d4', 'a7'], ['d4', 'g1'], ['d4', 'a1']], say: 'The queen moves like a rook or like a bishop: any straight line or diagonal, any distance.' },
      { t: 'stars', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', piece: 'q', stars: ['d7', 'h3', 'a3'], par: 3, say: 'Collect all three stars.' },
      { t: 'stars', fen: '8/1p4p1/8/8/8/1Q4p1/8/8 w - - 0 1', piece: 'q', par: 3, say: 'Capture all three pawns, one move each.' }
    ]
  },
  {
    id: 'king', stage: 'rules', icon: 'wk', title: 'The king', sub: 'One step at a time, never into danger',
    keep: 'Lose the king and you lose the game, so the king may never step onto an attacked square.',
    steps: [
      { t: 'info', fen: '8/8/8/8/3K4/8/8/8 w - - 0 1', glow: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'], say: 'The king moves one square in any direction. He is slow, but he is the most important piece on the board.' },
      { t: 'stars', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', piece: 'k', stars: ['f2', 'f3', 'e4'], par: 3, say: 'Walk the king to all three stars.' },
      { t: 'move', fen: '8/8/8/8/3K4/8/8/4r3 w - - 0 1', goal: 'any', warn: ['e3', 'e4', 'e5'], say: 'The black rook controls the whole e-file, so the marked squares are forbidden. Move your king to a safe square.', miss: 'The rook attacks that square, so the king is not allowed to go there.', done: 'Safe. The app will never let you make an illegal king move, but a good player sees the danger first.' }
    ]
  },
  {
    id: 'knight', stage: 'rules', icon: 'wn', title: 'The knight', sub: 'An L shape that jumps',
    keep: 'Two squares one way, one square to the side. A knight always lands on the opposite colour.',
    steps: [
      { t: 'info', fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', glow: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'], say: 'The knight moves in an L: two squares in a straight line, then one square to the side. From d4 it can reach the eight marked squares.' },
      { t: 'stars', fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', piece: 'n', stars: ['c3', 'e4', 'f6'], par: 3, say: 'Hop to all three stars.' },
      { t: 'stars', fen: '8/8/8/8/8/8/5PPP/6N1 w - - 0 1', piece: 'n', stars: ['f3', 'e5', 'g4'], par: 3, say: 'The knight is the only piece that can jump over others. The pawns in front of it are no problem.' },
      { t: 'stars', fen: '8/8/8/8/3N4/8/8/8 w - - 0 1', piece: 'n', stars: ['d5'], par: 3, say: 'A small puzzle: the star is right next door, but a knight needs three moves to get there. Find a route.' }
    ]
  },
  {
    id: 'pawn', stage: 'rules', icon: 'bp', title: 'The pawn', sub: 'Forward to move, sideways to capture',
    keep: 'Pawns never move backwards, so think before you push one.',
    steps: [
      { t: 'info', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', arrows: [['e2', 'e4']], glow: ['e3', 'e4'], say: 'A pawn moves one square straight forward. On its very first move it may go two squares instead.' },
      { t: 'stars', fen: '8/8/8/8/8/8/4P3/8 w - - 0 1', piece: 'p', stars: ['e4', 'e5'], par: 2, say: 'Collect both stars with the pawn.' },
      { t: 'stars', fen: '8/8/8/8/2p5/3p4/4P3/8 w - - 0 1', piece: 'p', par: 2, say: 'Pawns capture differently from how they move: one square diagonally forward. Capture both black pawns.' },
      { t: 'quiz', fen: '8/8/8/4p3/4P3/8/8/8 w - - 0 1', say: 'Can the white pawn on e4 move?', opts: [['Yes, it captures on e5', false, 'Pawns only capture diagonally. The black pawn is straight ahead.'], ['No, it is blocked', true, 'A pawn cannot move forward onto an occupied square, and there is nothing to capture diagonally.'], ['Yes, it can go backwards', false, 'Pawns never move backwards.']] },
      { t: 'move', fen: '8/4P3/8/8/8/2k5/8/6K1 w - - 0 1', ok: ['e8=Q', 'e8=R', 'e8=B', 'e8=N'], say: 'A pawn that reaches the far side turns into a queen, rook, bishop or knight. This is called promotion. Push the pawn.', done: 'Most of the time you want a queen. This is why a single extra pawn can win a game.' }
    ]
  },
  {
    id: 'value', stage: 'rules', icon: 'bq', title: 'What pieces are worth', sub: 'Know a good trade from a bad one',
    keep: 'Pawn 1, knight 3, bishop 3, rook 5, queen 9.',
    steps: [
      { t: 'info', fen: '8/8/8/8/8/8/8/PNBRQ3 w - - 0 1', say: 'A rough price list helps you judge trades. Pawn 1, knight 3, bishop 3, rook 5, queen 9. The king has no price, because you can never give him up.' },
      { t: 'move', fen: '6k1/5ppp/4p3/3r4/8/1B6/PP3PPP/6K1 w - - 0 1', line: ['Bxd5'], say: 'Your bishop (3) can take a rook (5). Black will take back, and you still come out ahead. Make the trade.', hint: 'Look along the bishop’s diagonal.', done: 'You give up 3 points and win 5. Good trade.' },
      { t: 'quiz', fen: '2b3k1/1p3ppp/8/8/8/1Q6/5PPP/6K1 w - - 0 1', arrows: [['b3', 'b7']], say: 'Should your queen take the pawn on b7?', opts: [['Yes, it is a free pawn', false, 'Look at the bishop on c8. It protects b7 and would take your queen.'], ['No, the bishop would take my queen', true, 'You would win 1 point and lose 9. Always ask: can they take back?']] },
      { t: 'move', fen: '6k1/5pp1/3p3p/n3b3/8/8/5PPP/4Q1K1 w - - 0 1', line: ['Qxa5'], say: 'Your queen can take the bishop or the knight. One is protected, the other is free. Take the free one.', hint: 'Which of the two has no black piece ready to take back?', wrong: { Qxe5: 'The pawn on d6 protects that bishop and takes your queen.' }, done: 'The knight had no protection. Free pieces like this decide most beginner games.' }
    ]
  },
  {
    id: 'check', stage: 'rules', icon: 'bk', title: 'Check', sub: 'Three ways out when your king is attacked',
    keep: 'In check? Move away, block, or capture the attacker.',
    steps: [
      { t: 'info', fen: '4k3/8/8/8/8/8/4R3/4K3 b - - 0 1', arrows: [['e2', 'e8', 'bad']], say: 'When a piece attacks the king, the king is in check. The player in check must deal with it immediately. No other move is allowed.' },
      { t: 'move', fen: '4k3/8/8/8/8/8/R7/4K3 w - - 0 1', goal: 'check', say: 'Give check with your rook.', hint: 'Put the rook on the same row or column as the black king.', done: 'Check. Black now has to respond.' },
      { t: 'move', fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', goal: 'any', say: 'Now you are in check. Way out number one: move the king to a safe square.', miss: 'That square is still attacked by the rook. Leave the e-file.', done: 'The king stepped out of the rook’s line.' },
      { t: 'move', fen: '6k1/8/8/8/8/3B4/5PPP/3r2K1 w - - 0 1', line: ['Bf1'], say: 'Way out number two: block. Put a piece between the rook and your king.', hint: 'The bishop can reach f1.', miss: 'That does not stop the check. Something has to stand on e1 or f1.', done: 'The bishop shields the king.' },
      { t: 'move', fen: '6k1/8/8/8/6B1/8/5PPP/3r2K1 w - - 0 1', line: ['Bxd1'], say: 'Way out number three, and often the best: capture the piece that gives check.', hint: 'Follow your bishop’s diagonal down to the first row.', miss: 'That does not stop the check. Can something capture the rook?', done: 'No attacker, no check, and you won a rook.' }
    ]
  },
  {
    id: 'mate', stage: 'rules', icon: 'wk', title: 'Checkmate and stalemate', sub: 'How games are won, and how wins slip away',
    keep: 'Check with no way out is checkmate. No legal move without check is stalemate, a draw.',
    steps: [
      { t: 'info', fen: '3R2k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', arrows: [['d8', 'g8', 'bad']], say: 'The black king is in check and has no way out: his own pawns block him, nothing can go in between, and nothing can take the rook. That is checkmate, and White wins.' },
      { t: 'move', fen: '7k/8/5K2/8/8/8/6Q1/8 w - - 0 1', goal: 'mate', say: 'Give checkmate in one move.', hint: 'Bring the queen right next to the black king, on a square your own king protects.', done: 'Your king protects the queen, so she cannot be captured. This is the most common checkmate of all.' },
      { t: 'move', fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', goal: 'mate', say: 'One rook already locks the king on the last row. Finish with the other one.', hint: 'Give check along the last row with the b-rook.', done: 'One rook guards the 7th row, the other attacks the 8th. This is called the ladder.' },
      { t: 'quiz', fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', say: 'It is Black’s turn. Is this checkmate?', opts: [['Yes, White wins', false, 'Look again: nothing attacks the king on h8, so he is not in check.'], ['No, it is a draw', true, 'Black is not in check but has no legal move. That is stalemate, and the game is drawn even though White has an extra queen.']] },
      { t: 'move', fen: '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', goal: 'mate', say: 'Same position, one move earlier. Find the move that wins instead of the one that draws.', hint: 'The winning move must be a check.', wrong: { Qf7: 'That is stalemate again. Black has no legal move but is not in check, so it is a draw.' }, done: 'When you are far ahead, always check that your opponent still has a legal move.' }
    ]
  },
  {
    id: 'special', stage: 'rules', icon: 'br', title: 'Castling and en passant', sub: 'Two special moves everyone should know',
    keep: 'Castle early in almost every game. En passant only works straight after the two-square push.',
    steps: [
      { t: 'info', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', arrows: [['e1', 'g1'], ['h1', 'f1', 'alt']], say: 'Castling moves two pieces at once. The king goes two squares toward a rook, and the rook hops to his other side. It makes your king safe and wakes up the rook.' },
      { t: 'move', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', line: ['O-O'], say: 'Castle on the king’s side: move the king from e1 to g1.', hint: 'Move the king two squares to the right. The rook follows by itself.', done: 'The king is tucked behind his pawns.' },
      { t: 'move', fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1', line: ['O-O-O'], say: 'You can also castle on the queen’s side. Move the king from e1 to c1.', hint: 'Move the king two squares to the left.', done: 'Same idea, longer way for the rook.' },
      { t: 'info', fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', glow: ['e1', 'f1', 'g1'], say: 'Castling is allowed only if neither the king nor that rook has moved, the squares between them are empty, and the king does not start on, cross, or land on an attacked square.' },
      { t: 'quiz', fen: '4k3/8/b7/8/8/8/5PPP/4K2R w K - 0 1', say: 'Can White castle here?', opts: [['Yes', false, 'Follow the bishop’s diagonal from a6. It hits f1, the square the king has to cross.'], ['No, the king would cross an attacked square', true, 'The bishop on a6 controls f1. Once that diagonal is blocked, castling is possible again.']] },
      { t: 'move', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', last: ['d7', 'd5'], line: ['exd6'], say: 'En passant: Black just pushed the d-pawn two squares and landed beside your pawn. For this one turn, you may capture it as if it had moved only one square. Take it.', hint: 'Move your pawn diagonally to d6, the square the black pawn skipped.', done: 'Rare, but legal, and now it will never surprise you.' }
    ]
  },
  {
    id: 'notation', stage: 'rules', icon: 'bn', title: 'Reading moves', sub: 'What Nf3, Bxc6 and O-O mean',
    keep: 'Piece letter plus square. No letter means a pawn. x is a capture, + is check, # is checkmate.',
    steps: [
      { t: 'info', fen: START_FEN, arrows: [['g1', 'f3'], ['e2', 'e4']], say: 'Moves are written as a piece letter and a square. K king, Q queen, R rook, B bishop, N knight. Pawns have no letter. So Nf3 means knight to f3, and e4 means pawn to e4.' },
      { t: 'move', fen: START_FEN, line: ['Nf3'], say: 'Play Nf3.', hint: 'N is the knight. Which knight can reach f3?', done: 'Exactly.' },
      { t: 'move', after: 'e4 e5 Nf3 Nc6 Bb5 a6', line: ['Bxc6'], say: 'An x means capture. Play Bxc6.', hint: 'The bishop on b5 captures on c6.', done: 'Right. You will also see O-O for castling, + for check and # for checkmate.' }
    ]
  },

  /* ----------------------------------------------- Openings ----------------------------------------------- */
  {
    id: 'principles', stage: 'openings', icon: 'wp', title: 'Your first ten moves', sub: 'Three goals that work in every opening',
    keep: 'Centre, develop, castle. Follow these three goals and you will reach a good position without memorising anything.',
    steps: [
      { t: 'info', fen: START_FEN, glow: ['d4', 'e4', 'd5', 'e5'], say: 'You do not need to memorise openings to start well. You need three goals: take the centre, bring out your pieces, and castle. The marked squares are the centre.' },
      { t: 'move', fen: START_FEN, ok: ['e4', 'd4'], say: 'Goal one, the centre. Move a pawn two squares onto a marked centre square.', glow: ['d4', 'e4'], hint: 'Push the pawn in front of your king or your queen two squares.', done: 'From the centre your pieces reach both sides of the board. That pawn also opened a path for a bishop.' },
      { t: 'move', after: 'e4 e5', ok: ['Nf3', 'Nc3'], say: 'Goal two, bring out your pieces. Start with a knight, and place it toward the centre.', hint: 'Knights belong on f3 and c3, not on the edge.', wrong: { Nh3: 'A knight on the edge reaches only half as many squares. Aim for the centre.', Na3: 'A knight on the edge reaches only half as many squares. Aim for the centre.' }, done: 'On f3 the knight also attacks the pawn on e5. Developing with a threat is even better.' },
      { t: 'move', after: 'e4 e5 Nf3 Nc6', ok: ['Bc4', 'Bb5'], say: 'Now the bishop. Put it on an active diagonal and clear the way for castling.', hint: 'The bishop on f1 can go to c4 or b5.', done: 'Knight and bishop are out, so the squares between king and rook are empty.' },
      { t: 'move', after: 'e4 e5 Nf3 Nc6 Bc4 Bc5', line: ['O-O'], say: 'Goal three: castle.', hint: 'Move the king from e1 to g1.', done: 'Four moves, and your king is already safe.' },
      { t: 'quiz', after: 'e4 e5 Nf3 Nc6 Bc4 Nf6', say: 'White to move. Which plan fits the three goals?', opts: [['Bring the queen out to attack', false, 'Early queen moves invite attacks on her. You lose time every time she has to run.'], ['Move the knight again to g5', false, 'There are tricky lines like this, but as a rule move each piece once before moving any piece twice.'], ['Protect e4 with d3, then castle', true, 'It protects the centre pawn, opens the other bishop and keeps castling ready.']] },
      { t: 'info', after: 'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O O-O Nc3 d6', say: 'Both sides followed the goals: pawns in the centre, knights and bishops out, kings castled. Now the real fight can begin. In your games, the coach shows this checklist and ticks it off as you go.' }
    ]
  },

  /* ------------------------------------------------ Tactics ------------------------------------------------ */
  {
    id: 'safety', stage: 'tactics', icon: 'bp', title: 'Free pieces, safe pieces', sub: 'The habit that wins the most games',
    keep: 'Before every move, ask two questions. What can I take? What can they take?',
    steps: [
      { t: 'info', after: 'e4 e5 Nf3 d6 Bc4 Bg4', arrows: [['g4', 'f3', 'bad'], ['c4', 'f7', 'alt']], say: 'Before every move, ask two questions: What can I take for free? What can my opponent take from me? Most beginner games are decided by this and nothing else.' },
      { t: 'move', fen: 'r1b1kb1r/ppp2ppp/2n2n2/3q4/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 1', line: ['Nxd5'], say: 'Black put the queen on a dangerous square. Win her.', hint: 'Your knight on c3 is looking at d5.', done: 'You lose a knight if Black takes back, but you won a queen.' },
      { t: 'move', fen: '6k1/5ppp/8/8/3p4/2N5/PP3PPP/6K1 w - - 0 1', goal: 'safe', arrows: [['d4', 'c3', 'bad']], say: 'The black pawn attacks your knight. Get it to safety.', hint: 'Move the knight to any square Black does not attack.', bad: 'One of your pieces can still be taken. Look at what the black pawn attacks.', done: 'Losing a knight for a pawn is a bad deal. Seeing it in time is the skill.' },
      { t: 'move', fen: 'r5k1/ppp2ppp/2n5/4n3/8/5N2/PPP2PPP/4R1K1 w - - 0 1', line: ['Nxe5', 'Nxe5', 'Rxe5'], say: 'The knight on e5 has one protector. You attack it twice. When you have more attackers than they have defenders, you can win it. Start with your cheapest piece.', hint: 'Take with the knight first, then with the rook.', wrong: { Rxe5: 'Right target, wrong order. Start with the knight, because the rook is worth more.' }, done: 'Two attackers against one defender. You won a knight.' },
      { t: 'move', after: 'e4 e5 Bc4 Nc6 Qh5', side: 'b', ok: ['g6', 'Qe7', 'Qf6', 'Nh6'], arrows: [['h5', 'f7', 'bad'], ['c4', 'f7', 'bad']], say: 'You are Black. White threatens checkmate on f7. Stop it.', hint: 'Protect f7 again, or block the queen’s path to it.', wrong: { Nf6: 'It attacks the queen, but Qxf7 is checkmate first. Deal with the threat before anything else.' }, bad: 'White plays Qxf7 and it is checkmate. Your move has to stop that.', done: 'Threat stopped. The opening trainer “Stop Scholar’s Mate” covers this exact trap.' }
    ]
  },
  {
    id: 'fork', stage: 'tactics', icon: 'wn', title: 'The fork', sub: 'Attack two things with one piece',
    keep: 'One piece, two targets. Your opponent can only save one.',
    steps: [
      { t: 'info', fen: '4k3/5ppp/3N4/8/2q5/8/PP3PPP/6K1 b - - 0 1', arrows: [['d6', 'e8', 'bad'], ['d6', 'c4', 'bad']], say: 'This knight attacks the king and the queen at the same time. Black must save the king, so the queen is lost. That is a fork.' },
      { t: 'move', fen: 'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/6K1 w q - 0 1', line: ['Nxc7+', 'Kd7', 'Nxa8'], say: 'Find the knight fork that wins a rook.', hint: 'Which square attacks both e8 and a8?', done: 'Check first, then collect the rook.' },
      { t: 'move', fen: '6k1/ppp2pp1/7p/3n1b2/8/5P2/PPP1P1PP/4R1K1 w - - 0 1', line: ['e4', 'Bxe4', 'fxe4'], say: 'Even a pawn can fork. Attack two black pieces with one push.', hint: 'Pawns attack diagonally. Which push hits both d5 and f5?', done: 'Black could only save one piece. You gave a pawn (1) and won a bishop (3).' },
      { t: 'move', fen: 'r7/5ppk/7p/8/8/8/5PPP/4Q1K1 w - - 0 1', line: ['Qe4+', 'g6', 'Qxa8'], say: 'Queens are excellent at forks. Find a check that also attacks the loose rook.', hint: 'Look for a square on the long diagonal to a8 that also gives check.', done: 'Look for undefended pieces. They are what makes forks work.' }
    ]
  },
  {
    id: 'pin', stage: 'tactics', icon: 'wb', title: 'The pin', sub: 'Freeze a piece in front of the king',
    keep: 'A pinned piece cannot move away, so attack it again.',
    steps: [
      { t: 'info', fen: '4k3/ppp2ppp/3p4/4n3/8/8/PPP2PPP/4R1K1 b - - 0 1', arrows: [['e1', 'e8', 'bad']], glow: ['e5'], say: 'The black knight stands between your rook and the black king. If it moved, the king would be in check, so it may not move at all. It is pinned.' },
      { t: 'move', fen: '4k3/ppp2ppp/3p4/4n3/8/8/PPP2PPP/4R1K1 w - - 0 1', line: ['f4', 'Kd7', 'fxe5'], say: 'A pinned piece is a sitting target. Attack it with something cheap.', hint: 'Which pawn can attack e5?', done: 'It could not run away. Pin first, then pile on.' },
      { t: 'move', fen: '4k3/3q1ppp/8/8/P7/8/5PPP/5BK1 w - - 0 1', line: ['Bb5', 'Qxb5', 'axb5'], say: 'Pin the queen to her king and win her.', hint: 'Put your bishop on the diagonal that runs to e8, where your pawn protects it.', done: 'The queen could take the bishop, but your pawn took her back.' },
      { t: 'move', fen: '5rk1/5pp1/6np/8/2B5/6Q1/5PPP/6K1 w - - 0 1', line: ['Qxg6'], say: 'The knight on g6 looks protected by the f7 pawn. Is it really?', hint: 'Follow your bishop’s diagonal from c4. What stands behind the pawn?', done: 'The f7 pawn is pinned to the king, so it cannot take back. The knight was free.' }
    ]
  },
  {
    id: 'skewer', stage: 'tactics', icon: 'wr', title: 'Skewers and discovered attacks', sub: 'Win what stands behind',
    keep: 'Look along lines. What is behind the first piece?',
    steps: [
      { t: 'move', fen: '8/8/8/q3k3/8/8/5PP1/6KR w - - 0 1', line: ['Rh5+', 'Kd4', 'Rxa5'], say: 'A skewer is a pin turned around: the valuable piece stands in front and must move, so you take what is behind it. Give check and win the queen.', hint: 'King and queen are on the same row. Put your rook there too.', done: 'The king had to step aside.' },
      { t: 'move', fen: '6r1/8/8/3k4/8/8/5PPP/3B2K1 w - - 0 1', line: ['Bb3+', 'Kd6', 'Bxg8'], say: 'Same idea with a bishop. The target is the rook on g8.', hint: 'Which diagonal contains both d5 and g8?', done: 'Kings and loose pieces on one line: always look for the skewer.' },
      { t: 'move', fen: '3qk3/pp3ppp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1', line: ['Nc6+', 'Kd7', 'Nxd8'], say: 'A discovered attack: move one piece and open a line for the one behind it. When your knight leaves e5, the rook gives check. Where should the knight go to do the most damage?', hint: 'The check comes for free, so the knight can attack the queen without fear.', done: 'Black had to answer the rook’s check first, so the queen could not be saved.' }
    ]
  },
  {
    id: 'mates', stage: 'tactics', icon: 'wq', title: 'Checkmate patterns', sub: 'Six finishes you will see again and again',
    keep: 'When the king has few squares left, look at every check.',
    steps: [
      { t: 'move', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', goal: 'mate', say: 'Back rank. The king is trapped behind his own pawns. Checkmate in one.', hint: 'Go all the way to the last row.', done: 'To avoid this in your own games, push a pawn like h3 to give your king an escape square.' },
      { t: 'move', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', goal: 'mate', say: 'Queen and helper. Black missed the threat on f7. Checkmate in one.', hint: 'Your bishop protects f7.', done: 'This is Scholar’s Mate. The opening trainer shows how to stop it.' },
      { t: 'move', fen: '5rk1/5pp1/7p/8/4Q3/3B4/5PPP/6K1 w - - 0 1', goal: 'mate', say: 'Queen and bishop on one diagonal. Checkmate in one.', hint: 'The bishop stands behind the queen and protects her all the way to h7.', done: 'Two pieces lined up on the king’s side are always dangerous.' },
      { t: 'move', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', goal: 'mate', say: 'Smothered mate. The king is surrounded by his own pieces. Checkmate in one.', hint: 'Only a knight can jump in here.', done: 'No escape square, and nothing can take the knight.' },
      { t: 'move', fen: '8/4k3/R7/8/8/8/1R6/6K1 w - - 0 1', line: ['Rb7+', 'Kd8', 'Ra8#'], say: 'The ladder, this time in two moves. Push the king back row by row.', hint: 'One rook holds the 6th row. Use the other to take the 7th.', done: 'Each rook takes one row, then they swap jobs.' },
      { t: 'move', fen: 'r5k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1', line: ['Re8+', 'Rxe8', 'Rxe8#'], say: 'Back rank with a guard. Black’s rook protects the last row once. You attack it twice. Checkmate in two.', hint: 'Force the guard to take your first rook.', done: 'You gave up a rook to win the game.' }
    ]
  },
  {
    id: 'mixed', stage: 'tactics', icon: 'bn', title: 'Mixed practice', sub: 'Six puzzles, no theme given',
    keep: 'Look at checks first, then captures, then threats.',
    steps: [
      { t: 'move', fen: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', goal: 'mate', say: 'In a real game nobody tells you which trick to look for. Check every check, then every capture, then every threat. White to move and win.', hint: 'Rook and knight work together. The knight protects h7.', done: 'The knight guards both h7 and g8.' },
      { t: 'move', fen: 'q7/8/8/3k4/8/8/7P/5B1K w - - 0 1', line: ['Bg2+', 'Kd4', 'Bxa8'], say: 'White to move and win.', hint: 'King and queen stand on the same diagonal.', done: 'A skewer.' },
      { t: 'move', fen: '6k1/5ppp/2q5/3N4/8/8/PP3PPP/6K1 w - - 0 1', line: ['Ne7+', 'Kf8', 'Nxc6'], say: 'White to move and win.', hint: 'Look at your knight’s checks.', done: 'A fork of king and queen.' },
      { t: 'move', fen: '4k3/pp3ppp/4b3/8/5P2/8/PP4PP/4R1K1 w - - 0 1', line: ['f5', 'Kd7', 'fxe6+'], say: 'White to move and win a piece.', hint: 'The bishop on e6 is stuck in front of its king.', done: 'The bishop was pinned, so a pawn could win it.' },
      { t: 'move', fen: '4k2r/pp3ppp/8/8/1b6/8/PP3PPP/3Q2K1 w - - 0 1', line: ['Qa4+', 'b5', 'Qxb4'], say: 'White to move and win a piece.', hint: 'Find a check that also attacks the undefended bishop.', done: 'A queen fork against a loose piece.' },
      { t: 'move', fen: '3q2k1/5ppp/8/8/8/8/4RPPP/3R2K1 w - - 0 1', goal: 'mate', say: 'White to move and win.', hint: 'Is the black queen protected? What happens after you take her?', done: 'You took the queen and it was checkmate as well.' }
    ]
  }
];

/* ------------------------------------------- Opening trainer ------------------------------------------- */
// Each step: the opponent's move (opp, note), then yours (you, why). `cue` is the prompt in memory practice.
const OPENINGS = [
  {
    id: 'italian', side: 'w', icon: 'wb', title: 'Italian Game', sub: 'White: fast development, simple plans',
    intro: 'The most natural opening for White. Pawn to the centre, knight out, bishop out, castle. Every move follows the three goals.',
    plan: 'You have castled, your centre is solid and your rook supports e4. Next, bring the knight from b1 to d2 and f1, or push d4 when it is well supported.',
    steps: [
      { you: 'e4', why: 'Take the centre and open a path for the bishop and queen.', cue: 'Start in the centre.' },
      { opp: 'e5', note: 'Black does the same.', you: 'Nf3', why: 'Bring out a knight and attack the pawn on e5.', cue: 'Develop and attack e5.' },
      { opp: 'Nc6', note: 'Black protects the pawn with a knight.', you: 'Bc4', why: 'Aim the bishop at f7, the weakest point near Black’s king. Only the king protects it.', cue: 'Which bishop square aims at f7?' },
      { opp: 'Bc5', note: 'Black copies you and looks at f2.', you: 'c3', why: 'Prepare to build a bigger centre with d4 later. It also gives your bishop a retreat square on c2.', cue: 'Prepare d4 with a small pawn move.' },
      { opp: 'Nf6', note: 'Black attacks your pawn on e4.', you: 'd3', why: 'Protect e4 and open the way for your other bishop.', cue: 'Your e4 pawn is attacked.' },
      { opp: 'd6', note: 'Black supports e5 and frees a bishop.', you: 'O-O', why: 'King to safety. All three goals are done.', cue: 'One of the three goals is still open.' },
      { opp: 'O-O', note: 'Black castles too.', you: 'Re1', why: 'Your castled rook moves to the e-file and gives e4 extra support.', cue: 'Give the rook a job.' }
    ]
  },
  {
    id: 'london', side: 'w', icon: 'wp', title: 'London System', sub: 'White: the same setup almost every time',
    intro: 'If you want one setup that works against nearly everything, choose this. Your pieces go to the same squares in most games, so there is little to remember.',
    plan: 'Your pawns on c3, d4 and e3 form a solid triangle. Castle next, then look at putting a knight on e5 and attacking on the king’s side.',
    steps: [
      { you: 'd4', why: 'Take the centre with the queen’s pawn. Your queen already protects it.', cue: 'Start with the queen’s pawn.' },
      { opp: 'd5', note: 'Black stops you from playing e4.', you: 'Bf4', why: 'Bring this bishop out before the e-pawn blocks it in. This is the key idea of the London.', cue: 'Which bishop would be locked in by e3?' },
      { opp: 'Nf6', note: 'Black develops a knight.', you: 'e3', why: 'Support d4 and open the path for the other bishop.', cue: 'Support d4.' },
      { opp: 'e6', note: 'Black does the same, but the bishop on c8 is now stuck behind the pawn.', you: 'Nf3', why: 'Knight toward the centre, ready to jump to e5.', cue: 'Develop the kingside knight.' },
      { opp: 'c5', note: 'Black attacks your centre.', you: 'c3', why: 'Support d4 once more. If Black takes, you take back with a pawn and keep a pawn in the centre.', cue: 'Support d4 again.' },
      { opp: 'Nc6', note: 'More pressure on d4.', you: 'Nbd2', why: 'Bring out the last knight. From d2 it keeps c3 protected by the pawn on b2 and supports e4.', cue: 'One knight is still at home.' },
      { opp: 'Bd6', note: 'Black offers to trade bishops.', you: 'Bg3', why: 'Step back. If Black takes on g3, your h-pawn takes back and your rook gets an open file.', cue: 'Your bishop is being challenged.' },
      { opp: 'O-O', note: 'Black castles.', you: 'Bd3', why: 'The bishop points at h7, right next to Black’s king. You are ready to castle.', cue: 'Point your last bishop at the black king.' }
    ]
  },
  {
    id: 'e5', side: 'b', icon: 'bn', title: 'Black against 1. e4', sub: 'Answer with e5 and develop',
    intro: 'Most beginners open with the king’s pawn. Answer in the centre, develop with threats, and you will be equal within a few moves.',
    plan: 'You reached a balanced position with every goal done. Next, play a6 to give your bishop a retreat square, then bring out the bishop from c8.',
    steps: [
      { opp: 'e4', note: 'White takes the centre.', you: 'e5', why: 'Take your share of the centre right away.', cue: 'Meet the centre pawn head on.' },
      { opp: 'Nf3', note: 'White attacks your e5 pawn.', you: 'Nc6', why: 'Protect the pawn and develop at the same time.', cue: 'Protect e5 with a piece.' },
      { opp: 'Bc4', note: 'The bishop aims at f7.', you: 'Nf6', why: 'Develop and attack the pawn on e4. Now White has something to worry about.', cue: 'Develop and attack e4.' },
      { opp: 'd3', note: 'White protects e4.', you: 'Bc5', why: 'An active bishop that looks at f2, and the way to castling is clear.', cue: 'Bring out the bishop, actively.' },
      { opp: 'c3', note: 'White prepares d4.', you: 'd6', why: 'Give e5 solid support and open the diagonal for your other bishop.', cue: 'Support e5 with a pawn.' },
      { opp: 'O-O', note: 'White castles.', you: 'O-O', why: 'Do the same. Your king is safe and all three goals are done.', cue: 'Finish the checklist.' }
    ]
  },
  {
    id: 'qgd', side: 'b', icon: 'bb', title: 'Black against 1. d4', sub: 'Queen’s Gambit Declined, a solid wall',
    intro: 'When White opens with the queen’s pawn, build a solid centre and develop calmly behind it. White often offers a pawn on c4. You do not need to take it.',
    plan: 'Your position is solid and your king is safe. Free your game with a well-timed c5, and find a square for the bishop on c8.',
    steps: [
      { opp: 'd4', note: 'White opens with the queen’s pawn.', you: 'd5', why: 'Claim the centre and stop White from playing e4.', cue: 'Stop White’s e4.' },
      { opp: 'c4', note: 'The Queen’s Gambit. White attacks d5 from the side.', you: 'e6', why: 'Support d5 with another pawn. If White takes, you take back and keep a centre pawn.', cue: 'Support d5 with a pawn.' },
      { opp: 'Nc3', note: 'More pressure on d5.', you: 'Nf6', why: 'Develop and protect d5 once more.', cue: 'Develop and protect d5.' },
      { opp: 'Bg5', note: 'White pins your knight to the queen.', you: 'Be7', why: 'Break the pin. With the bishop in between, the knight can move freely again.', cue: 'Your knight is pinned.' },
      { opp: 'e3', note: 'White opens a path for the bishop.', you: 'O-O', why: 'Safety first.', cue: 'King safety.' },
      { opp: 'Nf3', note: 'White develops.', you: 'Nbd7', why: 'Support the other knight and prepare c5.', cue: 'Bring out the last knight without blocking the c-pawn.' }
    ]
  },
  {
    id: 'scholar', side: 'b', icon: 'bq', title: 'Stop Scholar’s Mate', sub: 'Black: punish the early queen',
    intro: 'Sooner or later someone will try to checkmate you in four moves. Know this short defence and you come out ahead.',
    plan: 'White’s queen moved twice and got nothing. You have castled and your pieces are out. This is why early queen attacks do not work against someone who knows the answer.',
    steps: [
      { opp: 'e4', note: 'A normal start.', you: 'e5', why: 'Take the centre.', cue: 'Take the centre.' },
      { opp: 'Qh5', note: 'The queen is out early and attacks e5.', you: 'Nc6', why: 'Protect the pawn on e5 while developing. Do not play g6 yet: Qxe5+ would win your rook on h8.', cue: 'First protect e5.' },
      { opp: 'Bc4', note: 'Now Qxf7 checkmate is threatened.', you: 'g6', why: 'Block the queen’s path to f7 and attack her. Now g6 is safe because e5 is protected.', cue: 'Block the queen and attack her.' },
      { opp: 'Qf3', note: 'The queen looks at f7 again.', you: 'Nf6', why: 'Block the f-file and develop. The threat is gone.', cue: 'Block the f-file.' },
      { opp: 'Ne2', note: 'White finally develops.', you: 'Bg7', why: 'The bishop fits perfectly behind the g6 pawn.', cue: 'Use the square behind g6.' },
      { opp: 'd3', note: 'White opens the other bishop.', you: 'O-O', why: 'King safe, pieces out. You are doing better than White.', cue: 'Finish the checklist.' }
    ]
  }
];

/* ------------------------------------------------ Playing ------------------------------------------------ */
const RIVALS = [
  { level: 1, name: 'Pip', title: 'Beat Pip', vs: 'You against Pip', icon: 'bp', text: 'Knows how the pieces move and often leaves some unprotected.' },
  { level: 2, name: 'Hopper', title: 'Beat Hopper', vs: 'You against Hopper', icon: 'bn', text: 'Takes free pieces, but misses plans.' },
  { level: 3, name: 'Tower', title: 'Beat Tower', vs: 'You against Tower', icon: 'br', text: 'Sees short tactics and punishes mistakes.' },
  { level: 4, name: 'Regent', title: 'Beat Regent', vs: 'You against Regent', icon: 'bq', text: 'Looks several moves ahead and plays its best move.' }
];

// Short games with fewer pieces. "race" at the end of the position means: first pawn to reach the last row wins.
const GAMES = [
  {
    id: 'pawns', stage: 'mini', icon: 'wp', title: 'Pawn battle', sub: 'Your first game: only kings and pawns',
    fen: '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1 race',
    tips: ['The first pawn to reach the last row wins. Checkmate wins too.', 'Before you push, check whether an enemy pawn could capture yours.', 'Look for a pawn with no enemy pawn in front of it or on the columns beside it. That one can run.', 'Use your king. He can stop enemy pawns and protect your own.']
  },
  {
    id: 'knights', stage: 'mini', icon: 'wn', title: 'Knights join in', sub: 'Pawns and two knights each',
    fen: '1n2k1n1/pppppppp/8/8/8/8/PPPPPPPP/1N2K1N1 w - - 0 1 race',
    tips: ['The first pawn to reach the last row still wins, and so does checkmate.', 'Bring your knights toward the centre. On the edge they reach far fewer squares.', 'A knight can attack two things at once, and nothing can stand in its way.', 'A knight is worth three pawns, so do not give it away for one.']
  },
  {
    id: 'bishops', stage: 'mini', icon: 'wb', title: 'Bishops join in', sub: 'Pawns, knights and bishops',
    fen: '1nb1kbn1/pppppppp/8/8/8/8/PPPPPPPP/1NB1KBN1 w - - 0 1 race',
    tips: ['The first pawn to reach the last row still wins, and so does checkmate.', 'Move a centre pawn first. That opens the way for a bishop.', 'Before every move, look along the diagonals: an enemy bishop can capture from far away.', 'Your two bishops work well together, because each one covers a different colour.']
  },
  {
    id: 'rooks', stage: 'mini', icon: 'wr', title: 'Rooks join in', sub: 'Every piece except the queens',
    fen: 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1 race',
    tips: ['The first pawn to reach the last row still wins, and so does checkmate.', 'Bring out knights and bishops, then castle. Your king is safe and a rook joins the game.', 'Rooks belong on columns without pawns.', 'Got a free pawn? Put a rook behind it and push.']
  }
];

const DRILLS = [
  {
    id: 'drill-rooks', icon: 'wr', title: 'Mate with two rooks', sub: 'The ladder, against a king that runs',
    fen: '8/8/8/4k3/8/8/8/R3K2R w - - 0 1',
    tips: ['Use one rook to cut off a row, so the king cannot come back.', 'Check with the other rook on the next row. The king has to step back.', 'Swap jobs and repeat until the king is on the edge.', 'If the king attacks a rook, slide it to the far side along the same row.']
  },
  {
    id: 'drill-queen', icon: 'wq', title: 'Mate with the queen', sub: 'Queen and king work together',
    fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
    tips: ['Put the queen a knight’s move away from the king. His space shrinks.', 'When he moves, copy his move with the queen. Keep doing this until he is on the edge.', 'Stop the queen there and leave him at least one square, or it is stalemate.', 'Walk your own king over, then give mate with the queen beside him.']
  }
];

// Names for the openings that come up in play. Also used as the computer's opening book.
const BOOK = [
  ['King’s Pawn Opening', 'e4'], ['Open Game', 'e4 e5'], ['Queen’s Pawn Opening', 'd4'], ['English Opening', 'c4 e5 Nc3 Nf6 Nf3 Nc6'], ['Réti Opening', 'Nf3 d5 g3 Nf6 Bg2 e6 O-O'],
  ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4'], ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O'], ['Two Knights Defence', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O'],
  ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6'], ['Scotch Game', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4'],
  ['Four Knights Game', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O'], ['Petrov Defence', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5'], ['Philidor Defence', 'e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7'],
  ['Vienna Game', 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4'], ['Bishop’s Opening', 'e4 e5 Bc4 Nf6 d3 Nc6 Nf3 Bc5'], ['Wayward Queen Attack', 'e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7'],
  ['Sicilian Defence', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'], ['French Defence', 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7'], ['Caro-Kann Defence', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6'],
  ['Scandinavian Defence', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6'], ['Pirc Defence', 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7'],
  ['Queen’s Gambit', 'd4 d5 c4'], ['Queen’s Gambit Declined', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7'], ['Queen’s Gambit Accepted', 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O'], ['Slav Defence', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5'],
  ['London System', 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3'], ['London System', 'd4 Nf6 Bf4 e6 e3 d5 Nf3 Be7 Bd3 O-O'], ['Indian Defence', 'd4 Nf6'],
  ['King’s Indian Defence', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5'], ['Nimzo-Indian Defence', 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5'], ['Queen’s Pawn Game', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 O-O Nc6']
].map(([name, moves]) => ({ name, moves: moves.split(' ') }));

if (typeof module !== 'undefined') module.exports = { LESSONS, OPENINGS, STAGES, RIVALS, GAMES, DRILLS, BOOK, START_FEN };
