/* Continutul de limba greaca, in afara de vocabular (vocab-data.js): plurale, verbe, citire, expresii, fapte.
   ID-urile (EX-..., FAL-..., cheile verbelor) nu se schimba niciodata: progresul se leaga de ele. */

/* pluralul: „articol singular|plural”; cuvintele sunt din vocabular */
const PLURALS = {
  'ο': 'φίλος φίλοι, δρόμος δρόμοι, άνθρωπος άνθρωποι, γιατρός γιατροί, δάσκαλος δάσκαλοι, αριθμός αριθμοί, σταθμός σταθμοί, λογαριασμός λογαριασμοί, κήπος κήποι, πόνος πόνοι, χορός χοροί, τοίχος τοίχοι, νόμος νόμοι, γιος γιοι, θείος θείοι, όροφος όροφοι, αστυνομικός αστυνομικοί, άντρας άντρες, πατέρας πατέρες, μήνας μήνες, χειμώνας χειμώνες, αγώνας αγώνες, κανόνας κανόνες, γείτονας γείτονες, πίνακας πίνακες, αιώνας αιώνες, χάρτης χάρτες, πελάτης πελάτες, επισκέπτης επισκέπτες, στρατιώτης στρατιώτες, νικητής νικητές, καθηγητής καθηγητές, γονέας γονείς, ιερέας ιερείς, συγγραφέας συγγραφείς, καφές καφέδες, παππούς παππούδες, μπαμπάς μπαμπάδες, καναπές καναπέδες, βασιλιάς βασιλιάδες',
  'η': 'γυναίκα γυναίκες, μητέρα μητέρες, μέρα μέρες, ώρα ώρες, πόρτα πόρτες, χώρα χώρες, θάλασσα θάλασσες, εικόνα εικόνες, εκκλησία εκκλησίες, ιδέα ιδέες, εβδομάδα εβδομάδες, φωτογραφία φωτογραφίες, αδερφή αδερφές, ζωή ζωές, ψυχή ψυχές, γιορτή γιορτές, νύχτα νύχτες, γλώσσα γλώσσες, αίθουσα αίθουσες, καρέκλα καρέκλες, τσάντα τσάντες, γάτα γάτες, κόρη κόρες, πόλη πόλεις, λέξη λέξεις, τάξη τάξεις, λύση λύσεις, θέση θέσεις, απάντηση απαντήσεις, απόφαση αποφάσεις, κυβέρνηση κυβερνήσεις, πτήση πτήσεις, σκέψη σκέψεις, δύναμη δυνάμεις, γιαγιά γιαγιάδες, αλεπού αλεπούδες, οδός οδοί, είσοδος είσοδοι',
  'το': 'βιβλίο βιβλία, νερό νερά, σχολείο σχολεία, αυτοκίνητο αυτοκίνητα, πρόσωπο πρόσωπα, δωμάτιο δωμάτια, εισιτήριο εισιτήρια, χωριό χωριά, μπάνιο μπάνια, νησί νησιά, παιδί παιδιά, κλειδί κλειδιά, σπίτι σπίτια, χέρι χέρια, πόδι πόδια, μάτι μάτια, ψάρι ψάρια, τραγούδι τραγούδια, λουλούδι λουλούδια, πρόβλημα προβλήματα, όνομα ονόματα, γράμμα γράμματα, μάθημα μαθήματα, σώμα σώματα, χρώμα χρώματα, μήνυμα μηνύματα, δάσος δάση, μέρος μέρη, μέλος μέλη, έτος έτη, κράτος κράτη, γεγονός γεγονότα, φως φώτα, κρέας κρέατα, ταξί ταξί'
};

/* verbele: prezent | trecut | dupa „θα” si „να” (gol = la fel ca prezentul; „-” = nu se intreaba) */
const VERBS = [
  ['eimai','a fi','είμαι είσαι είναι είμαστε είστε είναι','ήμουν ήσουν ήταν ήμασταν ήσασταν ήταν','','Are un singur trecut, de durată.'],
  ['exo','a avea','έχω έχεις έχει έχουμε έχετε έχουν','είχα είχες είχε είχαμε είχατε είχαν','','Are un singur trecut, de durată.'],
  ['kano','a face','κάνω κάνεις κάνει κάνουμε κάνετε κάνουν','έκανα έκανες έκανε κάναμε κάνατε έκαναν','',''],
  ['thelo','a vrea','θέλω θέλεις θέλει θέλουμε θέλετε θέλουν','ήθελα ήθελες ήθελε θέλαμε θέλατε ήθελαν','-','„θα ήθελα” înseamnă „aș vrea”: forma politicoasă.'],
  ['mporo','a putea','μπορώ μπορείς μπορεί μπορούμε μπορείτε μπορούν','μπόρεσα μπόρεσες μπόρεσε μπορέσαμε μπορέσατε μπόρεσαν','μπορέσω μπορέσεις μπορέσει μπορέσουμε μπορέσετε μπορέσουν',''],
  ['xero','a ști','ξέρω ξέρεις ξέρει ξέρουμε ξέρετε ξέρουν','ήξερα ήξερες ήξερε ξέραμε ξέρατε ήξεραν','','Are un singur trecut, de durată.'],
  ['pigaino','a merge','πηγαίνω πηγαίνεις πηγαίνει πηγαίνουμε πηγαίνετε πηγαίνουν','πήγα πήγες πήγε πήγαμε πήγατε πήγαν','πάω πας πάει πάμε πάτε πάνε','„πάω” se folosește des și la prezent.'],
  ['erxomai','a veni','έρχομαι έρχεσαι έρχεται ερχόμαστε έρχεστε έρχονται','ήρθα ήρθες ήρθε ήρθαμε ήρθατε ήρθαν','έρθω έρθεις έρθει έρθουμε έρθετε έρθουν',''],
  ['leo','a spune','λέω λες λέει λέμε λέτε λένε','είπα είπες είπε είπαμε είπατε είπαν','πω πεις πει πούμε πείτε πουν',''],
  ['vlepo','a vedea','βλέπω βλέπεις βλέπει βλέπουμε βλέπετε βλέπουν','είδα είδες είδε είδαμε είδατε είδαν','δω δεις δει δούμε δείτε δουν',''],
  ['troo','a mânca','τρώω τρως τρώει τρώμε τρώτε τρώνε','έφαγα έφαγες έφαγε φάγαμε φάγατε έφαγαν','φάω φας φάει φάμε φάτε φάνε',''],
  ['pino','a bea','πίνω πίνεις πίνει πίνουμε πίνετε πίνουν','ήπια ήπιες ήπιε ήπιαμε ήπιατε ήπιαν','πιω πιεις πιει πιούμε πιείτε πιουν',''],
  ['pairno','a lua','παίρνω παίρνεις παίρνει παίρνουμε παίρνετε παίρνουν','πήρα πήρες πήρε πήραμε πήρατε πήραν','πάρω πάρεις πάρει πάρουμε πάρετε πάρουν',''],
  ['dino','a da','δίνω δίνεις δίνει δίνουμε δίνετε δίνουν','έδωσα έδωσες έδωσε δώσαμε δώσατε έδωσαν','δώσω δώσεις δώσει δώσουμε δώσετε δώσουν',''],
  ['milao','a vorbi','μιλάω μιλάς μιλάει μιλάμε μιλάτε μιλάνε','μίλησα μίλησες μίλησε μιλήσαμε μιλήσατε μίλησαν','μιλήσω μιλήσεις μιλήσει μιλήσουμε μιλήσετε μιλήσουν','Se spune și „μιλώ”, „μιλούν”.'],
  ['agapo','a iubi','αγαπώ αγαπάς αγαπά αγαπάμε αγαπάτε αγαπούν','αγάπησα αγάπησες αγάπησε αγαπήσαμε αγαπήσατε αγάπησαν','αγαπήσω αγαπήσεις αγαπήσει αγαπήσουμε αγαπήσετε αγαπήσουν','Se spune și „αγαπάω”, „αγαπάει”, „αγαπάνε”.'],
  ['diavazo','a citi','διαβάζω διαβάζεις διαβάζει διαβάζουμε διαβάζετε διαβάζουν','διάβασα διάβασες διάβασε διαβάσαμε διαβάσατε διάβασαν','διαβάσω διαβάσεις διαβάσει διαβάσουμε διαβάσετε διαβάσουν',''],
  ['grafo','a scrie','γράφω γράφεις γράφει γράφουμε γράφετε γράφουν','έγραψα έγραψες έγραψε γράψαμε γράψατε έγραψαν','γράψω γράψεις γράψει γράψουμε γράψετε γράψουν',''],
  ['agorazo','a cumpăra','αγοράζω αγοράζεις αγοράζει αγοράζουμε αγοράζετε αγοράζουν','αγόρασα αγόρασες αγόρασε αγοράσαμε αγοράσατε αγόρασαν','αγοράσω αγοράσεις αγοράσει αγοράσουμε αγοράσετε αγοράσουν',''],
  ['meno','a locui, a rămâne','μένω μένεις μένει μένουμε μένετε μένουν','έμεινα έμεινες έμεινε μείναμε μείνατε έμειναν','μείνω μείνεις μείνει μείνουμε μείνετε μείνουν',''],
  ['anoigo','a deschide','ανοίγω ανοίγεις ανοίγει ανοίγουμε ανοίγετε ανοίγουν','άνοιξα άνοιξες άνοιξε ανοίξαμε ανοίξατε άνοιξαν','ανοίξω ανοίξεις ανοίξει ανοίξουμε ανοίξετε ανοίξουν',''],
  ['fevgo','a pleca','φεύγω φεύγεις φεύγει φεύγουμε φεύγετε φεύγουν','έφυγα έφυγες έφυγε φύγαμε φύγατε έφυγαν','φύγω φύγεις φύγει φύγουμε φύγετε φύγουν',''],
  ['vrisko','a găsi','βρίσκω βρίσκεις βρίσκει βρίσκουμε βρίσκετε βρίσκουν','βρήκα βρήκες βρήκε βρήκαμε βρήκατε βρήκαν','βρω βρεις βρει βρούμε βρείτε βρουν',''],
  ['koimamai','a dormi','κοιμάμαι κοιμάσαι κοιμάται κοιμόμαστε κοιμάστε κοιμούνται','κοιμήθηκα κοιμήθηκες κοιμήθηκε κοιμηθήκαμε κοιμηθήκατε κοιμήθηκαν','κοιμηθώ κοιμηθείς κοιμηθεί κοιμηθούμε κοιμηθείτε κοιμηθούν',''],
  ['doulevo','a munci','δουλεύω δουλεύεις δουλεύει δουλεύουμε δουλεύετε δουλεύουν','δούλεψα δούλεψες δούλεψε δουλέψαμε δουλέψατε δούλεψαν','δουλέψω δουλέψεις δουλέψει δουλέψουμε δουλέψετε δουλέψουν',''],
  ['perimeno','a aștepta','περιμένω περιμένεις περιμένει περιμένουμε περιμένετε περιμένουν','περίμενα περίμενες περίμενε περιμέναμε περιμένατε περίμεναν','','Are un singur trecut, de durată.']
].map(([key, ro, pres, past, fut, note]) => ({ key, ro, note, pres: pres.split(' '), past: past.split(' '), fut: fut === '-' ? null : (fut || pres).split(' ') }));

/* citirea: [cheie, partea colorata, cuvant, cum se citeste, variante gresite, explicatie] */
const SOUNDS = [
  ['v','β','βράδυ','„v” din „vară”',['„b” din „bun”','„f” din „floare”'],'Seamănă cu b, dar se citește mereu v. Pentru sunetul b, greaca scrie μπ.'],
  ['g','γ','γάλα','un „g” moale, suflat, aproape de „h”',['„g” tare din „gară”','„i” din „iarnă”'],'Înainte de α, ο, ω, ου sau de o consoană, limba nu atinge cerul gurii.'],
  ['j','γ','γέρος','„i” scurt din „iepure”',['„g” din „ger”','„j” din „jar”'],'Înainte de sunetele e și i, γ se citește ca i din „iepure”.'],
  ['d','δ','δρόμος','„th” din engleză, „this”',['„d” din „drum”','„z” din „zare”'],'Pune vârful limbii între dinți. Pentru sunetul d, greaca scrie ντ.'],
  ['th','θ','θάλασσα','„th” din engleză, „think”',['„t” din „tare”','„f” din „fată”'],'La fel ca δ, dar fără voce.'],
  ['i','η','μητέρα','„i” din „mire”',['„e” din „mere”','„n” din „nor”'],'Seamănă cu n, dar e o vocală: mereu i.'],
  ['x','χ','χώρα','„h” din „horă”',['„x” din „xilofon”','„c” din „casă”'],'Seamănă cu x, dar se citește h.'],
  ['ks','ξ','ξέρω','„cs” din „fix”',['„z” din „zero”','„s” din „ser”'],'O singură literă pentru două sunete: c și s.'],
  ['ps','ψ','ψωμί','„ps” din „psalm”',['„f” din „far”','„t” din „tare”'],'O singură literă pentru două sunete: p și s.'],
  ['r','ρ','ρολόι','„r” din „rar”',['„p” din „par”','„l” din „lac”'],'Seamănă cu p latin, dar este r.'],
  ['y','ύ','κύριος','„i” din „cireș”',['„u” din „curte”','„iu” din „iute”'],'υ singur se citește i, la fel ca ι, η, ει, οι.'],
  ['o','ώ','ώρα','„o” din „oră”',['„u” din „ură”','„v” din „vara”'],'ω și ο se citesc la fel.'],
  ['ou','ου','ουρανός','„u” din „urs”',['„ou” din „ou”','„o” din „om”'],'Două litere, un singur sunet.'],
  ['ei','εί','είμαι','„i” din „inimă”',['„ei” din „lei”','„e” din „elev”'],'ει se citește mereu i.'],
  ['oi','οι','οικογένεια','„i” din „inimă”',['„oi” din „oi”','„o” din „om”'],'οι se citește mereu i. Articolul οι se citește i.'],
  ['ai','αι','και','„e” din „chem”',['„ai” din „cai”','„a” din „cald”'],'αι se citește mereu e. Dacă vezi άι, ca în τσάι, literele se citesc separat.'],
  ['af','αυ','αυτός','„af” din „afară”',['„au” din „aur”','„av” din „avion”'],'Înainte de o consoană surdă (τ, κ, χ, σ…), αυ se citește af.'],
  ['av','αύ','αύριο','„av” din „avion”',['„au” din „aur”','„af” din „afară”'],'Înainte de o vocală sau de o consoană sonoră (ρ, γ, δ, λ…), αυ se citește av.'],
  ['ef','ευ','ευχαριστώ','„ef” din „efect”',['„eu” din „leu”','„ev” din „eveniment”'],'La fel ca αυ: ef înainte de consoane surde, ev în rest.'],
  ['b','μπ','μπάλα','„b” din „bal”',['„mp” din „timp”','„p” din „pală”'],'La început de cuvânt, μπ este sunetul b.'],
  ['nt','ντ','ντομάτα','„d” din „dor”',['„nt” din „munte”','„t” din „tomată”'],'La început de cuvânt, ντ este sunetul d.'],
  ['gk','γκ','γκαράζ','„g” din „garaj”',['„c” din „casă”','„h” din „har”'],'La început de cuvânt, γκ este g tare.'],
  ['gg','γγ','άγγελος','„ng” din „înger”, cu g tare',['doi „g” moi, suflați','„n” din „nor”'],'γγ în mijlocul cuvântului se citește ng, uneori doar g.'],
  ['tz','τζ','τζαζ','„dz”, spus dintr-odată',['„tz” cu „t” și „z” separate','„j” din „jar”'],'τζ este perechea sonoră a lui τσ.'],
  ['ts','τσ','τσάντα','„ț” din „țară”',['„ci” din „cină”','„ș” din „șase”'],'τσ se citește ca ț românesc.'],
  ['zm','σ','κόσμος','„z” din „zmeu”',['„s” din „sare”','„ș” din „șarpe”'],'Înainte de μ, β, γ, δ, litera σ se citește z.'],
  ['sf','ς','φίλος','„s” din „sare”',['„ț” din „țară”','„z” din „zare”'],'ς este același σ, scris așa numai la sfârșitul cuvântului.'],
  ['ll','λλ','άλλο','un singur „l”',['doi „l”, spuși separat','„i” din „iarnă”'],'Consoanele duble se citesc de obicei ca una singură.']
];
/* litere mari, cum apar pe firme si indicatoare: [cheie, text, citire, gresite, traducere] */
const SIGNS = [
  ['taverna','ΤΑΒΕΡΝΑ','taverna',['taberna','tabepna'],'tavernă'],
  ['exodos','ΕΞΟΔΟΣ','ecsodos',['ezodos','eșodos'],'ieșire'],
  ['farmakeio','ΦΑΡΜΑΚΕΙΟ','farmachio',['farmakeio','parmakio'],'farmacie'],
  ['nero','ΝΕΡΟ','nero',['nepo','vero'],'apă'],
  ['psomi','ΨΩΜΙ','psomi',['fomi','psumi'],'pâine'],
  ['athina','ΑΘΗΝΑ','athina',['ahena','aohna'],'Atena'],
  ['xristos','ΧΡΙΣΤΟΣ','hristos',['xpistos','cristos'],'Hristos'],
  ['evang','ΕΥΑΓΓΕΛΙΣΜΟΣ','evanghelismos',['euaggelismos','eiagelismos'],'Buna Vestire'],
  ['trapeza','ΤΡΑΠΕΖΑ','trapeza',['tpapeza','trapesa'],'bancă'],
  ['iatros','ΙΑΤΡΟΣ','iatros',['iatpos','latros'],'medic'],
  ['stasi','ΣΤΑΣΗ','stasi',['stase','otaoh'],'stație, oprire'],
  ['limani','ΛΙΜΑΝΙ','limani',['aimani','limavi'],'port']
];

/* cuvinte care insala: [id, greaca, sens, sensul inselator, cum se spune acela, explicatie] */
const FALSE_FRIENDS = [
  ['FAL-01','ναι','da','nu','όχι','Sună ca un „nu”, dar înseamnă exact invers.'],
  ['FAL-02','όχι','nu','ochi','το μάτι','Se citește „ohi”. Pe 28 octombrie, grecii au chiar „Ziua lui Nu”.'],
  ['FAL-03','η πόρτα','ușă','poartă','η πύλη','Orice ușă, și cea de la cameră.'],
  ['FAL-04','το τραπέζι','masă (mobilă)','trapez','το τραπέζιο','„Στρώνω το τραπέζι” înseamnă „pun masa”.'],
  ['FAL-05','η τράπεζα','bancă (de bani)','trapeză','η τραπεζαρία','La mănăstire, și sala de mese se numește „τράπεζα”; pe stradă înseamnă bancă.'],
  ['FAL-06','η κάρτα','card, carte poștală','carte (de citit)','το βιβλίο','„Με κάρτα” la casă înseamnă „cu cardul”.'],
  ['FAL-07','ο πόνος','durere','ponos','η ευθύνη','Orice durere, și cea de cap: ο πονοκέφαλος.'],
  ['FAL-08','ο κόσμος','lume, oameni','cosmos','το διάστημα','„Έχει κόσμο” înseamnă „e lume multă”.'],
  ['FAL-09','το περιοδικό','revistă','periodic (adjectiv)','περιοδικός','Se cumpără de la chioșc.'],
  ['FAL-10','η πλάκα','glumă, distracție','plăcere','η χαρά','Înseamnă și „placă”, dar cel mai des auzi „κάνω πλάκα”, glumesc.'],
  ['FAL-11','η φασαρία','gălăgie','fasole','τα φασόλια','„Μην κάνεις φασαρία!”: nu face gălăgie!'],
  ['FAL-12','η πλατεία','piață (loc în oraș)','plată','η πληρωμή','Piața de legume e „η λαϊκή”.'],
  ['FAL-13','το στόμα','gură','stomac','το στομάχι','La doctor, diferența contează.'],
  ['FAL-14','το γάλα','lapte','gală','το γκαλά','Accentul e pe primul α.'],
  ['FAL-15','η μάνα','mamă','mână','το χέρι','Formă familiară pentru „η μητέρα”.'],
  ['FAL-16','σιγά','încet','sigur','σίγουρα','„Σιγά σιγά” înseamnă „ușor, pe îndelete”.'],
  ['FAL-17','ο δάσκαλος','învățător','dascăl (la biserică)','ο ψάλτης','Românescul „dascăl” vine de aici.'],
  ['FAL-18','η σκάλα','scară','scală, gamă','η κλίμακα','Scara blocului sau scara de lemn.']
];

/* tu sau dumneavoastra */
const POLITE = [
  ['Intri într-un magazin și întrebi ceva.','Μπορείτε να με βοηθήσετε;','Μπορείς να με βοηθήσεις;','Cu necunoscuții folosești persoana a doua plural, ca „dumneavoastră”.'],
  ['Îl întrebi pe un copil cum îl cheamă.','Πώς σε λένε;','Πώς σας λένε;','Copiilor le spui „tu”.'],
  ['Îl saluți pe preot.','Πώς είστε, πάτερ;','Πώς είσαι, πάτερ;','Unui preot i te adresezi cu „πάτερ” și cu pluralul de politețe.'],
  ['Îl întrebi pe un prieten ce face.','Τι κάνεις;','Τι κάνετε;','Între prieteni, singularul.'],
  ['Te desparți de doamna de la recepție.','Γεια σας!','Γεια σου!','„Γεια σας” merge cu orice persoană căreia îi spui „dumneavoastră” și cu un grup.'],
  ['Saluți un grup de prieteni.','Γεια σας, παιδιά!','Γεια σου, παιδιά!','La mai mulți oameni folosești mereu pluralul.'],
  ['Oprești un trecător în vârstă.','Συγγνώμη, ξέρετε πού είναι ο σταθμός;','Συγγνώμη, ξέρεις πού είναι ο σταθμός;','Cu un necunoscut, pluralul de politețe.'],
  ['Îi mulțumești fratelui tău.','Σ’ ευχαριστώ!','Σας ευχαριστώ!','„Σ’ ευχαριστώ” este „σε ευχαριστώ”, pentru o persoană apropiată.'],
  ['Chelnerul îți aduce comanda.','Σας ευχαριστώ πολύ!','Σ’ ευχαριστώ, αγάπη μου!','Politicos și la locul lui.'],
  ['Îi urezi bunicii unui prieten să se facă bine.','Περαστικά σας!','Περαστικά σου!','„Περαστικά” înseamnă „însănătoșire grabnică”.']
];

/* expresii: [greaca, romana, 'spui' sau 'auzi', nota] */
const PHRASES_BY_PLACE = [
  { key:'salut', title:'Saluturi și politețe', list:[
    ['Καλημέρα! Τι κάνετε;','Bună dimineața! Ce mai faceți?','spui','„Τι κάνετε;” este politicos; unui prieten îi spui „Τι κάνεις;”.'],
    ['Καλά, ευχαριστώ. Εσείς;','Bine, mulțumesc. Dumneavoastră?','auzi',''],
    ['Με λένε Μαρία.','Mă cheamă Maria.','spui','Pui numele tău la acuzativ: „Με λένε Γιώργο”.'],
    ['Χαίρω πολύ.','Îmi pare bine de cunoștință.','spui',''],
    ['Είμαι από τη Ρουμανία.','Sunt din România.','spui',''],
    ['Συγγνώμη.','Scuzați-mă. / Îmi pare rău.','spui','Merge și când te scuzi, și când vrei să atragi atenția.'],
    ['Παρακαλώ.','Vă rog. / Cu plăcere.','auzi','Răspuns la „ευχαριστώ”, dar și „vă rog”.'],
    ['Καλό βράδυ!','O seară frumoasă!','spui','La despărțire. „Καλησπέρα” se spune la întâlnire.'],
    ['Τα λέμε αύριο.','Vorbim mâine.','auzi','Între apropiați.'],
    ['Να είστε καλά!','Să fiți sănătos!','auzi','Răspuns cald la o mulțumire.']] },
  { key:'intelegere', title:'Când nu înțelegi', list:[
    ['Δεν καταλαβαίνω.','Nu înțeleg.','spui',''],
    ['Μιλάω λίγα ελληνικά.','Vorbesc puțin greacă.','spui',''],
    ['Μιλάτε πιο αργά, σας παρακαλώ;','Vorbiți mai rar, vă rog?','spui',''],
    ['Μπορείτε να το επαναλάβετε;','Puteți repeta?','spui',''],
    ['Τι σημαίνει αυτή η λέξη;','Ce înseamnă cuvântul acesta?','spui',''],
    ['Πώς το λένε στα ελληνικά;','Cum se spune în greacă?','spui',''],
    ['Μπορείτε να μου το γράψετε;','Puteți să mi-l scrieți?','spui',''],
    ['Μιλάτε αγγλικά;','Vorbiți engleză?','spui',''],
    ['Από πού είστε;','De unde sunteți?','auzi',''],
    ['Μιλάτε πολύ καλά ελληνικά!','Vorbiți foarte bine grecește!','auzi','Poți răspunde „Μαθαίνω ακόμα”, încă învăț.']] },
  { key:'biserica', title:'La biserică și la mănăstire', list:[
    ['Την ευχή σας, πάτερ.','Binecuvântați, părinte.','spui','Salutul obișnuit către un preot; literal „binecuvântarea dumneavoastră”.'],
    ['Ο Θεός να σε ευλογεί.','Dumnezeu să te binecuvânteze.','auzi',''],
    ['Τι ώρα αρχίζει η λειτουργία;','La ce oră începe liturghia?','spui',''],
    ['Πού μπορώ να ανάψω ένα κερί;','Unde pot aprinde o lumânare?','spui',''],
    ['Είναι ανοιχτό το μοναστήρι;','Este deschisă mănăstirea?','spui',''],
    ['Μπορώ να βγάλω φωτογραφίες;','Pot face fotografii?','spui','Răspunsul este adesea nu; întreabă mereu înainte.'],
    ['Απαγορεύονται οι φωτογραφίες.','Fotografiatul este interzis.','auzi',''],
    ['Θέλω να προσκυνήσω την εικόνα.','Vreau să mă închin la icoană.','spui',''],
    ['Κύριε, ελέησον.','Doamne, miluiește.','auzi','O formulă veche, păstrată în slujbă.'],
    ['Χρόνια πολλά για τη γιορτή σας!','La mulți ani de ziua numelui!','spui','În Grecia, ziua numelui se sărbătorește mult.']] },
  { key:'sarbatori', title:'De sărbători', list:[
    ['Χρόνια πολλά!','La mulți ani!','spui','Merge la zile de naștere, zile de nume și sărbători.'],
    ['Χριστός Ανέστη!','Hristos a înviat!','auzi','Din noaptea Învierii.'],
    ['Αληθώς Ανέστη!','Adevărat a înviat!','spui','Răspunsul la „Χριστός Ανέστη!”.'],
    ['Καλό Πάσχα!','Paște fericit!','spui','Se spune înainte de Paște.'],
    ['Καλή Ανάσταση!','Înviere cu bine!','auzi','Urare din Săptămâna Mare.'],
    ['Καλά Χριστούγεννα!','Crăciun fericit!','spui',''],
    ['Καλή χρονιά!','Un an bun!','spui','De Anul Nou.'],
    ['Και του χρόνου!','Și la anul!','auzi',''],
    ['Να ζήσετε!','Casă de piatră!','spui','Urare pentru miri; literal „să trăiți”.'],
    ['Να σας ζήσει!','Să vă trăiască!','spui','Urare pentru părinții unui copil.']] },
  { key:'taverna', title:'La tavernă', list:[
    ['Ένα τραπέζι για δύο, παρακαλώ.','O masă pentru doi, vă rog.','spui',''],
    ['Μπορούμε να δούμε τον κατάλογο;','Putem vedea meniul?','spui',''],
    ['Τι θα πάρετε;','Ce doriți să comandați?','auzi','Literal „ce veți lua”.'],
    ['Θα ήθελα μια χωριάτικη σαλάτα.','Aș vrea o salată grecească.','spui','„Θα ήθελα” este forma politicoasă pentru „vreau”.'],
    ['Ένα νερό, παρακαλώ.','O apă, vă rog.','spui',''],
    ['Έχετε νηστίσιμα;','Aveți mâncare de post?','spui',''],
    ['Δεν τρώω κρέας.','Nu mănânc carne.','spui',''],
    ['Καλή όρεξη!','Poftă bună!','auzi',''],
    ['Στην υγειά μας!','Noroc!','spui','Literal „în sănătatea noastră”. Scurt: „Γεια μας!”.'],
    ['Τον λογαριασμό, παρακαλώ.','Nota, vă rog.','spui','']] },
  { key:'cumparaturi', title:'La cumpărături', list:[
    ['Πόσο κάνει;','Cât costă?','spui',''],
    ['Κάνει δέκα ευρώ.','Costă zece euro.','auzi','„Ευρώ” nu se schimbă la plural.'],
    ['Μόνο κοιτάζω, ευχαριστώ.','Doar mă uit, mulțumesc.','spui',''],
    ['Μπορώ να το δοκιμάσω;','Pot să-l probez?','spui',''],
    ['Έχετε μεγαλύτερο νούμερο;','Aveți o măsură mai mare?','spui',''],
    ['Θα το πάρω.','Îl iau.','spui',''],
    ['Μπορώ να πληρώσω με κάρτα;','Pot plăti cu cardul?','spui',''],
    ['Θέλετε σακούλα;','Doriți pungă?','auzi',''],
    ['Την απόδειξη, παρακαλώ.','Bonul, vă rog.','spui',''],
    ['Τι ώρα κλείνετε;','La ce oră închideți?','spui','']] },
  { key:'drum', title:'Pe drum', list:[
    ['Πού είναι η στάση;','Unde este stația?','spui',''],
    ['Πώς πάω στο κέντρο;','Cum ajung în centru?','spui',''],
    ['Πηγαίνετε ευθεία.','Mergeți drept înainte.','auzi',''],
    ['Στρίψτε δεξιά στη γωνία.','Faceți la dreapta la colț.','auzi',''],
    ['Είναι μακριά;','Este departe?','spui',''],
    ['Ένα εισιτήριο για Θεσσαλονίκη, παρακαλώ.','Un bilet pentru Salonic, vă rog.','spui',''],
    ['Τι ώρα φεύγει το πλοίο;','La ce oră pleacă vaporul?','spui',''],
    ['Έχει καθυστέρηση.','Are întârziere.','auzi',''],
    ['Σταματήστε εδώ, παρακαλώ.','Opriți aici, vă rog.','spui','De exemplu, în taxi.'],
    ['Έχω χαθεί.','M-am rătăcit.','spui','']] },
  { key:'cazare', title:'La cazare', list:[
    ['Έχω κάνει κράτηση.','Am o rezervare.','spui',''],
    ['Στο όνομα Ποπέσκου.','Pe numele Popescu.','spui',''],
    ['Έχετε ελεύθερο δωμάτιο;','Aveți o cameră liberă?','spui',''],
    ['Το διαβατήριό σας, παρακαλώ.','Pașaportul dumneavoastră, vă rog.','auzi','Al doilea accent apare fiindcă „σας” se lipește de cuvânt.'],
    ['Για πόσες νύχτες;','Pentru câte nopți?','auzi',''],
    ['Περιλαμβάνεται το πρωινό;','Este inclus micul dejun?','spui',''],
    ['Ποιος είναι ο κωδικός του Wi-Fi;','Care este parola de Wi-Fi?','spui',''],
    ['Δεν υπάρχει ζεστό νερό.','Nu este apă caldă.','spui',''],
    ['Το κλειδί, παρακαλώ.','Cheia, vă rog.','spui',''],
    ['Καλή διαμονή!','Ședere plăcută!','auzi','']] },
  { key:'doctor', title:'La doctor', list:[
    ['Χρειάζομαι γιατρό.','Am nevoie de un doctor.','spui',''],
    ['Πού πονάτε;','Unde vă doare?','auzi',''],
    ['Πονάει το κεφάλι μου.','Mă doare capul.','spui','Schimbi doar partea corpului: „πονάει η κοιλιά μου”.'],
    ['Έχω πυρετό.','Am febră.','spui',''],
    ['Είμαι αλλεργικός στην πενικιλίνη.','Sunt alergic la penicilină.','spui','O femeie spune „αλλεργική”.'],
    ['Από πότε;','De când?','auzi',''],
    ['Δύο φορές την ημέρα.','De două ori pe zi.','auzi',''],
    ['Πού είναι το φαρμακείο;','Unde este farmacia?','spui',''],
    ['Καλέστε ασθενοφόρο!','Chemați o ambulanță!','spui','Numărul de urgență este 112.'],
    ['Περαστικά!','Însănătoșire grabnică!','auzi','']] },
  { key:'vizita', title:'În vizită', list:[
    ['Καλώς ήρθατε!','Bine ați venit!','auzi',''],
    ['Καλώς σας βρήκαμε!','Bine v-am găsit!','spui','Răspunsul la „Καλώς ήρθατε!”.'],
    ['Περάστε, καθίστε.','Intrați, luați loc.','auzi',''],
    ['Σας έφερα κάτι μικρό.','V-am adus ceva mic.','spui',''],
    ['Θέλετε καφέ;','Doriți o cafea?','auzi',''],
    ['Ναι, ευχαρίστως.','Da, cu plăcere.','spui',''],
    ['Το φαγητό είναι πολύ νόστιμο.','Mâncarea este foarte gustoasă.','spui',''],
    ['Γεια στα χέρια σας!','Sărut mâna pentru masă!','spui','Laudă pentru cine a gătit; literal „sănătate mâinilor”.'],
    ['Χόρτασα, ευχαριστώ.','M-am săturat, mulțumesc.','spui',''],
    ['Ευχαριστούμε για τη φιλοξενία.','Vă mulțumim pentru ospitalitate.','spui','']] }
];

/* „Stiai ca…”: fiecare fapt are sursa verificata in decembrie 2026 */
const FACTS = [
  ['Buna Vestire, de două ori sărbătoare','Pe 25 martie, grecii prăznuiesc Buna Vestire, Ευαγγελισμός, și aniversează începutul Revoluției din 1821. De aici vine numele aplicației.','Greek Herald','https://greekherald.com.au/culture/march-25-double-celebration-greek-independence-day-annunciat'],
  ['Peștele de Buna Vestire','De 25 martie se mănâncă μπακαλιάρος σκορδαλιά, cod prăjit cu sos de usturoi: e una dintre cele două zile din Postul Mare cu dezlegare la pește.','Greek City Times','https://greekcitytimes.com/2022/03/24/traditional-bakaliaros-skordalia/'],
  ['Un poem devenit imn','Imnul Greciei este începutul poemului „Imnul Libertății”, scris de Dionysios Solomos în mai 1823, pe insula Zakynthos.','Președinția Republicii Elene','https://www.presidency.gr/en/presidency/the-national-anthem/'],
  ['Trandafirul are treizeci de foi','Românescul „trandafir” vine din grecescul τριαντάφυλλο: τριάντα, treizeci, și φύλλο, frunză.','Wikționar','https://en.wiktionary.org/wiki/%CF%84%CF%81%CE%B9%CE%B1%CE%BD%CF%84%CE%AC%CF%86%CF%85%CE%BB%CE%BB%CE%BF'],
  ['Un singur accent, din 1982','Până în 1982, greaca se scria oficial cu trei accente și două semne pentru „suflu”. Azi a rămas τόνος. Biserica folosește și acum scrierea veche.','Wikipedia','https://en.wikipedia.org/wiki/Greek_diacritics'],
  ['Cântarea bizantină','Din 2019, cântarea bizantină din Grecia și Cipru este în patrimoniul UNESCO. Este numai vocală: instrumentele lipsesc.','UNESCO','https://ich.unesco.org/en/RL/byzantine-chant-01508'],
  ['Rebetiko','Muzica rebetiko s-a născut printre muncitorii de la oraș, la începutul secolului XX. Este în patrimoniul UNESCO din 2017.','UNESCO','https://ich.unesco.org/en/RL/rebetiko-01291'],
  ['Masticul din Chios','Cultivarea masticului pe insula Chios este o ocupație de familie, la care participă toate vârstele. UNESCO a recunoscut-o în 2014.','UNESCO','https://ich.unesco.org/en/decisions/9.COM/10.18'],
  ['Meteora, „suspendate în aer”','Acesta este înțelesul numelui Μετέωρα. Mănăstirile de pe stânci sunt în patrimoniul mondial din 1988.','UNESCO','https://whc.unesco.org/document/216787'],
  ['Sfântul Munte','Pe Muntele Athos, Άγιον Όρος, sunt douăzeci de mănăstiri mari. Situl este în patrimoniul mondial din 1988.','UNESCO','https://whc.unesco.org/document/216785'],
  ['Ziua limbii grecești','În 2025, Consiliul executiv UNESCO a ales 9 februarie ca zi mondială a limbii grecești. Este ziua în care a murit poetul Solomos.','To Vima','https://www.tovima.com/culture/unesco-endorses-february-9-as-world-greek-language-day'],
  ['Marmura din Tinos','Meșteșugul marmurei de pe insula Tinos este în patrimoniul UNESCO din 2015.','UNESCO','https://ich.unesco.org/en/state/greece-GR']
];

/* primele cuvinte pentru un incepator: inaintea particulelor cu care incepe lista de frecventa */
const STARTER = 'γεια καλημέρα ναι όχι ευχαριστώ παρακαλώ συγγνώμη καλησπέρα καληνύχτα αντίο εγώ εσύ είμαι έχω θέλω και με δεν τι πού πώς καλός καλά νερό ψωμί καφές σπίτι φίλος μητέρα πατέρας παιδί γυναίκα άντρας άνθρωπος μέρα νύχτα σήμερα αύριο εδώ εκεί τώρα μεγάλος μικρός δύο τρεις πέντε δέκα εκκλησία δρόμος θάλασσα'.split(' ');

/* grupuri cu sens apropiat: nu apar impreuna ca variante de raspuns */
const NEAR = ['όμορφος ωραίος υπέροχος πανέμορφος','φοβερός τρομερός απαίσιος φρικτός τρομακτικός ανατριχιαστικός','μεγάλος τεράστιος μεγαλύτερος','έγκλημα φόνος δολοφονία αδίκημα','μέρος χώρος θέση κάθισμα','εταιρεία επιχείρηση','φόβος τρόμος','χαρά ευτυχία απόλαυση','χαρούμενος ευτυχισμένος','ευτυχία χαρά','δουλειά εργασία','δουλεύω εργάζομαι','αρχίζω ξεκινάω','ξέρω γνωρίζω','θέλω επιθυμώ','δρόμος οδός','πρόβλημα ζήτημα θέμα','τελειώνω ολοκληρώνω','αγαπώ λατρεύω','δίνω προσφέρω','νομίζω πιστεύω υποθέτω','ζητώ απαιτώ','σπίτι κατοικία διαμέρισμα','γρήγορος ταχύς','περίεργος παράξενος','αδύναμος λεπτός','δυνατός ισχυρός','αγώνας μάχη πόλεμος πάλη','σκάφος πλοίο βάρκα','μαγαζί κατάστημα','άντρας άνδρας σύζυγος','πατέρας μπαμπάς','μητέρα μάνα','κορίτσι κοπέλα φιλενάδα','αρχηγός αφεντικό ηγέτης','τιμωρία ποινή','μοίρα πεπρωμένο','ματιά βλέμμα','ανάσα αναπνοή','πέτρα βράχος','φρουρός φύλακας','προσδοκία αναμονή','αίσθημα συναίσθημα','λευκός άσπρος','ιερέας παπάς','οικόπεδο κτήμα','θύελλα καταιγίδα','αίτηση αίτημα','οργή θυμός','γκάζι αέριο','έτος χρόνος','αεροπλάνο αεροσκάφος','αληθινός πραγματικός','σωστός δίκαιος','ανόητος ηλίθιος','αστείο πλάκα','εκείνος αυτός','κάποιος μερικοί','κυρίως ιδιαίτερα ειδικά','μύθος θρύλος παραμύθι','κομμάτι μέρος','συζήτηση κουβέντα συνομιλία','επίθεση επιδρομή','αριθμός νούμερο','σχέδιο πλάνο','συμβουλή γνώμη','νέος καινούργιος νεαρός','εκδήλωση γεγονός','κλήση τηλεφώνημα','μίσος οργή','γενναίος δυνατός','χαλαρώνω ξεκουράζομαι','γρασίδι χόρτο','στυλ ύφος','άκρη γωνία περιθώριο','φυλακή κελί','μοναστήρι μονή'].map(g => g.split(' '));
