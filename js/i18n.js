/* All interface text lives here. To add a language, add a new top-level key. */
;(function (g) {
  var B = g.BPA = g.BPA || {};
  var D = {
  en: {
    "title.home":"BrainPlay Arena – Free Daily Number Puzzles and Brain Games",
    "title.game":"Daily Number Challenge – Free Number Sequence Puzzle | BrainPlay Arena",
    "title.how":"How to Play – BrainPlay Arena","title.guides":"Puzzle and Brain Training Guides – BrainPlay Arena",
    "title.about":"About – BrainPlay Arena","title.contact":"Contact – BrainPlay Arena",
    "title.privacy":"Privacy Policy – BrainPlay Arena","title.terms":"Terms and Conditions – BrainPlay Arena",
    "skip":"Skip to content","nav.home":"Home","nav.play":"Play","nav.how":"How to play","nav.guides":"Guides","nav.about":"About",
    "lang.btn":"Français","lang.aria":"Switch language to French",
    "home.h":"Find the missing number. Beat today’s puzzle.","home.lead":"Free number puzzles you can start in one tap. No account, no download. Five new sequences every day, the same for everyone.",
    "home.cta":"Play today’s challenge","home.practice":"Practise first","home.tiles":"Example puzzle: 2, 4, 6, question mark, 10. The answer is 8.",
    "daily.h":"Today’s challenge","daily.todo":"Five sequences, from easy to hard. Everyone gets the same ones today.","daily.done":"Done for today. Your score: {score}. Come back tomorrow for new puzzles.",
    "streak":"Day streak: {n}","lib.h":"Game library","lib.sub":"Explore our three free games: Daily Number Challenge, Memory Match and Odd Tile Rush. More games are coming soon.",
    "game.dnc":"Daily Number Challenge","game.dnc.d":"Spot the rule and fill in the missing number. Three difficulty levels, a timer and a daily set.",
    "badge.play":"Playable","badge.soon":"Coming soon","btn.play":"Play now",
    "g.mm":"Memory Match","g.mm.d":"Flip cards and find the pairs.",
    "g.otr":"Odd Tile Rush","g.otr.d":"Spot the one tile that is different!",
    "g.pm":"Pattern Master","g.pm.d":"Continue visual patterns.",
    "g.cl":"Color Logic","g.cl.d":"Solve puzzles built on colour rules.","g.ns":"Number Sequence","g.ns.d":"Longer sequences and new rule types.",
    "g.qb":"Quick Brain Challenge","g.qb.d":"Fast rounds of mixed mini-puzzles.","g.wp":"Word Puzzle","g.wp.d":"Word-based brain teasers.",
    "store.h":"Your progress stays on your device","store.p":"Scores and streaks are saved in your browser only. They can disappear if you clear your browser data or switch devices.",
    "guides.h":"Learn how to solve them","guides.p":"Short guides on number patterns and on what brain training can and cannot do.","guides.cta":"Read the guides",
    "foot.note":"BrainPlay Arena is an independent project. Progress is stored locally in your browser. No account is needed.",
    "foot.privacy":"Privacy","foot.terms":"Terms","foot.contact":"Contact",
    "menu.h":"Choose how to play","menu.daily":"Daily challenge","menu.dailyDone":"Daily challenge completed","menu.practice":"Practice",
    "diff.easy":"Easy","diff.medium":"Medium","diff.hard":"Hard","menu.best":"Best scores","menu.none":"Not played yet",
    "menu.dailyBest":"Today: {score} points","menu.sound":"Sound","on":"On","off":"Off","menu.stats":"Puzzles solved: {c} of {p}",
    "mode.daily":"Daily","q":"Question {n} of {t}","time":"Time: {s}s","pts":"Score: {s}","answer":"Your answer","submit":"Check answer",
    "hint":"Hint","next":"Next question","finish":"See results",
    "ok":"Correct! +{p} points","bad":"Not quite. The answer was {a}.","timeout":"Time is up. The answer was {a}.","invalid":"Enter a whole number, for example 12 or -3.",
    "res.h":"Results","res.score":"{s} points","res.correct":"{c} of {t} correct","res.best":"New best score!","res.streak":"Day streak: {n}",
    "res.again":"Play again","res.menu":"Back to menu","res.dailyNote":"Daily challenge saved. New puzzles tomorrow.",
    "hint.diff":"Look at the difference between neighbouring numbers.","hint.mul":"Try dividing each number by the one before it.",
    "hint.pow":"Compare the numbers with squares (1, 4, 9, 16) or cubes (1, 8, 27).","hint.fib":"Try adding two neighbouring numbers.",
    "hint.inter":"Look at every second number on its own.","hint.lin":"Each step may multiply, then add or subtract a fixed number.",
    "exp.arith":"Rule: add {s} each time.","exp.sub":"Rule: subtract {s} each time.","exp.mul":"Rule: multiply by {r} each time.",
    "exp.addInc":"Rule: the gaps grow by {k} each step (+{d}, +{e}, +{f}…).","exp.squares":"Rule: n² + {c}, counting from n = {o}.",
    "exp.cubes":"Rule: n³ + {c}, counting from n = {o}.","exp.fib":"Rule: each number is the sum of the two before it.",
    "exp.alt":"Rule: the steps alternate between +{a} and +{b}.","exp.inter":"Rule: two patterns take turns. One adds {a}, the other doubles.",
    "exp.linP":"Rule: multiply by {p}, then add {q}.","exp.linM":"Rule: multiply by {p}, then subtract {q}.",
    "gi.h":"How to play","gi.1":"Each puzzle shows a row of numbers with one missing, marked by a question mark.","gi.2":"Find the rule that links the numbers, then type the missing number.",
    "gi.3":"Example: 2, 4, 6, ?, 10 adds 2 each time, so the answer is 8.","gi.4":"Faster answers earn more points. Each level has a time limit per question.",
    "gi.5":"The daily challenge has five puzzles and is the same for everyone on a given date. Practice mode gives ten new random puzzles.",
    "gi.save":"Scores, streaks and settings are saved in this browser only. Clearing browser data or using another device resets them.",
    "err.storage":"Your browser blocked saving, so progress will not be kept after you close this page."
  },
  fr: {
    "title.home":"BrainPlay Arena – Casse-têtes numériques quotidiens et jeux de réflexion gratuits",
    "title.game":"Défi numérique du jour – Suite de nombres gratuite | BrainPlay Arena",
    "title.how":"Comment jouer – BrainPlay Arena","title.guides":"Guides de puzzles et d’entraînement cérébral – BrainPlay Arena",
    "title.about":"À propos – BrainPlay Arena","title.contact":"Contact – BrainPlay Arena",
    "title.privacy":"Politique de confidentialité – BrainPlay Arena","title.terms":"Conditions d’utilisation – BrainPlay Arena",
    "skip":"Aller au contenu","nav.home":"Accueil","nav.play":"Jouer","nav.how":"Comment jouer","nav.guides":"Guides","nav.about":"À propos",
    "lang.btn":"English","lang.aria":"Passer la langue en anglais",
    "home.h":"Trouvez le nombre manquant. Battez le défi du jour.","home.lead":"Des casse-têtes numériques gratuits, à lancer en un geste. Sans compte, sans téléchargement. Cinq nouvelles suites chaque jour, les mêmes pour tout le monde.",
    "home.cta":"Jouer au défi du jour","home.practice":"S’entraîner d’abord","home.tiles":"Exemple : 2, 4, 6, point d’interrogation, 10. La réponse est 8.",
    "daily.h":"Défi du jour","daily.todo":"Cinq suites, de facile à difficile. Tout le monde a les mêmes aujourd’hui.","daily.done":"C’est fait pour aujourd’hui. Votre score : {score}. Revenez demain pour de nouveaux défis.",
    "streak":"Série de jours : {n}","lib.h":"Bibliothèque de jeux","lib.sub":"Découvrez nos trois jeux gratuits : Défi numérique du jour, Memory Match et Intrus Express. D’autres jeux arrivent bientôt.",
    "game.dnc":"Défi numérique du jour","game.dnc.d":"Repérez la règle et complétez le nombre manquant. Trois niveaux, un chronomètre et une série quotidienne.",
    "badge.play":"Jouable","badge.soon":"Bientôt","btn.play":"Jouer",
    "g.mm":"Memory Match","g.mm.d":"Retournez les cartes et trouvez les paires.",
    "g.otr":"Intrus Express","g.otr.d":"Trouvez la tuile qui est différente des autres !",
    "g.pm":"Pattern Master","g.pm.d":"Continuez des motifs visuels.",
    "g.cl":"Color Logic","g.cl.d":"Résolvez des énigmes basées sur les couleurs.","g.ns":"Number Sequence","g.ns.d":"Suites plus longues et nouvelles règles.",
    "g.qb":"Quick Brain Challenge","g.qb.d":"Manches rapides de mini-énigmes variées.","g.wp":"Word Puzzle","g.wp.d":"Casse-têtes de mots.",
    "store.h":"Votre progression reste sur votre appareil","store.p":"Les scores et séries sont enregistrés uniquement dans votre navigateur. Ils peuvent disparaître si vous effacez les données du navigateur ou changez d’appareil.",
    "guides.h":"Apprenez à les résoudre","guides.p":"Guides courts sur les suites de nombres et sur ce que l’entraînement cérébral peut ou ne peut pas faire.","guides.cta":"Lire les guides",
    "foot.note":"BrainPlay Arena est un projet indépendant. La progression est enregistrée localement dans votre navigateur. Aucun compte n’est nécessaire.",
    "foot.privacy":"Confidentialité","foot.terms":"Conditions","foot.contact":"Contact",
    "menu.h":"Choisissez votre mode","menu.daily":"Défi du jour","menu.dailyDone":"Défi du jour terminé","menu.practice":"Entraînement",
    "diff.easy":"Facile","diff.medium":"Moyen","diff.hard":"Difficile","menu.best":"Meilleurs scores","menu.none":"Pas encore joué",
    "menu.dailyBest":"Aujourd’hui : {score} points","menu.sound":"Son","on":"Activé","off":"Désactivé","menu.stats":"Énigmes résolues : {c} sur {p}",
    "mode.daily":"Quotidien","q":"Question {n} sur {t}","time":"Temps : {s} s","pts":"Score : {s}","answer":"Votre réponse","submit":"Valider",
    "hint":"Indice","next":"Question suivante","finish":"Voir les résultats",
    "ok":"Correct ! +{p} points","bad":"Pas tout à fait. La réponse était {a}.","timeout":"Temps écoulé. La réponse était {a}.","invalid":"Entrez un nombre entier, par exemple 12 ou -3.",
    "res.h":"Résultats","res.score":"{s} points","res.correct":"{c} sur {t} correctes","res.best":"Nouveau meilleur score !","res.streak":"Série de jours : {n}",
    "res.again":"Rejouer","res.menu":"Retour au menu","res.dailyNote":"Défi du jour enregistré. De nouvelles énigmes demain.",
    "hint.diff":"Regardez l’écart entre les nombres voisins.","hint.mul":"Essayez de diviser chaque nombre par le précédent.",
    "hint.pow":"Comparez avec les carrés (1, 4, 9, 16) ou les cubes (1, 8, 27).","hint.fib":"Essayez d’additionner deux nombres voisins.",
    "hint.inter":"Regardez un nombre sur deux séparément.","hint.lin":"Chaque étape peut multiplier, puis ajouter ou retirer un nombre fixe.",
    "exp.arith":"Règle : on ajoute {s} à chaque fois.","exp.sub":"Règle : on retire {s} à chaque fois.","exp.mul":"Règle : on multiplie par {r} à chaque fois.",
    "exp.addInc":"Règle : les écarts augmentent de {k} à chaque étape (+{d}, +{e}, +{f}…).","exp.squares":"Règle : n² + {c}, en partant de n = {o}.",
    "exp.cubes":"Règle : n³ + {c}, en partant de n = {o}.","exp.fib":"Règle : chaque nombre est la somme des deux précédents.",
    "exp.alt":"Règle : les pas alternent entre +{a} et +{b}.","exp.inter":"Règle : deux motifs alternent. L’un ajoute {a}, l’autre double.",
    "exp.linP":"Règle : on multiplie par {p}, puis on ajoute {q}.","exp.linM":"Règle : on multiplie par {p}, puis on retire {q}.",
    "gi.h":"Comment jouer","gi.1":"Chaque énigme montre une suite de nombres dont un est manquant, marqué d’un point d’interrogation.","gi.2":"Trouvez la règle qui relie les nombres, puis saisissez le nombre manquant.",
    "gi.3":"Exemple : 2, 4, 6, ?, 10 ajoute 2 à chaque fois, donc la réponse est 8.","gi.4":"Les réponses rapides rapportent plus de points. Chaque niveau a une limite de temps par question.",
    "gi.5":"Le défi du jour compte cinq énigmes, les mêmes pour tout le monde à une date donnée. Le mode entraînement propose dix nouvelles énigmes aléatoires.",
    "gi.save":"Les scores, séries et réglages sont enregistrés uniquement dans ce navigateur. Effacer ses données ou changer d’appareil les remet à zéro.",
    "err.storage":"Votre navigateur a bloqué l’enregistrement : la progression ne sera pas conservée après la fermeture de la page."
  }};
  var lang = B.store.get("lang", null);
  if (lang !== "en" && lang !== "fr") lang = (navigator.language || "en").slice(0, 2) === "fr" ? "fr" : "en";
  var subs = [];
  B.lang = function () { return lang; };
  B.t = function (k, v) {
    var s = (D[lang] && D[lang][k]) || D.en[k] || k;
    if (v) for (var n in v) s = s.split("{" + n + "}").join(String(v[n]));
    return s;
  };
  B.onLang = function (fn) { subs.push(fn); };
  B.apply = function () {
    document.documentElement.lang = lang; document.documentElement.setAttribute("data-lang", lang);
    [].forEach.call(document.querySelectorAll("[data-i18n]"), function (e) { e.textContent = B.t(e.getAttribute("data-i18n")); });
    [].forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (e) { e.setAttribute("aria-label", B.t(e.getAttribute("data-i18n-aria"))); });
    [].forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (e) { e.setAttribute("placeholder", B.t(e.getAttribute("data-i18n-ph"))); });
    subs.forEach(function (f) { f(); });
  };
  B.setLang = function (l) { lang = l === "fr" ? "fr" : "en"; B.store.set("lang", lang); B.apply(); };
  B.D = D;
})(window);
