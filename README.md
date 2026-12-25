# Ευαγγελισμός (Buna Vestire): greaca pentru vorbitorii de română

Aplicație dedicată părintelui Daniel. Gratuită, fără cont, fără server; se instalează pe telefon și merge și fără internet.

**Adresa:** https://tomitaro25.github.io/Evanghelismos/

## Ce face

- **Azi:** planul zilei (ce e de repetat, câte cuvinte noi), greșelile, seria de zile și 10 antrenori: citirea literelor și a majusculelor, ο/η/το cu regula după terminație, accentul, pluralul, verbele (prezent, trecut, viitor), numere/prețuri/ore, ascultare, antonime și sinonime, cuvinte care înșală, tu sau dumneavoastră.
- **Cuvinte:** 2025 de cuvinte: A1 (755), A2 (608), B1 (600), Biserică și sărbători (62). Căutare fără accente și diacritice, scrisă sau cu vocea; cuvinte proprii; liste din CSV sau Excel.
- **Vorbește:** 100 de expresii pentru 10 situații, de spus și de auzit; traducerea cu Claude (cheia ta, cu plată), păstrată din versiunile vechi.
- **Progres:** săptămâna, nivelurile, exercițiile, backup.

## Istoric versiuni

- **v14** — **Ghid nou**, pe întrebări („Cum încep?”, „Ce fac când greșesc?”, „De ce nu se aude nimic?”, „Cum mut progresul pe alt telefon?”), deschis din butonul „?” de pe ecranul principal sau din Setări; butoanele din răspunsuri duc direct la locul potrivit. Înlocuiește vechiul „Ajutor”. La prima deschidere a fiecărui exercițiu apare un rând care îl explică, o singură dată. **Neverificat:** numele meniurilor de instalare și de voce pot diferi de la un telefon la altul.
- **v13** — Aplicația a fost refăcută după modelul celor de germană și franceză. **Nou:** patru file în loc de o singură pagină; planul zilei cu repetiție spațiată FSRS-6; cei 10 antrenori și expresiile de mai sus; nivelul „Biserică și sărbători”; 105 cuvinte de bază care lipseau din A1; peisaje și fapte „Știai că…” care se schimbă zilnic; temă întunecată; text până la 170%; butonul Înapoi al telefonului închide panouri, nu aplicația; iconițe noi. **Corectat:** circa 60 de cuvinte (articole greșite, ca η καρέκλα și η πετσέτα, cuvinte numai la plural, traduceri neclare); aplicația ștergea fișierele offline ale celorlalte aplicații de pe același domeniu; seria creștea la simpla deschidere și se socotea după ora UTC; importul unui backup înlocuia progresul, acum îl unește; lista încărcată din fișier se pierdea la închidere; fonturile și cititorul Excel veneau de pe internet, acum sunt în aplicație. **Neschimbat:** cheile `evanghelismos_*`, ID-urile cuvintelor, progresul și backupurile vechi (de la v8 încoace). Istoricul antonimelor a trecut la antrenorul lor. **Scos:** modul „complet aleator” și etichetele nivelurilor goale B2 și Suplimentar. **Neverificat:** cuvintele noi, corecturile și expresiile nu au fost citite de un vorbitor nativ; vocea, microfonul și instalarea nu au fost încercate pe un telefon real; traducerea a fost testată numai cu răspunsuri simulate.
- **v12** — Corectată gramatical eticheta implicită de pe carduri (modul obișnuit de traducere): „Traduce" nu era o formă corectă de instrucțiune izolată; verificat tonul folosit consecvent în restul aplicației (informal, „tu" — „poți", „alegi", „apeși"), corectat la imperativul informal singular corect: „Tradu". Etichetele proprii ale modulului Antonime & Sinonime nu erau afectate.
- **v11** — Corectată o gaură de siguranță la restaurarea backup-ului: după introducerea prefixelor (v8), un backup vechi (dinainte de v8, cu chei neprefixate) trecea validarea `_app` dar nu restaura de fapt nimic — utilizatorul primea mesajul de succes fără să știe că progresul n-a fost de fapt recuperat. Acum aplicația verifică explicit dacă backup-ul conține măcar o cheie prefixată validă înainte de a cere confirmarea; dacă nu găsește niciuna, oprește procesul cu un mesaj clar („backup dintr-o versiune veche, incompatibil, nu s-a restaurat nimic") în loc de o restaurare falsă. Testat logic pentru 4 scenarii (backup valid, backup vechi neprefixat, aplicație greșită, backup mixt) — toate corecte.
- **v10** — Adăugat modulul **„Antonime & Sinonime"** (nou, construit de la zero pentru greacă — nu exista înainte în această versiune): 59 perechi de antonime + 20 perechi de sinonime (158 de intrări generate, ambele sensuri), exclusiv în greacă, cu distractori din același pool. Testat programatic (simulare completă de rundă mixtă cu alte niveluri) — zero erori. 17 cuvinte esențiale noi adăugate în vocabularul principal ca suport (,,slab", ,,lent", ,,gol", ,,curat" etc.), B1 ajungând la 600 cuvinte rotund. Total vocabular acum: 1858 cuvinte.
- **v9** — Vocabular B1 complet (583 cuvinte), aliniat cu aplicația germană (~591). Total acum: 1841 cuvinte (A1: 650, A2: 608, B1: 583), procesate din rangurile de frecvență ~5000–9000. Chip-ul de nivel B1 din interfață era deja pregătit în UI, doar nepopulat — funcționează acum din prima. Rămâne B2 pentru o fază viitoare.
- **v8** — **Corectare importantă:** toate cele 10 chei de `localStorage` (statistici, „Cuvintele mele", preferințe, streak, istoric AI, cheie API etc.) erau salvate sub nume generice (`wordStats`, `prefs`, `myWords`...), identice cu cele din aplicația germană (Karteikarten). Cum `localStorage` e izolat per **domeniu**, nu per aplicație/pagină, cele două aplicații găzduite pe același domeniu GitHub Pages își amestecau datele — inclusiv istoricul de traduceri AI. Acum toate cheile au prefixul `evanghelismos_`, complet separate. **Notă:** progresul salvat anterior (înainte de v8) rămâne sub cheile vechi, neprefixate, și nu va mai fi citit — practic pornești curat de la această versiune. Aceeași corecție (cu alt prefix, ex. `karteikarten_`) trebuie aplicată și în aplicația germană, ca separarea să fie completă în ambele direcții.
- **v7** — Corectat bara de sus: fix-ul din v4 ascundea complet controalele de zoom pe ecrane înguste (prea agresiv); acum A−/A+ rămân mereu vizibile pe pagina principală, doar procentul și butonul de resetare (mai puțin esențiale) se ascund sub 420px lățime, ca să nu mai împingă Setările pe rândul următor. Butoanele de zoom din Setări au fost verificate programatic (simulare de click real) și funcționează corect din punct de vedere logic — dacă tot par nefuncționale la testare, cel mai probabil cache-ul service worker-ului servește o versiune veche; e nevoie de reinstalare completă (dezinstalare + instalare din nou) sau golire cache browser, nu doar reîncărcare simplă a paginii.
- **v6** — Corectat ștampila de răspuns: varianta pentru răspuns greșit era în română (,,GREȘIT"), inconsecventă cu cea corectă (,,ΣΩΣΤΟ!", în greacă). Acum ambele sunt în greacă: `ΣΩΣΤΟ!` / `ΛΑΘΟΣ!`.
- **v5** — Vocabular A1 și A2 complete (1258 cuvinte total: 650 A1 + 608 A2), aliniat ca volum cu aplicația germană (669 A1 / 591 A2). Procesate rangurile de frecvență ~2500–5000 pentru finalizarea A2. Datele pentru B1 sunt deja extrase, pregătite pentru lotul următor.
- **v4** — Corectat layout-ul barei de sus pe telefoane Android: numele lung al aplicației (Ευαγγελισμός) împingea butonul de Setări (⚙) pe un rând nou, micșorând spațiul aplicației. Numele se trunchiază acum cu „..." dacă nu încape, iar pe ecrane înguste (sub 420px) controalele de zoom din bara de sus se ascund (rămân identic disponibile în Setări) — mic/AI/setări rămân mereu pe același rând.
- **v3** — Vocabular extins: de la 178 la 794 de cuvinte (650 A1 + 144 început de A2), lematizate și traduse manual din rangurile de frecvență 400–2500. Adăugată funcția de detectare a vocii grecești lipsă din sistem, cu ghidare specifică per platformă (Windows/Android — deschidere directă a ecranului de setări; iOS/macOS — instrucțiuni text, din limitări de browser).
- **v2** — Redenumire completă: Ευαγγελισμός (Buna Vestire), dedicată părintelui Daniel. Corectate bug-uri de portare rămase (clasele CSS de gen nu se mapau corect la ο/η/το, referințe reziduale „DE"/„7000 de cuvinte" moștenite din aplicația germană, în secțiunea de Ajutor).
- **v1** — Prima versiune funcțională, portată din arhitectura Karteikarten (germană): motor de flashcards, căutare/adăugare cuvinte, backup, modul AI (Claude) adaptat pentru RO↔EL, iconițe cu steag elen. Vocabular de test: 178 cuvinte A1, lematizate și traduse manual.

## Fișiere

- `index.html`, `style.css`: pagina; `app.js`: exercițiile și ecranele; `commun.js`: stocare, plan, backup, voce, temă (partea comună cu aplicațiile-surori); `ai.js`: traducerea cu Claude
- `vocab-data.js`: cuvintele; `greek-data.js`: plurale, verbe, litere, expresii, fapte
- `sw.js`, `manifest.json`: funcționarea offline și instalarea; `fonts/`, `lib/`: fonturile și cititorul Excel, cu licențele lor
- `teste/`: testele automate; se rulează cu `teste/ruleaza.sh` și la fiecare push (GitHub Actions)

La fiecare versiune publicată se schimbă **în ambele locuri** `APP_VERSION` din `app.js` și `CACHE_NAME` din `sw.js`; altfel telefoanele rămân pe versiunea veche.

## Reguli pentru date

- ID-urile existente (`A1-0001`, `ANTSYN-1`…) și cheile `evanghelismos_*` nu se schimbă și nu se refolosesc: progresul stă în ele. Cuvintele noi primesc numere noi.
- Verbele stau la persoana I singular prezent: greaca de azi nu are infinitiv.
- `οι` și `τα` la articol înseamnă cuvinte folosite numai la plural.

## Ce lipsește

Nivelul B2, declinarea completă (genitiv, acuzativ), verbele dincolo de cele 26 cu trei timpuri și funcțiile AI mai noi din celelalte două aplicații (intenționat).

## Instalare pe telefon

Deschide adresa în Chrome (Android) sau Safari (iPhone), apoi „Instalează aplicația” sau „Adaugă pe ecranul principal”. Pentru sunet e nevoie de o voce grecească instalată în telefon; pașii sunt în Setări, la Voce.

## Surse și licențe

- Selecția inițială a cuvintelor: rangul de frecvență din [hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords) (`el_50k.txt`, din OpenSubtitles), licența MIT. Lematizarea, genurile și traducerile sunt făcute separat. Cuvintele adăugate în v13, expresiile, regulile și desenele sunt originale.
- Faptele „Știai că…” au sursa afișată sub fiecare.
- Fonturi: Alegreya și Commissioner, licența SIL OFL 1.1 (`fonts/LICENSES.txt`). Cititor Excel: SheetJS CE 0.20.3, Apache 2.0 (`lib/LICENSE-xlsx.txt`).
- Planul de repetiție folosește formulele FSRS-6 din [open-spaced-repetition](https://github.com/open-spaced-repetition).
- Proiect personal, fără legătură cu instituțiile sau firmele menționate. Codul poate fi refolosit liber. Textele pot conține greșeli; compară cu [Glosbe](https://ro.glosbe.com/el/ro) când nu ești sigur.

## Confidențialitate

Progresul rămâne în browserul tău; aplicația nu are server și nu urmărește nimic. Ies date numai când folosești: căutarea cu vocea și dictarea (serviciul browserului, Google sau Apple), unele voci marcate „rețea”, linkurile Glosbe și traducerea cu Claude (textul sau poza ajung la Anthropic, cu cheia ta). Cheia stă necriptată în browser și nu intră în backup.
