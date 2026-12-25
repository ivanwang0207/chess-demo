// Polski (Polish). Same keys as en.js, plus the translated course.
// Moves keep the international letters (K Q R B N), as on most chess sites; the notation lesson explains the Polish ones.
// Texts avoid gendered past-tense forms when speaking to the learner.
const LANG_PL = (() => {
  const f = (nom, acc, gen, w, b) => ({ nom, acc, gen, w, b });
  return {
    label: 'PL', html: 'pl',
    words: {
      p: f('pion', 'piona', 'piona', 'biały pion', 'czarny pion'), n: f('skoczek', 'skoczka', 'skoczka', 'biały skoczek', 'czarny skoczek'), b_: f('goniec', 'gońca', 'gońca', 'biały goniec', 'czarny goniec'),
      r: f('wieża', 'wieżę', 'wieży', 'biała wieża', 'czarna wieża'), q: f('hetman', 'hetmana', 'hetmana', 'biały hetman', 'czarny hetman'), k: f('król', 'króla', 'króla', 'biały król', 'czarny król'),
      White: { nom: 'białe', gen: 'białych' }, Black: { nom: 'czarne', gen: 'czarnych' }
    },
    ui: {
      docTitle: 'First Moves – szachy', path: 'Kurs', play: 'Graj', guide: 'Ściąga', language: 'Język', mainNav: 'Menu główne',
      soundIsOn: 'Dźwięk jest włączony. Wyłącz', soundIsOff: 'Dźwięk jest wyłączony. Włącz', soundOn: 'Dźwięk włączony', soundOff: 'Dźwięk wyłączony',
      one: '{p:acc}', gap: ' ', listSep: ', ', listAnd: ' i ',
      boardLabel: 'Szachownica', star: 'gwiazdka', canGo: 'można tu wejść', promoLabel: 'Wybierz figurę dla swojego piona', promoAsk: 'Twój pion dotarł do końca. Zamień go na:',
      step: 'Krok {i} z {n}', next: 'Dalej', nextUp: 'Dalej: {title}', finishLesson: 'Zakończ lekcję', showMe: 'Pokaż', hint: 'Podpowiedź', startOver: 'Od początku', back: 'Wstecz', skip: 'Pomiń',
      tapYes: 'Tak, to {x}.', tapAll: 'Tak, to {x}. To już wszystko.', tapOther: 'To {x}. Spróbuj jeszcze raz.', tapEmpty: 'To puste pole. Spróbuj jeszcze raz.', tapSquare: 'To pole {x}. Najpierw litera, potem cyfra.',
      tapMarked: 'To zaznaczone pole. Dotknij go.',
      mustStop: 'Twój król jest szachowany, więc ten ruch musi go obronić.', cantGo: 'Ta figura nie może tam pójść. Kropki pokazują dozwolone pola.',
      starsGo: 'Ruchy: {n}. Zostało: {k}.', starsBest: 'Gotowe. Ruchy: {n}. Krócej się nie da.', starsMore: 'Gotowe. Ruchy: {n}. Najkrótsza droga: {par}. Zacznij od początku, aby spróbować, albo idź dalej.',
      seeReply: 'Dobrze. Zobacz, co odpowie przeciwnik.', finishIdea: 'Teraz dokończ ten pomysł.', alsoWorks: '{san} też jest dobre. Drugi dobry wybór to {best}.',
      checkNotMate: 'To szach, ale król wciąż może się uratować.', notCheck: 'To nie jest szach. Mat zawsze zaczyna się od szacha.', noAttack: 'Ten ruch jeszcze nie atakuje króla.',
      goodToo: 'To też dobry ruch, ale w tym zadaniu jest coś prostszego.', stillBetter: 'Nadal masz przewagę, ale jest tu coś dużo silniejszego.', legalNotIt: 'Ten ruch jest dozwolony, ale szukamy innego.',
      playIt: 'Zagraj {san}: {p:nom} z {from} na {to}.', lessonDone: 'Lekcja ukończona', remember: 'Zapamiętaj:', repeat: 'Powtórz lekcję',
      rStale: 'To pat: {foe:nom} nie mają dozwolonego ruchu, ale nie są szachowane. Partia kończy się remisem.', rStronger: 'Jest tu coś silniejszego.',
      rMate: '{Foe:nom} zagrają {san} i będzie mat.', rForce: '{Foe:nom} zagrają {san} i mogą wymusić mata.', rTake: '{Foe:nom} zagrają {san} i zbiją {p:acc}.', rWorse: '{Foe:nom} odpowiedzą {san}, a twoja pozycja będzie gorsza.',
      rCross: '{Foe:nom} zagrają {san}. Ten pion dojdzie do ostatniego rzędu i wygra.', rRace: '{Foe:nom} zagrają {san} i jeden z ich pionów przedrze się do ostatniego rzędu.',
      follow: 'Graj według strzałek', memory: 'Z pamięci', foePlayed: 'Ruch {foe:gen}: {san}.', foeSoon: 'Teraz ruch {foe:gen}…', playSan: 'Zagraj {san}', yourMove: 'Twój ruch',
      openFollow: '{san} jest dozwolone, ale w tym debiucie gra się {you}. Zagraj zgodnie ze strzałką.', openTold: 'Prawidłowy ruch to {you}. {why}', openRetry: 'Nie {san}. Przeczytaj wskazówkę powyżej i spróbuj jeszcze raz.',
      openDone: 'Debiut ukończony', openLearned: 'Cały debiut za tobą. Teraz spróbuj bez strzałek.', openSlips: 'Zagrane z pamięci. Pomyłki: {n}. Jeszcze jedna runda i będzie dobrze.', openPerfect: 'Bezbłędnie z pamięci. Teraz użyj tego w partii.',
      practise: 'Ćwicz z pamięci', playOn: 'Graj dalej od tej pozycji', replaces: 'Dalsza gra zastąpi twoją niedokończoną partię.',
      newGame: 'Nowa partia', unfinished: 'Masz niedokończoną partię (przeciwnik: {name}).', continueIt: 'Kontynuuj', opponent: 'Przeciwnik', beaten: 'Pokonany', level: 'Poziom {n}', yourSide: 'Twój kolor', white: 'Białe', black: 'Czarne', random: 'Losowo',
      coachSet: 'Trener ostrzega przed błędami', on: 'Tak', off: 'Nie', start: 'Rozpocznij partię',
      drill: 'Ćwiczenie matowania', moves: 'Ruchy', drillStart: 'Zadanie: daj mata samotnemu królowi. Trzymaj się kroków poniżej, a w razie kłopotów użyj podpowiedzi.', youWhite: 'Grasz białymi, więc zaczynasz.', youBlack: 'Grasz czarnymi, więc zaczynają białe.',
      noMoves: 'Tu pojawią się ruchy.', computer: 'Komputer', you: 'Ty', thinking: '{name} myśli…',
      toEnd: 'Wróć do końca', toGame: 'Wróć do partii', showMove: 'Pokaż ruch', takeBack: 'Cofnij ruch', flip: 'Obróć szachownicę', restart: 'Od nowa', resign: 'Poddaj się', resignSure: 'Na pewno?',
      careful: 'Uważaj na {san}.', retake: 'Cofnij', keepIt: 'Zagraj mimo to', retaken: 'Dobra decyzja. Przyjrzyj się jeszcze raz.', undone: 'Ruch cofnięty.',
      moveMissed: '{san} jest w porządku, ale był mat zaczynający się od {best}.', moveSlip: 'Twój ruch: {san}. Lepsze było {best}.', moveGood: '{san} to dobry ruch. {why}', moveOk: '{san} jest możliwe. Trochę silniejsze było {best}. {why}',
      hintLook: 'Spójrz na {p:acc} na {from}. Gdzie przyda się najbardziej?', hintPlay: 'Zagraj {san}. {why}',
      advMove: 'Twój ruch.', advCastle: 'Możesz teraz zrobić roszadę. To zwykle dobry pomysł.', advCentre: 'Pierwszy cel: postaw piona w centrum.', advKnights: 'Następny cel: wyprowadź skoczki w stronę centrum.', advKnight: 'Następny cel: wyprowadź drugiego skoczka, tego z {sq}.',
      advBishop: 'Następny cel: wyprowadź gońca.', advClear: 'Następny cel: zwolnij pola między królem a wieżą, a potem zrób roszadę.', advThink: 'Twój ruch. Najpierw sprawdź szachy, potem bicia, potem groźby.',
      miniGame: 'Minigra', tryMini: 'Wolisz coś krótszego?', pawnStart: 'Grasz białymi, więc zaczynasz. Doprowadź piona do ostatniego rzędu, zanim zrobi to {name}.', advPawn: 'Twój ruch. Najpierw poszukaj bić, a potem piona z wolną drogą.', playNext: 'Następny rywal: {name}',
      overCross: 'Twój pion dotarł do ostatniego rzędu. Wygrana!', overCrossed: 'Pion przeciwnika dotarł do ostatniego rzędu pierwszy. Tym razem przegrana.', raceMissed: '{san} jest w porządku, ale {best} dawało pewną wygraną.', raceAgain: 'Zagraj jeszcze raz i obserwuj obie strony szachownicy.',
      overResign: 'Partia poddana.', overLoss: 'Mat. Tym razem przegrana.', overWin: 'Mat. Wygrana!', drawStale: 'Remis przez pata.', drawFew: 'Remis: zostało za mało figur, by dać mata.', drawRep: 'Remis: ta sama pozycja powtórzyła się trzy razy.', draw50: 'Remis na podstawie zasady pięćdziesięciu ruchów.',
      took: 'Liczba ruchów: {n}.', drillAgain: 'Zacznij od nowa i trzymaj się kroków poniżej.', moments: 'Te momenty były najważniejsze. Przećwicz je raz, a zostaną w pamięci.', noSlips: 'W tej partii nie było dużych błędów.',
      slip: 'Ruch {n}: {san}. Lepsze było <strong>{best}</strong>. {why}', practiseThese: 'Przećwicz te momenty', again: 'Jeszcze raz',
      retryTitle: 'Momenty z twojej partii', retrySay: 'Ruch {n}. Tutaj padło {san}. Znajdź coś lepszego.', retryHint: 'Spójrz na {p:acc}.', exactly: 'Właśnie tak.',
      xMate: 'To mat.', xCastle: 'Roszada chowa króla w bezpiecznym miejscu i przybliża wieżę do centrum.', xPromo: 'Pion zamienia się w {p:acc}.', xFree: 'Zdobywa {p:acc} za darmo.', xUp: 'Zbija {p:acc}, a to więcej, niż oddajesz.', xEven: 'To równa wymiana za {p:acc}.',
      xFork: 'Atakuje jednocześnie {list}. To widełki.', xCheck: 'Daje szacha, więc przeciwnik musi zareagować.', xHit: 'Atakuje {p:acc} na {sq}.', xSafe: 'Zabiera {p:acc} z zagrożonego pola.', xGuard: 'Broni {p:gen} na {sq}.',
      xDevelop: 'Wprowadza {p:acc} do gry.', xCentre: 'Zajmuje miejsce w centrum.', xSupport: 'Wspiera centrum i otwiera drogę gońcowi.', xRook: 'Daje wieży więcej miejsca do działania.', xKing: 'Poprawia pozycję króla.', xPawn: 'Pożyteczny ruch pionem, po którym wszystko jest bronione.', xBetter: 'Stawia {p:acc} na lepszym polu.',
      xCross: 'Pion dochodzi do ostatniego rzędu i to wygrywa partię.', xRun: 'Przybliża wolnego piona do ostatniego rzędu.', xPassed: 'Żaden pion przeciwnika już go nie zatrzyma.', xKingUp: 'Wprowadza króla do walki, gdzie może bić piony przeciwnika i bronić twoich.', xChase: 'Przybliża króla do groźnego piona na {sq}.',
      gCentre: 'Postaw piona w centrum', gKnights: 'Wyprowadź oba skoczki', gBishop: 'Wyprowadź gońca', gCastle: 'Zrób roszadę',
      nCheck: 'Twój król jest szachowany. Odejdź królem, zasłoń go albo zbij atakującą figurę.', nDanger: 'Uważaj na {p:acc} na {sq}. Atakuje {by:nom} z {from}.', nGuarded: 'To pole jest bronione, ale wymiana będzie korzystna dla przeciwnika.', nLoose: 'Nic nie broni tego pola.', nWin: 'Przyjrzyj się: jedną z figur {foe:gen} można teraz zdobyć.',
      nCross: 'Przyjrzyj się: możesz teraz wygrać partię.', nClose: 'Uwaga! Pion na {sq} jest o krok od ostatniego rzędu. Zatrzymaj go teraz.', nWinPawn: 'Przyjrzyj się: możesz teraz zdobyć piona.', nRunner: 'Pilnuj piona na {sq}. Żaden twój pion go nie zatrzyma, więc użyj króla.', nFree: 'Twój pion na {sq} jest wolny: nie zatrzyma go żaden pion przeciwnika, tylko król.',
      nRunnerAny: 'Pilnuj piona na {sq}. Żaden twój pion go nie zatrzyma, więc zablokuj go albo zbij inną figurą.', nFreeAny: 'Twój pion na {sq} jest wolny: nie zatrzyma go żaden pion przeciwnika. Broń go i posuwaj, gdy to bezpieczne.',
      hero: 'Naucz się szachów, ruch po ruchu', heroText: 'Krótkie lekcje na prawdziwej szachownicy, a potem partie z trenerem, który ostrzega przed błędem. Zaczynasz od zera.', heroStart: 'Start: {title}', heroGo: 'Kontynuuj: {title}', playGame: 'Zagraj partię', resume: 'Wróć do partii: {name}',
      progress: 'Ukończone kroki: {n} z {total}', ofN: '{n} z {total}', done: 'Gotowe', startTag: 'Start', scene: 'Figury szachowe stojące na szachownicy', canMove: 'Ruchy z pola d4: {p:nom}'
    },
    guide: {
      intro: 'Wszystko z lekcji na jednej stronie, pod ręką w czasie gry.',
      piecesTitle: 'Figury i piony',
      pieces: {
        p: ['Pion', '1 punkt', 'Idzie o jedno pole do przodu, a z pola początkowego może o dwa. Bije o jedno pole na ukos do przodu. Na ostatnim rzędzie zamienia się w figurę.'],
        n: ['Skoczek', '3 punkty', 'Dwa pola prosto i jedno w bok. Jako jedyny przeskakuje inne figury.'],
        b: ['Goniec', '3 punkty', 'Dowolna odległość po przekątnej. Przez całą partię zostaje na polach jednego koloru.'],
        r: ['Wieża', '5 punktów', 'Dowolna odległość w rzędzie lub linii. Najsilniejsza na otwartych liniach.'],
        q: ['Hetman', '9 punktów', 'Łączy ruchy wieży i gońca. Nie wyprowadzaj go zbyt wcześnie.'],
        k: ['Król', 'Bezcenny', 'Jedno pole w dowolnym kierunku, nigdy na atakowane pole. Szybko zabezpiecz go roszadą.']
      },
      duringTitle: 'Co robić podczas partii',
      during: [
        ['W pierwszych dziesięciu ruchach', ['Postaw piona w centrum.', 'Wyprowadź skoczki i gońce na aktywne pola.', 'Zrób roszadę.', 'Połącz wieże, przesuwając hetmana z pierwszej linii.']],
        ['Przed każdym ruchem', ['Czym grozi ostatni ruch przeciwnika?', 'Szachy: czy mogę dać szacha i czy to coś da?', 'Bicia: czy można coś zbić za darmo?', 'Czy po moim ruchu przeciwnik może coś zbić?']],
        ['W dalszej części partii', ['Masz przewagę? Wymieniaj figury, zostawiaj piony.', 'Stawiaj wieże na otwartych liniach.', 'Gdy zostało mało figur, prowadź króla do centrum.', 'Posuwaj wolne piony, czyli te, których nie zatrzyma żaden pion przeciwnika.']]
      ],
      endsTitle: 'Jak kończy się partia',
      ends: [
        ['Wygrana lub przegrana', ['Mat: król jest atakowany i nie ma ratunku.', 'Poddanie: gracz rezygnuje z dalszej gry.']],
        ['Remis', ['Pat: brak dozwolonego ruchu, ale król nie jest szachowany.', 'Ta sama pozycja występuje trzy razy.', 'Po pięćdziesiąt ruchów każdej strony bez bicia i bez ruchu pionem.', 'Obu stronom zostało za mało figur, by dać mata.']],
        ['Zapis ruchów', ['Nf3: skoczek na f3. e4: pion na e4.', 'x to bicie, + to szach, # to mat.', 'O-O to krótka roszada, O-O-O to długa.', 'e8=Q: pion zamienia się w hetmana.']]
      ],
      wordsTitle: 'Słowniczek szachowy',
      words: [
        ['Widełki', 'Jedna figura atakuje naraz dwa cele lub więcej.'], ['Związanie', 'Figura nie może się ruszyć, bo za nią stoi coś cenniejszego.'], ['Rożen', 'Cenniejsza figura stoi z przodu. Gdy odejdzie, bijesz to, co jest za nią.'],
        ['Atak z odsłony', 'Ruch jedną figurą otwiera linię dla drugiej.'], ['Pierwsza linia', 'Rząd, w którym figury zaczynają partię. Król często zostaje tam uwięziony.'], ['Rozwój', 'Wprowadzanie figur z pól początkowych do gry.'],
        ['Otwarta linia', 'Linia bez pionów, idealna dla wież.'], ['Materiał', 'Łączna wartość figur, które zostały każdej stronie.'], ['Wymiana', 'Obie strony biją figury o podobnej wartości.']
      ]
    },
    course: {
      stages: {
        rules: { title: 'Poznaj zasady', text: 'Jak chodzą figury, czym jest szach i jak wygrać partię.' },
        mini: { title: 'Gry na rozgrzewkę', text: 'Krótkie partie, w których za każdym razem dochodzi nowa figura, aż do pełnej szachownicy.' },
        openings: { title: 'Dobrze zacznij partię', text: 'Co zrobić w pierwszych dziesięciu ruchach, cztery pewne debiuty i pułapka, której każdy kiedyś próbuje.' },
        tactics: { title: 'Zdobywaj figury', text: 'Krótkie sztuczki, które rozstrzygają niemal każdą partię początkujących.' },
        play: { title: 'Graj prawdziwe partie', text: 'Najpierw kończ wygrane pozycje, a potem pokonaj czterech komputerowych rywali z trenerem u boku.' }
      },
      rivals: {
        1: { name: 'Pionek', title: 'Pokonaj Pionka', vs: 'Grasz z Pionkiem', text: 'Wie, jak chodzą figury, ale często zostawia je bez obrony.' },
        2: { name: 'Hopek', title: 'Pokonaj Hopka', vs: 'Grasz z Hopkiem', text: 'Bije figury bez obrony, ale nie widzi planów.' },
        3: { name: 'Basztan', title: 'Pokonaj Basztana', vs: 'Grasz z Basztanem', text: 'Dostrzega krótką taktykę i wykorzystuje błędy.' },
        4: { name: 'Regent', title: 'Pokonaj Regenta', vs: 'Grasz z Regentem', text: 'Liczy kilka ruchów naprzód i gra najlepszy ruch.' }
      },
      games: {
        pawns: { title: 'Bitwa pionów', sub: 'Twoja pierwsza partia: tylko króle i piony', tips: ['Wygrywa ten, czyj pion pierwszy dojdzie do ostatniego rzędu. Mat też wygrywa.', 'Zanim ruszysz pionem, sprawdź, czy pion przeciwnika nie może go zbić.', 'Szukaj piona, który nie ma pionów przeciwnika przed sobą ani na sąsiednich liniach. Taki pion może biec do końca.', 'Używaj króla. Potrafi zatrzymać piony przeciwnika i bronić własnych.'] },
        knights: { title: 'Skoczki w grze', sub: 'Piony i po dwa skoczki', tips: ['Nadal wygrywa ten, czyj pion pierwszy dojdzie do ostatniego rzędu. Mat też wygrywa.', 'Prowadź skoczki w stronę centrum. Na brzegu mają dużo mniej pól.', 'Skoczek może zaatakować dwa cele naraz i nic nie stanie mu na drodze.', 'Skoczek jest wart trzy piony, więc nie oddawaj go za jednego.'] },
        bishops: { title: 'Gońce w grze', sub: 'Piony, skoczki i gońce', tips: ['Nadal wygrywa ten, czyj pion pierwszy dojdzie do ostatniego rzędu. Mat też wygrywa.', 'Najpierw rusz pionem w centrum. To otworzy drogę gońcowi.', 'Przed każdym ruchem spójrz na przekątne: goniec przeciwnika może zbić z daleka.', 'Dwa gońce dobrze współpracują, bo każdy pilnuje pól innego koloru.'] },
        rooks: { title: 'Wieże w grze', sub: 'Wszystkie figury oprócz hetmanów', tips: ['Nadal wygrywa ten, czyj pion pierwszy dojdzie do ostatniego rzędu. Mat też wygrywa.', 'Wyprowadź skoczki i gońce, a potem zrób roszadę. Król będzie bezpieczny, a wieża wejdzie do gry.', 'Stawiaj wieże na liniach bez pionów.', 'Masz wolnego piona? Postaw za nim wieżę i posuwaj go naprzód.'] }
      },
      drills: {
        'drill-rooks': { title: 'Mat dwiema wieżami', sub: 'Schodki przeciw uciekającemu królowi', tips: ['Jedną wieżą odetnij rząd, żeby król nie mógł wrócić.', 'Drugą wieżą daj szacha w następnym rzędzie. Król musi się cofnąć.', 'Zamieniaj wieże rolami, aż król znajdzie się na brzegu.', 'Gdy król zaatakuje wieżę, przesuń ją na drugi koniec tego samego rzędu.'] },
        'drill-queen': { title: 'Mat hetmanem', sub: 'Hetman i król działają razem', tips: ['Postaw hetmana o skok skoczka od króla. Król ma coraz mniej miejsca.', 'Gdy król się ruszy, powtórz jego ruch hetmanem. Rób tak, aż król stanie na brzegu.', 'Wtedy zatrzymaj hetmana i zostaw królowi choć jedno pole, inaczej będzie pat.', 'Podejdź swoim królem, a potem daj mata hetmanem tuż obok króla przeciwnika.'] }
      },
      lessons: {
        board: {
          title: 'Szachownica', sub: 'Nazwy pól i ustawienie figur', keep: 'Jasne pole w prawym dolnym rogu, a każdy hetman zaczyna na polu swojego koloru.',
          steps: [
            { say: 'Naprzeciw siebie stoją dwie armie: białe i czarne. Zawsze zaczynają białe. Potem gracze ruszają się na zmianę, po jednym ruchu.' },
            { say: 'Każde pole ma nazwę. Litery biegną od lewej do prawej, od a do h. Cyfry biegną z dołu do góry, od 1 do 8. Zaznaczone pole to e4: linia e, rząd 4.' },
            { say: 'Teraz ty. Znajdź pole o tej nazwie i dotknij go.' },
            { say: 'Ustawiając prawdziwą szachownicę, sprawdź dwie rzeczy. W prawym rogu najbliżej ciebie musi być jasne pole. Każdy hetman stoi na polu swojego koloru: biały na jasnym, czarny na ciemnym.' },
            { say: 'Znajdź tę figurę i dotknij jej.', names: ['biały hetman', 'biały król', 'czarna wieża'] }
          ]
        },
        rook: {
          title: 'Wieża', sub: 'Prosto, na dowolną odległość', keep: 'Wieże chodzą po liniach prostych i lubią otwartą przestrzeń.',
          steps: [
            { say: 'Wieża chodzi prosto: w górę, w dół, w lewo lub w prawo, na dowolną odległość.' },
            { say: 'Zbierz obie gwiazdki. Przeciągnij wieżę albo dotknij jej, a potem dotknij pola.' },
            { say: 'Wieża nie potrafi skakać. Na drodze stoi twój własny pion, więc znajdź drogę naokoło.' },
            { say: 'Aby zbić, wejdź na pole z figurą przeciwnika. Ona schodzi z szachownicy, a twoja zajmuje jej miejsce. Zbij wszystkie trzy piony.' }
          ]
        },
        bishop: {
          title: 'Goniec', sub: 'Na ukos, na dowolną odległość', keep: 'Goniec nigdy nie zmienia koloru pól. Każdy z twoich dwóch gońców pilnuje jednego koloru.',
          steps: [{ say: 'Goniec chodzi po przekątnych, na dowolną odległość. Ten stoi na ciemnym polu i przez całą partię zostanie na ciemnych polach.' }, { say: 'Zbierz obie gwiazdki.' }, { say: 'Trzy gwiazdki, trzy ruchy. Dasz radę?' }]
        },
        queen: {
          title: 'Hetman', sub: 'Wieża i goniec w jednej figurze', keep: 'Hetman to twoja najsilniejsza figura, więc jego strata boli najbardziej.',
          steps: [{ say: 'Hetman, potocznie zwany królową, chodzi jak wieża albo jak goniec: prosto lub na ukos, na dowolną odległość.' }, { say: 'Zbierz wszystkie trzy gwiazdki.' }, { say: 'Zbij wszystkie trzy piony, po jednym w każdym ruchu.' }]
        },
        king: {
          title: 'Król', sub: 'Po jednym polu, nigdy w stronę zagrożenia', keep: 'Strata króla to przegrana, dlatego król nigdy nie może wejść na atakowane pole.',
          steps: [
            { say: 'Król przesuwa się o jedno pole w dowolnym kierunku. Jest powolny, ale to najważniejsza figura na szachownicy.' },
            { say: 'Przejdź królem do wszystkich trzech gwiazdek.' },
            { say: 'Czarna wieża kontroluje całą linię e, więc zaznaczone pola są zakazane. Przesuń króla na bezpieczne pole.', miss: 'To pole atakuje wieża, więc król nie może tam wejść.', done: 'Bezpiecznie. Aplikacja nie pozwoli na niedozwolony ruch królem, ale dobry gracz sam wcześniej widzi zagrożenie.' }
          ]
        },
        knight: {
          title: 'Skoczek', sub: 'Skacze w kształcie litery L', keep: 'Dwa pola prosto, jedno w bok. Skoczek zawsze ląduje na polu przeciwnego koloru.',
          steps: [
            { say: 'Skoczek, potocznie zwany koniem, porusza się w kształcie litery L: dwa pola prosto, potem jedno w bok. Z d4 może wejść na osiem zaznaczonych pól.' },
            { say: 'Doskocz do wszystkich trzech gwiazdek.' },
            { say: 'Skoczek jako jedyny przeskakuje inne figury. Piony stojące przed nim to żaden problem.' },
            { say: 'Mała zagadka: gwiazdka jest tuż obok, ale skoczek potrzebuje trzech ruchów. Znajdź drogę.' }
          ]
        },
        pawn: {
          title: 'Pion', sub: 'Idzie prosto, bije na ukos', keep: 'Piony nigdy się nie cofają, więc pomyśl, zanim ruszysz piona.',
          steps: [
            { say: 'Pion idzie o jedno pole prosto do przodu. W swoim pierwszym ruchu może przejść dwa pola.' },
            { say: 'Zbierz pionem obie gwiazdki.' },
            { say: 'Pion bije inaczej, niż chodzi: o jedno pole na ukos do przodu. Zbij oba czarne piony.' },
            { say: 'Czy biały pion na e4 może się ruszyć?', opts: [['Tak, bije na e5', 'Piony biją tylko na ukos. Czarny pion stoi dokładnie naprzeciwko.'], ['Nie, jest zablokowany', 'Pion nie może wejść na zajęte pole, a na ukos nie ma czego zbić.'], ['Tak, może się cofnąć', 'Piony nigdy się nie cofają.']] },
            { say: 'Pion, który dotrze na drugi koniec szachownicy, zamienia się w hetmana, wieżę, gońca lub skoczka. To promocja. Przesuń piona.', done: 'Najczęściej wybiera się hetmana. Dlatego jeden dodatkowy pion może wygrać partię.' }
          ]
        },
        value: {
          title: 'Ile warte są figury', sub: 'Odróżniaj dobrą wymianę od złej', keep: 'Pion 1, skoczek 3, goniec 3, wieża 5, hetman 9.',
          steps: [
            { say: 'Prosty cennik pomaga ocenić wymiany. Pion 1, skoczek 3, goniec 3, wieża 5, hetman 9. Król nie ma ceny, bo nie można go oddać.' },
            { say: 'Twój goniec (3) może zbić wieżę (5). Czarne odbiją, ale i tak zyskasz. Zrób tę wymianę.', hint: 'Spójrz wzdłuż przekątnej gońca.', done: 'Oddajesz 3 punkty, zyskujesz 5. Dobra wymiana.' },
            { say: 'Czy hetman powinien zbić piona na b7?', opts: [['Tak, to pion za darmo', 'Spójrz na gońca na c8. Broni b7 i zbije twojego hetmana.'], ['Nie, goniec zbije mojego hetmana', 'Zysk to 1 punkt, a strata 9. Zawsze pytaj: czy przeciwnik może odbić?']] },
            { say: 'Hetman może zbić gońca albo skoczka. Jeden jest broniony, drugi nie. Zbij tego bez obrony.', hint: 'Którego z nich nie broni żadna czarna figura?', wrong: { Qxe5: 'Pion na d6 broni tego gońca i zbije twojego hetmana.' }, done: 'Skoczek nie miał obrony. Takie darmowe figury rozstrzygają większość partii początkujących.' }
          ]
        },
        check: {
          title: 'Szach', sub: 'Trzy sposoby obrony atakowanego króla', keep: 'Szach? Odejdź, zasłoń króla albo zbij atakującą figurę.',
          steps: [
            { say: 'Gdy jakaś figura atakuje króla, mówimy, że król jest szachowany. Trzeba zareagować natychmiast. Żaden inny ruch nie jest dozwolony.' },
            { say: 'Daj szacha wieżą.', hint: 'Postaw wieżę w tym samym rzędzie lub na tej samej linii co czarny król.', done: 'Szach. Czarne muszą teraz odpowiedzieć.' },
            { say: 'Teraz szachowany jest twój król. Sposób pierwszy: przejdź królem na bezpieczne pole.', miss: 'To pole nadal atakuje wieża. Zejdź z linii e.', done: 'Król zszedł z linii wieży.' },
            { say: 'Sposób drugi: zasłoń króla. Postaw figurę między wieżą a królem.', hint: 'Goniec może wejść na f1.', miss: 'To nie broni przed szachem. Coś musi stanąć na e1 albo f1.', done: 'Goniec osłania króla.' },
            { say: 'Sposób trzeci, często najlepszy: zbij figurę, która daje szacha.', hint: 'Idź wzrokiem po przekątnej gońca aż do pierwszego rzędu.', miss: 'To nie broni przed szachem. Czy coś może zbić wieżę?', done: 'Nie ma atakującego, nie ma szacha, a do tego zdobywasz wieżę.' }
          ]
        },
        mate: {
          title: 'Mat i pat', sub: 'Jak się wygrywa i jak wygrana ucieka', keep: 'Szach bez obrony to mat. Brak dozwolonego ruchu bez szacha to pat, czyli remis.',
          steps: [
            { say: 'Czarny król jest szachowany i nie ma ratunku: blokują go własne piony, nic nie może go zasłonić i nic nie może zbić wieży. To mat, wygrywają białe.' },
            { say: 'Daj mata w jednym ruchu.', hint: 'Postaw hetmana tuż obok czarnego króla, na polu bronionym przez twojego króla.', done: 'Król broni hetmana, więc nie można go zbić. To najczęstszy mat ze wszystkich.' },
            { say: 'Jedna wieża już trzyma króla na ostatnim rzędzie. Dokończ drugą.', hint: 'Daj szacha na ostatnim rzędzie wieżą z linii b.', done: 'Jedna wieża pilnuje 7. rzędu, druga atakuje 8. To mat schodkowy.' },
            { say: 'Ruch mają czarne. Czy to mat?', opts: [['Tak, białe wygrywają', 'Spójrz jeszcze raz: nic nie atakuje króla na h8, więc nie ma szacha.'], ['Nie, to remis', 'Czarne nie są szachowane, ale nie mają dozwolonego ruchu. To pat, więc partia kończy się remisem, choć białe mają dodatkowego hetmana.']] },
            { say: 'Ta sama pozycja, jeden ruch wcześniej. Znajdź ruch, który wygrywa, a nie ten, który daje remis.', hint: 'Wygrywający ruch musi być szachem.', wrong: { Qf7: 'To znowu pat. Czarne nie mają dozwolonego ruchu, ale nie są szachowane, więc jest remis.' }, done: 'Przy dużej przewadze zawsze sprawdzaj, czy przeciwnik ma jeszcze dozwolony ruch.' }
          ]
        },
        special: {
          title: 'Roszada i bicie w przelocie', sub: 'Dwa wyjątkowe ruchy, które trzeba znać', keep: 'Roszadę rób wcześnie prawie w każdej partii. Bicie w przelocie działa tylko od razu po ruchu piona o dwa pola.',
          steps: [
            { say: 'Roszada przesuwa dwie figury naraz. Król idzie dwa pola w stronę wieży, a wieża przeskakuje na jego drugą stronę. Król jest bezpieczny, a wieża wchodzi do gry.' },
            { say: 'Zrób krótką roszadę: przesuń króla z e1 na g1.', hint: 'Przesuń króla o dwa pola w prawo. Wieża ruszy się sama.', done: 'Król schował się za pionami.' },
            { say: 'Możesz też zrobić długą roszadę. Przesuń króla z e1 na c1.', hint: 'Przesuń króla o dwa pola w lewo.', done: 'Ten sam pomysł, tylko wieża ma dłuższą drogę.' },
            { say: 'Roszada jest dozwolona tylko wtedy, gdy ani król, ani ta wieża jeszcze się nie ruszały, pola między nimi są puste, a król nie zaczyna, nie przechodzi i nie kończy na atakowanym polu.' },
            { say: 'Czy białe mogą tu zrobić roszadę?', opts: [['Tak', 'Spójrz wzdłuż przekątnej gońca z a6. Atakuje f1, czyli pole, przez które musi przejść król.'], ['Nie, król przeszedłby przez atakowane pole', 'Goniec na a6 kontroluje f1. Gdy zasłonisz tę przekątną, roszada znów będzie możliwa.']] },
            { say: 'Bicie w przelocie: czarne właśnie przesunęły piona d o dwa pola i stanął on obok twojego piona. Tylko w tym ruchu możesz go zbić tak, jakby przeszedł jedno pole. Zbij go.', hint: 'Przesuń piona na ukos na d6, czyli na pole, które czarny pion przeskoczył.', done: 'Zdarza się rzadko, ale jest dozwolone. Już cię to nie zaskoczy.' }
          ]
        },
        notation: {
          title: 'Zapis ruchów', sub: 'Co znaczą Nf3, Bxc6 i O-O', keep: 'Litera figury i pole. Brak litery oznacza piona. x to bicie, + to szach, # to mat.',
          steps: [
            { say: 'Ruch zapisuje się literą figury i nazwą pola. Używamy liter międzynarodowych: K król, Q hetman, R wieża, B goniec, N skoczek. Pion nie ma litery. Nf3 to skoczek na f3, a e4 to pion na e4. W polskich książkach spotkasz też litery H, W, G i S.' },
            { say: 'Zagraj Nf3.', hint: 'N to skoczek. Który skoczek może wejść na f3?', done: 'Właśnie tak.' },
            { say: 'x oznacza bicie. Zagraj Bxc6.', hint: 'Goniec z b5 bije na c6.', done: 'Dobrze. Zobaczysz też O-O jako roszadę, + jako szacha i # jako mata.' }
          ]
        },
        principles: {
          title: 'Twoje pierwsze dziesięć ruchów', sub: 'Trzy cele dobre w każdym debiucie', keep: 'Centrum, rozwój, roszada. Z tymi trzema celami dojdziesz do dobrej pozycji bez uczenia się na pamięć.',
          steps: [
            { say: 'Nie musisz uczyć się debiutów na pamięć, żeby dobrze zacząć. Wystarczą trzy cele: zajmij centrum, wyprowadź figury i zrób roszadę. Zaznaczone pola to centrum.' },
            { say: 'Cel pierwszy: centrum. Przesuń piona o dwa pola na zaznaczone pole w centrum.', hint: 'Przesuń o dwa pola piona sprzed króla albo sprzed hetmana.', done: 'Z centrum figury docierają na obie strony szachownicy. Ten pion otworzył też drogę gońcowi.' },
            { say: 'Cel drugi: wyprowadź figury. Zacznij od skoczka i postaw go bliżej centrum.', hint: 'Skoczki dobrze stoją na f3 i c3, a nie na brzegu.', wrong: { Nh3: 'Skoczek na brzegu ma o połowę mniej pól. Kieruj go do centrum.', Na3: 'Skoczek na brzegu ma o połowę mniej pól. Kieruj go do centrum.' }, done: 'Z f3 skoczek atakuje też piona na e5. Rozwój połączony z groźbą jest jeszcze lepszy.' },
            { say: 'Teraz goniec. Postaw go na aktywnej przekątnej i zwolnij miejsce na roszadę.', hint: 'Goniec z f1 może wejść na c4 lub b5.', done: 'Skoczek i goniec są w grze, więc pola między królem a wieżą są puste.' },
            { say: 'Cel trzeci: roszada.', hint: 'Przesuń króla z e1 na g1.', done: 'Cztery ruchy i król jest już bezpieczny.' },
            { say: 'Ruch białych. Który plan pasuje do trzech celów?', opts: [['Wyprowadzić hetmana do ataku', 'Wcześnie wyprowadzony hetman staje się celem. Każda jego ucieczka to strata czasu.'], ['Ruszyć skoczkiem jeszcze raz, na g5', 'Są takie podstępne warianty, ale zasada brzmi: najpierw rusz każdą figurą raz, dopiero potem którąś drugi raz.'], ['Obronić e4 ruchem d3, a potem zrobić roszadę', 'Ten ruch broni piona w centrum, otwiera drogę drugiemu gońcowi i zachowuje roszadę.']] },
            { say: 'Obie strony trzymały się celów: piony w centrum, skoczki i gońce w grze, króle po roszadzie. Teraz zaczyna się prawdziwa walka. W partiach trener pokazuje tę listę i odhacza kolejne cele.' }
          ]
        },
        safety: {
          title: 'Figury za darmo i figury bronione', sub: 'Nawyk, który wygrywa najwięcej partii', keep: 'Przed każdym ruchem zadaj dwa pytania. Co mogę zbić? Co może zbić przeciwnik?',
          steps: [
            { say: 'Przed każdym ruchem zadaj dwa pytania: Co mogę zbić za darmo? Co może mi zbić przeciwnik? To one rozstrzygają większość partii początkujących.' },
            { say: 'Czarne postawiły hetmana na niebezpiecznym polu. Zdobądź go.', hint: 'Twój skoczek z c3 patrzy na d5.', done: 'Jeśli czarne odbiją, stracisz skoczka, ale zdobywasz hetmana.' },
            { say: 'Czarny pion atakuje twojego skoczka. Przenieś go w bezpieczne miejsce.', hint: 'Wejdź skoczkiem na dowolne pole, którego czarne nie atakują.', bad: 'Jedną z twoich figur wciąż można zbić. Sprawdź, co atakuje czarny pion.', done: 'Skoczek za piona to zły interes. Sztuka polega na tym, by zauważyć to na czas.' },
            { say: 'Skoczek na e5 ma jednego obrońcę, a atakujesz go dwa razy. Gdy atakujących jest więcej niż obrońców, możesz go zdobyć. Zacznij od najtańszej figury.', hint: 'Najpierw zbij skoczkiem, potem wieżą.', wrong: { Rxe5: 'Dobry cel, zła kolejność. Zacznij od skoczka, bo wieża jest więcej warta.' }, done: 'Dwóch atakujących na jednego obrońcę. Skoczek zdobyty.' },
            { say: 'Grasz czarnymi. Białe grożą matem na f7. Powstrzymaj ich.', hint: 'Obroń f7 jeszcze raz albo zasłoń drogę hetmana.', wrong: { Nf6: 'To atakuje hetmana, ale Qxf7 daje mata wcześniej. Najpierw zajmij się groźbą.' }, bad: 'Białe zagrają Qxf7 i będzie mat. Twój ruch musi temu zapobiec.', done: 'Groźba odparta. Dokładnie tę pułapkę ćwiczy debiut „Obrona przed szewskim matem”.' }
          ]
        },
        fork: {
          title: 'Widełki', sub: 'Zaatakuj dwa cele jedną figurą', keep: 'Jedna figura, dwa cele. Przeciwnik uratuje tylko jeden.',
          steps: [
            { say: 'Ten skoczek atakuje jednocześnie króla i hetmana. Czarne muszą ratować króla, więc tracą hetmana. To są widełki.' },
            { say: 'Znajdź widełki skoczkiem, które zdobywają wieżę.', hint: 'Z którego pola atakujesz jednocześnie e8 i a8?', done: 'Najpierw szach, potem zabierasz wieżę.' },
            { say: 'Nawet pion może dać widełki. Zaatakuj dwie czarne figury jednym ruchem.', hint: 'Piony atakują na ukos. Który ruch trafia jednocześnie w d5 i f5?', done: 'Czarne mogły uratować tylko jedną figurę. Oddajesz piona (1), a zdobywasz gońca (3).' },
            { say: 'Hetman świetnie nadaje się do widełek. Znajdź szacha, który atakuje też niebronioną wieżę.', hint: 'Szukaj na długiej przekątnej do a8 pola, z którego dasz też szacha.', done: 'Wypatruj niebronionych figur. To dzięki nim widełki działają.' }
          ]
        },
        pin: {
          title: 'Związanie', sub: 'Unieruchom figurę stojącą przed królem', keep: 'Związana figura nie ucieknie, więc zaatakuj ją jeszcze raz.',
          steps: [
            { say: 'Czarny skoczek stoi między twoją wieżą a czarnym królem. Gdyby odszedł, król byłby szachowany, więc nie może się ruszyć wcale. Jest związany.' },
            { say: 'Związana figura to łatwy cel. Zaatakuj ją czymś tanim.', hint: 'Który pion może zaatakować e5?', done: 'Nie mogła uciec. Najpierw zwiąż, potem dokładaj atakujących.' },
            { say: 'Zwiąż hetmana z jego królem i zdobądź go.', hint: 'Postaw gońca na przekątnej prowadzącej do e8, tam gdzie broni go twój pion.', done: 'Hetman mógł zbić gońca, ale twój pion odbił.' },
            { say: 'Wygląda na to, że skoczka na g6 broni pion z f7. Czy na pewno?', hint: 'Idź po przekątnej gońca od c4. Co stoi za pionem?', done: 'Pion na f7 jest związany z królem, więc nie może odbić. Skoczek był za darmo.' }
          ]
        },
        skewer: {
          title: 'Rożen i atak z odsłony', sub: 'Zdobądź to, co stoi z tyłu', keep: 'Patrz wzdłuż linii. Co stoi za pierwszą figurą?',
          steps: [
            { say: 'Rożen to odwrócone związanie: cenniejsza figura stoi z przodu i musi odejść, a ty bijesz to, co jest za nią. Daj szacha i zdobądź hetmana.', hint: 'Król i hetman stoją w jednym rzędzie. Postaw tam też wieżę.', done: 'Król musiał ustąpić.' },
            { say: 'Ten sam pomysł, tym razem gońcem. Celem jest wieża na g8.', hint: 'Która przekątna przechodzi przez d5 i g8?', done: 'Król i niebroniona figura na jednej linii? Zawsze szukaj rożna.' },
            { say: 'Atak z odsłony: ruszasz jedną figurą i otwierasz linię tej, która stoi za nią. Gdy skoczek odejdzie z e5, wieża da szacha. Dokąd powinien pójść, by zrobić największą szkodę?', hint: 'Szach jest za darmo, więc skoczek może śmiało zaatakować hetmana.', done: 'Czarne musiały najpierw odpowiedzieć na szacha wieżą, więc hetmana nie dało się uratować.' }
          ]
        },
        mates: {
          title: 'Typowe maty', sub: 'Sześć zakończeń, które będą się powtarzać', keep: 'Gdy król ma mało wolnych pól, sprawdź każdy szach.',
          steps: [
            { say: 'Mat na ostatniej linii. Król jest uwięziony za własnymi pionami. Mat w jednym ruchu.', hint: 'Idź aż na ostatni rząd.', done: 'Żeby uniknąć tego w swoich partiach, zagraj na przykład h3 i zostaw królowi pole ucieczki.' },
            { say: 'Hetman i pomocnik. Czarne nie zauważyły groźby na f7. Mat w jednym ruchu.', hint: 'Twój goniec broni f7.', done: 'To szewski mat. Osobny debiut pokazuje, jak się przed nim bronić.' },
            { say: 'Hetman i goniec na jednej przekątnej. Mat w jednym ruchu.', hint: 'Goniec stoi za hetmanem i broni go aż do h7.', done: 'Dwie figury wycelowane w skrzydło królewskie są zawsze groźne.' },
            { say: 'Mat duszony. Króla otaczają jego własne figury. Mat w jednym ruchu.', hint: 'Wskoczyć może tu tylko skoczek.', done: 'Król nie ma pola ucieczki i nic nie może zbić skoczka.' },
            { say: 'Mat schodkowy, tym razem w dwóch ruchach. Spychaj króla rząd po rzędzie.', hint: 'Jedna wieża trzyma 6. rząd. Drugą zajmij 7.', done: 'Każda wieża zajmuje jeden rząd, a potem zamieniają się rolami.' },
            { say: 'Ostatnia linia ze strażnikiem. Czarna wieża broni jej raz, a ty atakujesz ją dwa razy. Mat w dwóch ruchach.', hint: 'Zmuś strażnika, żeby zbił twoją pierwszą wieżę.', done: 'Oddajesz wieżę i wygrywasz partię.' }
          ]
        },
        mixed: {
          title: 'Ćwiczenia mieszane', sub: 'Sześć zadań bez podanego tematu', keep: 'Najpierw szachy, potem bicia, potem groźby.',
          steps: [
            { say: 'W prawdziwej partii nikt ci nie powie, jakiej sztuczki szukać. Sprawdź wszystkie szachy, potem wszystkie bicia, potem wszystkie groźby. Białe zaczynają i wygrywają.', hint: 'Wieża i skoczek działają razem. Skoczek broni h7.', done: 'Skoczek pilnuje jednocześnie h7 i g8.' },
            { say: 'Białe zaczynają i wygrywają.', hint: 'Król i hetman stoją na tej samej przekątnej.', done: 'To rożen.' },
            { say: 'Białe zaczynają i wygrywają.', hint: 'Sprawdź, jakie szachy może dać skoczek.', done: 'Widełki na króla i hetmana.' },
            { say: 'Białe zaczynają i zdobywają figurę.', hint: 'Goniec na e6 utknął przed swoim królem.', done: 'Goniec był związany, więc zdobył go zwykły pion.' },
            { say: 'Białe zaczynają i zdobywają figurę.', hint: 'Znajdź szacha, który atakuje też niebronionego gońca.', done: 'Widełki hetmanem na niebronioną figurę.' },
            { say: 'Białe zaczynają i wygrywają.', hint: 'Czy czarny hetman jest broniony? Co się stanie, gdy go zbijesz?', done: 'Hetman zbity, a do tego mat.' }
          ]
        }
      },
      openings: {
        italian: {
          title: 'Partia włoska', sub: 'Białe: szybki rozwój, proste plany', intro: 'Najbardziej naturalny debiut dla białych. Pion w centrum, skoczek, goniec, roszada. Każdy ruch realizuje jeden z trzech celów.',
          plan: 'Król jest po roszadzie, centrum jest mocne, a wieża wspiera e4. Teraz przeprowadź skoczka z b1 na d2 i f1 albo zagraj d4, gdy będzie dobrze przygotowane.',
          steps: [
            ['', 'Zajmij centrum i otwórz drogę gońcowi oraz hetmanowi.', 'Zacznij od centrum.'],
            ['Czarne robią to samo.', 'Wyprowadź skoczka i zaatakuj piona na e5.', 'Rozwiń figurę i zaatakuj e5.'],
            ['Czarne bronią piona skoczkiem.', 'Wyceluj gońca w f7, najsłabszy punkt przy czarnym królu. Broni go tylko król.', 'Skąd goniec celuje w f7?'],
            ['Czarne robią to samo i patrzą na f2.', 'Przygotuj większe centrum z późniejszym d4. Goniec zyskuje też pole odwrotu na c2.', 'Przygotuj d4 małym ruchem piona.'],
            ['Czarne atakują twojego piona na e4.', 'Obroń e4 i otwórz drogę drugiemu gońcowi.', 'Twój pion na e4 jest atakowany.'],
            ['Czarne wspierają e5 i uwalniają gońca.', 'Król w bezpieczne miejsce. Wszystkie trzy cele osiągnięte.', 'Został jeszcze jeden z trzech celów.'],
            ['Czarne też robią roszadę.', 'Wieża po roszadzie przechodzi na linię e i dodatkowo wspiera e4.', 'Daj wieży zadanie.']
          ]
        },
        london: {
          title: 'System londyński', sub: 'Białe: prawie zawsze to samo ustawienie', intro: 'Jeśli chcesz mieć jedno ustawienie prawie na wszystko, wybierz to. Figury trafiają zwykle na te same pola, więc niewiele trzeba pamiętać.',
          plan: 'Piony na c3, d4 i e3 tworzą mocny trójkąt. Teraz zrób roszadę, a potem pomyśl o skoczku na e5 i ataku na skrzydle królewskim.',
          steps: [
            ['', 'Zajmij centrum pionem hetmańskim. Hetman już go broni.', 'Zacznij pionem sprzed hetmana.'],
            ['Czarne nie pozwalają na e4.', 'Wyprowadź tego gońca, zanim zamknie go pion e. To główna myśl systemu londyńskiego.', 'Którego gońca zamknęłoby e3?'],
            ['Czarne rozwijają skoczka.', 'Wesprzyj d4 i otwórz drogę drugiemu gońcowi.', 'Wesprzyj d4.'],
            ['Czarne robią to samo, ale ich goniec na c8 utknął za pionem.', 'Skoczek w stronę centrum, gotowy do skoku na e5.', 'Wyprowadź skoczka ze skrzydła królewskiego.'],
            ['Czarne atakują twoje centrum.', 'Wesprzyj d4 jeszcze raz. Jeśli czarne zbiją, odbij pionem i zachowaj piona w centrum.', 'Wesprzyj d4 jeszcze raz.'],
            ['Nacisk na d4 rośnie.', 'Wyprowadź ostatniego skoczka. Z d2 nie zasłania pionowi b2 obrony c3 i wspiera e4.', 'Jeden skoczek jest jeszcze w domu.'],
            ['Czarne proponują wymianę gońców.', 'Cofnij się. Jeśli czarne zbiją na g3, odbijesz pionem h, a wieża dostanie otwartą linię.', 'Czarne zaczepiają twojego gońca.'],
            ['Czarne robią roszadę.', 'Goniec celuje w h7, tuż obok czarnego króla. Możesz już robić roszadę.', 'Wyceluj ostatniego gońca w czarnego króla.']
          ]
        },
        e5: {
          title: 'Czarnymi przeciw 1. e4', sub: 'Odpowiedz e5 i rozwijaj figury', intro: 'Większość początkujących zaczyna pionem królewskim. Odpowiedz w centrum, rozwijaj figury z groźbami, a po kilku ruchach pozycja będzie równa.',
          plan: 'Pozycja jest równa, a wszystkie cele osiągnięte. Teraz zagraj a6, żeby goniec miał dokąd się cofnąć, a potem wyprowadź gońca z c8.',
          steps: [
            ['Białe zajmują centrum.', 'Od razu zajmij swoją część centrum.', 'Odpowiedz pionem w centrum.'],
            ['Białe atakują twojego piona na e5.', 'Obroń piona i jednocześnie rozwiń figurę.', 'Obroń e5 figurą.'],
            ['Goniec celuje w f7.', 'Rozwiń figurę i zaatakuj piona na e4. Teraz to białe mają kłopot.', 'Rozwiń figurę i zaatakuj e4.'],
            ['Białe bronią e4.', 'Aktywny goniec patrzy na f2, a droga do roszady jest wolna.', 'Wyprowadź aktywnie gońca.'],
            ['Białe przygotowują d4.', 'Solidnie wesprzyj e5 i otwórz przekątną drugiemu gońcowi.', 'Wesprzyj e5 pionem.'],
            ['Białe robią roszadę.', 'Zrób to samo. Król jest bezpieczny, a trzy cele osiągnięte.', 'Dokończ listę celów.']
          ]
        },
        qgd: {
          title: 'Czarnymi przeciw 1. d4', sub: 'Nieprzyjęty gambit hetmański, solidny mur', intro: 'Gdy białe zaczynają pionem hetmańskim, zbuduj mocne centrum i spokojnie rozwijaj za nim figury. Białe często oferują piona na c4. Nie musisz go bić.',
          plan: 'Pozycja jest solidna, a król bezpieczny. Uwolnij grę ruchem c5 w odpowiedniej chwili i znajdź pole dla gońca z c8.',
          steps: [
            ['Białe zaczynają pionem hetmańskim.', 'Zajmij centrum i nie pozwól białym na e4.', 'Zatrzymaj e4 białych.'],
            ['Gambit hetmański. Białe atakują d5 z boku.', 'Wesprzyj d5 drugim pionem. Jeśli białe zbiją, odbijesz i zachowasz piona w centrum.', 'Wesprzyj d5 pionem.'],
            ['Nacisk na d5 rośnie.', 'Rozwiń figurę i jeszcze raz obroń d5.', 'Rozwiń figurę i obroń d5.'],
            ['Białe wiążą twojego skoczka z hetmanem.', 'Zlikwiduj związanie. Gdy goniec stanie pośrodku, skoczek znów może się swobodnie ruszać.', 'Twój skoczek jest związany.'],
            ['Białe otwierają drogę gońcowi.', 'Najpierw bezpieczeństwo.', 'Bezpieczeństwo króla.'],
            ['Białe rozwijają figurę.', 'Wesprzyj drugiego skoczka i przygotuj c5.', 'Wyprowadź ostatniego skoczka, ale nie blokuj piona c.']
          ]
        },
        scholar: {
          title: 'Obrona przed szewskim matem', sub: 'Czarne: ukarz zbyt wczesnego hetmana', intro: 'Prędzej czy później ktoś spróbuje dać ci mata w czterech ruchach. Poznaj tę krótką obronę, a to ty będziesz mieć przewagę.',
          plan: 'Hetman białych ruszył się dwa razy i nic nie zyskał. Twój król jest po roszadzie, a figury są w grze. Dlatego wczesne ataki hetmanem nie działają na kogoś, kto zna odpowiedź.',
          steps: [
            ['Zwykły początek.', 'Zajmij centrum.', 'Zajmij centrum.'],
            ['Hetman wychodzi wcześnie i atakuje e5.', 'Rozwiń figurę i obroń piona na e5. Nie graj jeszcze g6: Qxe5+ zdobyłoby twoją wieżę na h8.', 'Najpierw obroń e5.'],
            ['Teraz grozi Qxf7 z matem.', 'Zasłoń hetmanowi drogę do f7 i zaatakuj go. Teraz g6 jest bezpieczne, bo e5 jest bronione.', 'Zasłoń drogę i zaatakuj hetmana.'],
            ['Hetman znów patrzy na f7.', 'Zasłoń linię f i rozwiń figurę. Groźba znika.', 'Zasłoń linię f.'],
            ['Białe wreszcie rozwijają figurę.', 'Goniec idealnie pasuje za piona na g6.', 'Wykorzystaj pole za g6.'],
            ['Białe otwierają drogę drugiemu gońcowi.', 'Król bezpieczny, figury w grze. Stoisz lepiej niż białe.', 'Dokończ listę celów.']
          ]
        }
      },
      names: {
        'King’s Pawn Opening': 'Debiut piona królewskiego', 'Open Game': 'Partia otwarta', 'Queen’s Pawn Opening': 'Debiut piona hetmańskiego', 'English Opening': 'Partia angielska', 'Réti Opening': 'Debiut Rétiego', 'Italian Game': 'Partia włoska', 'Two Knights Defence': 'Obrona dwóch skoczków',
        'Ruy Lopez': 'Partia hiszpańska', 'Scotch Game': 'Partia szkocka', 'Four Knights Game': 'Partia czterech skoczków', 'Petrov Defence': 'Obrona rosyjska', 'Philidor Defence': 'Obrona Philidora', 'Vienna Game': 'Partia wiedeńska', 'Bishop’s Opening': 'Debiut gońca', 'Wayward Queen Attack': 'Wczesny atak hetmanem',
        'Sicilian Defence': 'Obrona sycylijska', 'French Defence': 'Obrona francuska', 'Caro-Kann Defence': 'Obrona Caro-Kann', 'Scandinavian Defence': 'Obrona skandynawska', 'Pirc Defence': 'Obrona Pirca', 'Queen’s Gambit': 'Gambit hetmański', 'Queen’s Gambit Declined': 'Nieprzyjęty gambit hetmański', 'Queen’s Gambit Accepted': 'Przyjęty gambit hetmański',
        'Slav Defence': 'Obrona słowiańska', 'London System': 'System londyński', 'Indian Defence': 'Obrona indyjska', 'King’s Indian Defence': 'Obrona królewsko-indyjska', 'Nimzo-Indian Defence': 'Obrona Nimzowitscha', 'Queen’s Pawn Game': 'Partia piona hetmańskiego'
      }
    }
  };
})();
if (typeof module !== 'undefined') module.exports = LANG_PL;
