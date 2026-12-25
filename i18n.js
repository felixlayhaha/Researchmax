/* Together: languages (menus, buttons, screens). Order in every row: en, it, zh, es, ms, fr */
(function () {
  const CODES = ['en', 'it', 'zh', 'es', 'ms', 'fr'];
  const NAMES = { en:'English', it:'Italiano', zh:'简体中文', es:'Español', ms:'Bahasa Melayu', fr:'Français' };
  const LOCALE = { en:'en', it:'it', zh:'zh-CN', es:'es', ms:'ms', fr:'fr' };
  const GOOGLE = { it:'it', zh:'zh-CN', es:'es', ms:'ms', fr:'fr' };
  const KEY = 'together.lang';

  const S = {
    'home': ['← Home','← Home','← 首页','← Inicio','← Laman utama','← Accueil'],
    'lang.label': ['Language','Lingua','语言','Idioma','Bahasa','Langue'],
    'lang.translate': ['🌐 Translate page','🌐 Traduci pagina','🌐 翻译本页','🌐 Traducir página','🌐 Terjemah halaman','🌐 Traduire la page'],
    'loading': ['Loading…','Caricamento…','加载中…','Cargando…','Memuatkan…','Chargement…'],
    'fail': ['Could not load the content. Open this page through GitHub Pages or a local server.','Impossibile caricare i contenuti. Apri la pagina tramite GitHub Pages o un server locale.','无法加载内容。请通过 GitHub Pages 或本地服务器打开此页面。','No se pudo cargar el contenido. Abre esta página mediante GitHub Pages o un servidor local.','Tidak dapat memuatkan kandungan. Buka halaman ini melalui GitHub Pages atau pelayan setempat.','Impossible de charger le contenu. Ouvrez cette page via GitHub Pages ou un serveur local.'],
    'today': ['Today','Oggi','今天','Hoy','Hari ini','Aujourd\'hui'],

    'title.home': ['Together','Together','Together','Together','Together','Together'],
    'title.topic': ['Together – Today\'s topic','Together – L\'argomento di oggi','Together – 今日话题','Together – El tema de hoy','Together – Topik hari ini','Together – Le sujet du jour'],
    'title.pick': ['Together – Today\'s pick','Together – La scelta di oggi','Together – 今日推荐','Together – La elección de hoy','Together – Pilihan hari ini','Together – Le choix du jour'],
    'title.quiz': ['Together – Daily quiz','Together – Quiz del giorno','Together – 每日问答','Together – Cuestionario diario','Together – Kuiz harian','Together – Quiz du jour'],
    'title.board': ['Together – Leaderboard','Together – Classifica','Together – 排行榜','Together – Clasificación','Together – Papan pendahulu','Together – Classement'],
    'title.groups': ['Together – Groups','Together – Gruppi','Together – 小组','Together – Grupos','Together – Kumpulan','Together – Groupes'],

    'index.tagline': ['Learn something new. Find something to enjoy. Play.','Impara qualcosa di nuovo. Trova qualcosa da goderti. Gioca.','学点新东西，发现好看好玩的，一起玩。','Aprende algo nuevo. Encuentra algo que disfrutar. Juega.','Belajar sesuatu yang baharu. Cari sesuatu untuk dinikmati. Bermain.','Apprenez quelque chose de nouveau. Trouvez de quoi vous régaler. Jouez.'],
    'tile.k.kicker': ['Knowledge · daily','Conoscenza · ogni giorno','知识 · 每日','Conocimiento · diario','Pengetahuan · harian','Savoir · quotidien'],
    'tile.k.title': ['Today\'s topic','L\'argomento di oggi','今日话题','El tema de hoy','Topik hari ini','Le sujet du jour'],
    'tile.k.sub': ['A new thing to learn every day, in about four minutes.','Ogni giorno qualcosa di nuovo da imparare, in circa quattro minuti.','每天学点新东西，大约四分钟。','Algo nuevo que aprender cada día, en unos cuatro minutos.','Sesuatu yang baharu untuk dipelajari setiap hari, dalam kira-kira empat minit.','Une nouveauté à apprendre chaque jour, en environ quatre minutes.'],
    'tile.e.kicker': ['Entertainment · daily','Intrattenimento · ogni giorno','娱乐 · 每日','Entretenimiento · diario','Hiburan · harian','Divertissement · quotidien'],
    'tile.e.title': ['Today\'s pick','La scelta di oggi','今日推荐','La elección de hoy','Pilihan hari ini','Le choix du jour'],
    'tile.e.sub': ['A film, book, game or song to share, from anywhere in the world.','Un film, libro, gioco o brano da condividere, da ogni parte del mondo.','来自世界各地的一部电影、一本书、一款游戏或一首歌，一起分享。','Una película, libro, juego o canción para compartir, de cualquier parte del mundo.','Sebuah filem, buku, permainan atau lagu untuk dikongsi, dari seluruh dunia.','Un film, un livre, un jeu ou une chanson à partager, venu de partout dans le monde.'],
    'tile.q.kicker': ['Play','Gioca','玩','Jugar','Main','Jouer'],
    'tile.q.title': ['Quiz','Quiz','问答','Cuestionario','Kuiz','Quiz'],
    'tile.q.sub': ['Questions drawn from both lists. Beat each other\'s score.','Domande tratte da entrambe le liste. Superate il punteggio l\'uno dell\'altro.','题目来自两个栏目。看谁的分数更高。','Preguntas de ambas listas. Superen la puntuación del otro.','Soalan daripada kedua-dua senarai. Kalahkan markah satu sama lain.','Des questions tirées des deux listes. Battez le score de l\'autre.'],
    'tile.l.kicker': ['Together','Insieme','在一起','Juntos','Bersama','Ensemble'],
    'tile.l.title': ['Groups','Gruppi','小组','Grupos','Kumpulan','Groupes'],
    'tile.l.sub': ['Chat, compete and share a wallpaper with your people.','Chatta, sfida e condividi uno sfondo con i tuoi.','与你的人聊天、竞赛，共享壁纸。','Chatea, compite y comparte un fondo con los tuyos.','Sembang, bersaing dan kongsi kertas dinding dengan orang anda.','Discutez, défiez-vous et partagez un fond d\'écran avec vos proches.'],
    'r.finish': ['Finished reading','Ho finito di leggere','我读完了','He terminado de leer','Habis dibaca','J\'ai fini de lire'],
    'r.finished': ['Finished ✓ (tap to undo)','Finito ✓ (tocca per annullare)','已读完 ✓（点按撤销）','Terminado ✓ (toca para deshacer)','Selesai ✓ (ketik untuk batal)','Terminé ✓ (touchez pour annuler)'],
    'r.archive': ['Archive','Archivio','存档','Archivo','Arkib','Archives'],
    'r.close': ['Close archive','Chiudi archivio','关闭存档','Cerrar archivo','Tutup arkib','Fermer les archives'],
    'r.archiveTitle': ['Archive: open any past day','Archivio: apri un giorno passato','存档：打开任意一天','Archivo: abre cualquier día pasado','Arkib: buka mana-mana hari lalu','Archives : ouvrez un jour passé'],
    'r.missed': ['{n} not finished yet','{n} non ancora finiti','还有 {n} 个没读完','{n} sin terminar','{n} belum selesai','{n} pas encore terminés'],
    'r.readOldest': ['Read {d}','Leggi {d}','去读 {d}','Leer {d}','Baca {d}','Lire {d}'],
    'r.carried': ['Carried over from {d}: not finished yet','Rimandato da {d}: non ancora finito','从 {d} 顺延：还没读完','Pasado de {d}: aún sin terminar','Dibawa dari {d}: belum selesai','Reporté du {d} : pas encore terminé'],
    'r.st.read': ['Read','Letto','已读','Leído','Dibaca','Lu'],
    'r.st.missed': ['Missed','Perso','错过','Perdido','Terlepas','Manqué'],
    'r.st.before': ['Before you joined','Prima di te','加入之前','Antes de unirte','Sebelum anda sertai','Avant votre arrivée'],
    'r.g.none': ['Nobody in your group finished this','Nessuno nel gruppo l\'ha finito','小组里没有人读完','Nadie del grupo lo terminó','Tiada dalam kumpulan yang habis','Personne du groupe ne l\'a fini'],
    'r.g.some': ['{names} finished','{names} ha finito','{names} 已读完','{names} terminó','{names} sudah habis','{names} a terminé'],
    'title.archive': ['Together – Archive','Together – Archivio','Together – 存档','Together – Archivo','Together – Arkib','Together – Archives'],
    'r.arch.title': ['Archive','Archivio','存档','Archivo','Arkib','Archives'],
    'r.arch.kicker': ['Look back','Rivedi','回顾','Mira atrás','Imbas kembali','Revenir en arrière'],
    'r.arch.sub': ['Every past day, searchable, and anything you haven\'t finished.','Ogni giorno passato, con ricerca, e ciò che non hai finito.','所有过去的日子，可搜索，以及没读完的内容。','Todos los días pasados, con búsqueda, y lo que no has terminado.','Setiap hari lalu, boleh dicari, dan yang belum selesai.','Chaque jour passé, avec recherche, et ce que vous n\'avez pas fini.'],
    'r.arch.some': ['{n} not finished yet. Open the archive to catch up.','{n} non ancora finiti. Apri l\'archivio per recuperare.','还有 {n} 个没读完。打开存档补上吧。','{n} sin terminar. Abre el archivo para ponerte al día.','{n} belum selesai. Buka arkib untuk mengejar.','{n} pas encore terminés. Ouvrez les archives pour rattraper.'],
    'r.tab.k': ['📚 Knowledge','📚 Conoscenza','📚 知识','📚 Conocimiento','📚 Pengetahuan','📚 Savoir'],
    'r.tab.e': ['🎬 Entertainment','🎬 Intrattenimento','🎬 娱乐','🎬 Entretenimiento','🎬 Hiburan','🎬 Divertissement'],
    'r.search': ['Search a day or a topic, e.g. Dec 21 or volcano','Cerca un giorno o un argomento, es. 21 dic o vulcano','搜索日期或话题，例如 12月21日 或 火山','Busca un día o un tema, p. ej. 21 dic o volcán','Cari hari atau topik, cth. 21 Dis atau gunung berapi','Cherchez un jour ou un sujet, p. ex. 21 déc. ou volcan'],
    'r.todo': ['⚑ Not done yet','⚑ Ancora da fare','⚑ 还没读完','⚑ Pendiente','⚑ Belum selesai','⚑ Pas encore fait'],
    'r.none': ['Nothing matches your search.','Nessun risultato.','没有符合的结果。','Nada coincide con tu búsqueda.','Tiada padanan.','Aucun résultat.'],
    'r.alldone': ['All caught up!','Sei in pari!','都读完了！','¡Todo al día!','Semua sudah selesai!','Tout est à jour !'],
    'r.g.waiting': ['Not finished yet: {names}','Non ancora finito: {names}','还没读完：{names}','Aún sin terminar: {names}','Belum selesai: {names}','Pas encore fini : {names}'],
    'r.remind': ['Remind {name}','Ricorda a {name}','提醒 {name}','Recordar a {name}','Ingatkan {name}','Rappeler à {name}'],
    'r.reminded': ['Reminder sent','Promemoria inviato','提醒已发送','Recordatorio enviado','Peringatan dihantar','Rappel envoyé'],
    'r.rem.already': ['Already reminded a moment ago','Già ricordato poco fa','刚刚已经提醒过了','Ya recordado hace un momento','Baru sahaja diingatkan','Déjà rappelé à l\'instant'],
    'n.title': ['Notifications','Notifiche','通知','Notificaciones','Pemberitahuan','Notifications'],
    'n.kicker': ['For you','Per te','给你','Para ti','Untuk anda','Pour vous'],
    'n.loading': ['Checking…','Controllo…','正在查看…','Comprobando…','Menyemak…','Vérification…'],
    'n.none': ['Nothing new right now.','Niente di nuovo.','暂时没有新消息。','Nada nuevo por ahora.','Tiada yang baharu.','Rien de nouveau.'],
    'n.nogroup': ['Join a group to get chat messages and reading reminders here.','Unisciti a un gruppo per ricevere qui messaggi e promemoria.','加入小组后，聊天消息和阅读提醒会显示在这里。','Únete a un grupo para recibir aquí mensajes y recordatorios.','Sertai kumpulan untuk menerima mesej dan peringatan di sini.','Rejoignez un groupe pour recevoir ici messages et rappels.'],
    'n.remind': ['{name} reminded you to do your reading today!','{name} ti ha ricordato di fare la tua lettura oggi!','{name} 提醒你今天要阅读哦！','¡{name} te recordó hacer tu lectura de hoy!','{name} mengingatkan anda untuk membaca hari ini!','{name} vous a rappelé de faire votre lecture aujourd\'hui !'],
    'n.chat': ['{n} new in {group}','{n} nuovi in {group}','{group} 有 {n} 条新消息','{n} nuevos en {group}','{n} baharu dalam {group}','{n} nouveaux dans {group}'],
    'gm.title': ['Games','Giochi','游戏','Juegos','Permainan','Jeux'],
    'g.tile.kicker': ['Daily & weekly','Ogni giorno e ogni settimana','每日与每周','Diarios y semanales','Harian & mingguan','Quotidiens et hebdomadaires'],
    'g.tile.sub': ['Word search, guess the character and a weekly crossword.','Cerca parole, indovina il personaggio e un cruciverba settimanale.','找单词、猜角色，还有每周填字游戏。','Sopa de letras, adivina el personaje y un crucigrama semanal.','Cari kata, teka watak dan teka silang kata mingguan.','Mots cachés, devinez le personnage et des mots croisés hebdomadaires.'],
    'gm.back': ['← Games','← Giochi','← 游戏','← Juegos','← Permainan','← Jeux'],
    'g.daily': ['Daily games','Giochi del giorno','每日游戏','Juegos diarios','Permainan harian','Jeux du jour'],
    'g.weekly': ['Weekly game','Gioco della settimana','每周游戏','Juego semanal','Permainan mingguan','Jeu de la semaine'],
    'g.ws': ['Word search','Cerca parole','找单词','Sopa de letras','Cari kata','Mots cachés'],
    'g.ws.sub': ['Find words hidden in the letters, taken from today\'s topic and pick.','Trova le parole nascoste, tratte dall\'argomento e dalla scelta di oggi.','找出藏在字母里的词，词语来自今天的主题和推荐。','Encuentra las palabras escondidas, tomadas del tema y la recomendación de hoy.','Cari perkataan tersembunyi daripada topik dan pilihan hari ini.','Trouvez les mots cachés, tirés du sujet et du coup de cœur du jour.'],
    'g.ws.tip': ['Press on the first letter and slide to the last. Words can run in any direction.','Premi la prima lettera e scorri fino all\'ultima. Le parole possono andare in ogni direzione.','按住第一个字母并滑到最后一个。词可以朝任何方向排列。','Pulsa la primera letra y desliza hasta la última. Las palabras van en cualquier dirección.','Tekan huruf pertama dan seret ke huruf terakhir. Perkataan boleh ke mana-mana arah.','Appuyez sur la première lettre et glissez jusqu\'à la dernière. Les mots vont dans toutes les directions.'],
    'g.ws.words': ['Words to find','Parole da trovare','要找的词','Palabras por encontrar','Perkataan untuk dicari','Mots à trouver'],
    'g.ws.left': ['{n} left','ne restano {n}','还剩 {n} 个','quedan {n}','{n} lagi','{n} restants'],
    'g.ws.won': ['You found every word!','Hai trovato tutte le parole!','你找到了所有的词！','¡Encontraste todas las palabras!','Anda jumpa semua perkataan!','Vous avez tout trouvé !'],
    'g.ch': ['Guess the character','Indovina il personaggio','猜角色','Adivina el personaje','Teka watak','Devinez le personnage'],
    'g.ch.sub': ['A few hints, then four choices. Fewer hints, more points.','Qualche indizio, poi quattro scelte. Meno indizi, più punti.','几条提示，然后四个选项。提示越少，分越高。','Unas pistas y cuatro opciones. Menos pistas, más puntos.','Beberapa petunjuk, kemudian empat pilihan. Kurang petunjuk, lebih markah.','Quelques indices, puis quatre choix. Moins d\'indices, plus de points.'],
    'g.ch.intro': ['Who is this character? Ask for hints one at a time.','Chi è questo personaggio? Chiedi gli indizi uno alla volta.','这是哪个角色？一条一条地看提示。','¿Quién es este personaje? Pide las pistas de una en una.','Siapakah watak ini? Minta petunjuk satu demi satu.','Qui est ce personnage ? Demandez les indices un par un.'],
    'g.ch.hintn': ['Hint {n} of 3','Indizio {n} di 3','提示 {n}/3','Pista {n} de 3','Petunjuk {n} daripada 3','Indice {n} sur 3'],
    'g.ch.more': ['Another hint','Un altro indizio','再来一条提示','Otra pista','Petunjuk lagi','Un autre indice'],
    'g.ch.know': ['I know! Show choices','Lo so! Mostra le scelte','我知道了！显示选项','¡Lo sé! Mostrar opciones','Saya tahu! Tunjuk pilihan','Je sais ! Voir les choix'],
    'g.ch.correct': ['Correct!','Esatto!','答对了！','¡Correcto!','Betul!','Bravo !'],
    'g.ch.wrong': ['Not this time.','Non stavolta.','这次不对。','Esta vez no.','Bukan kali ini.','Pas cette fois.'],
    'g.ch.noPts': ['No points this time.','Nessun punto stavolta.','这次没有得分。','Sin puntos esta vez.','Tiada markah kali ini.','Pas de points cette fois.'],
    'g.ch.none': ['No character for this day yet. Check back soon.','Nessun personaggio per questo giorno. Torna presto.','这一天还没有角色，过几天再来看看。','Aún no hay personaje para este día. Vuelve pronto.','Belum ada watak untuk hari ini. Datang semula nanti.','Pas encore de personnage pour ce jour. Revenez bientôt.'],
    'g.cw': ['Weekly crossword','Cruciverba settimanale','每周填字游戏','Crucigrama semanal','Teka silang kata mingguan','Mots croisés de la semaine'],
    'g.cw.sub': ['A crossword made from everything in the week\'s topics and picks. Opens on Sunday.','Un cruciverba con tutto ciò che c\'è negli argomenti e nelle scelte della settimana. Si apre di domenica.','用本周所有主题和推荐做成的填字游戏，周日开放。','Un crucigrama con todo lo de los temas y recomendaciones de la semana. Se abre el domingo.','Teka silang kata daripada semua topik dan pilihan minggu ini. Dibuka pada hari Ahad.','Des mots croisés avec tout ce que contiennent les sujets et coups de cœur de la semaine. Ouvre le dimanche.'],
    'g.cw.across': ['Across','Orizzontali','横向','Horizontales','Mendatar','Horizontalement'],
    'g.cw.down': ['Down','Verticali','纵向','Verticales','Menurun','Verticalement'],
    'g.cw.check': ['Check','Controlla','检查','Comprobar','Semak','Vérifier'],
    'g.cw.wrong': ['Almost! The red squares are not right yet.','Quasi! Le caselle rosse non sono ancora giuste.','差一点！红色格子还不对。','¡Casi! Las casillas rojas aún no son correctas.','Hampir! Petak merah belum betul.','Presque ! Les cases rouges ne sont pas encore justes.'],
    'g.cw.won': ['Crossword complete!','Cruciverba completato!','填字游戏完成！','¡Crucigrama completado!','Teka silang kata siap!','Mots croisés terminés !'],
    'g.cw.locked': ['This crossword opens on {d}, when the week\'s content is complete.','Questo cruciverba si apre {d}, quando i contenuti della settimana sono completi.','这个填字游戏将在 {d} 开放，届时本周内容已全部发布。','Este crucigrama se abre el {d}, cuando el contenido de la semana esté completo.','Teka silang kata ini dibuka pada {d}, apabila kandungan minggu ini lengkap.','Ces mots croisés ouvrent le {d}, quand le contenu de la semaine est complet.'],
    'g.cw.none': ['No crossword for this week yet. Check back soon.','Ancora nessun cruciverba per questa settimana. Torna presto.','这一周还没有填字游戏，过几天再来看看。','Aún no hay crucigrama para esta semana. Vuelve pronto.','Belum ada teka silang kata untuk minggu ini. Datang semula nanti.','Pas encore de mots croisés pour cette semaine. Revenez bientôt.'],
    'g.cw.opens': ['Opens on the first Sunday','Si apre la prima domenica','首个周日开放','Se abre el primer domingo','Dibuka pada Ahad pertama','Ouvre le premier dimanche'],
    'g.pts': ['{n} game points','{n} punti gioco','游戏分 {n}','{n} puntos de juego','{n} mata permainan','{n} points de jeu'],
    'g.done': ['Done ✓ +{n}','Fatto ✓ +{n}','已完成 ✓ +{n}','Hecho ✓ +{n}','Siap ✓ +{n}','Fait ✓ +{n}'],
    'g.todo': ['Not played yet','Non ancora giocato','还没玩','Sin jugar','Belum dimain','Pas encore joué'],
    'g.earned': ['+{n} points for you and your groups.','+{n} punti per te e i tuoi gruppi.','你和你的小组获得 +{n} 分。','+{n} puntos para ti y tus grupos.','+{n} mata untuk anda dan kumpulan anda.','+{n} points pour vous et vos groupes.'],
    'g.alreadyEarned': ['You already earned {n} points here.','Hai già guadagnato {n} punti qui.','你在这里已经获得 {n} 分。','Ya ganaste {n} puntos aquí.','Anda sudah mendapat {n} mata di sini.','Vous avez déjà gagné {n} points ici.'],
    'tab.chat': ['Chat','Chat','聊天','Chat','Sembang','Discussion'],
    'tab.board': ['Leaderboard','Classifica','排行榜','Clasificación','Papan pendahulu','Classement'],
    'tab.wall': ['Wallpaper','Sfondo','壁纸','Fondo','Kertas dinding','Fond d\'écran'],
    'tab.group': ['Group','Gruppo','小组','Grupo','Kumpulan','Groupe'],
    'g.open': ['Open','Apri','打开','Abrir','Buka','Ouvrir'],
    'g.back': ['← Groups','← Gruppi','← 小组','← Grupos','← Kumpulan','← Groupes'],
    'dm.pick': ['Private chat with:','Chat privata con:','私聊：','Chat privado con:','Sembang peribadi dengan:','Discussion privée avec :'],
    'dm.sub': ['Private chat · {group}','Chat privata · {group}','私聊 · {group}','Chat privado · {group}','Sembang peribadi · {group}','Discussion privée · {group}'],
    'dm.back': ['← Group chat','← Chat di gruppo','← 小组聊天','← Chat del grupo','← Sembang kumpulan','← Discussion de groupe'],
    'dm.notice': ['Only the two of you see this on the site. It is not encrypted, so the site owner could read it in the database. The latest 200 messages are kept.','Sul sito la vedete solo voi due. Non è cifrata, quindi il proprietario del sito potrebbe leggerla nel database. Si conservano gli ultimi 200 messaggi.','在网站上只有你们两人能看到。内容没有加密，网站管理员可以在数据库里看到。只保留最新的 200 条消息。','En el sitio solo lo veis vosotros dos. No está cifrado, así que el dueño del sitio podría leerlo en la base de datos. Se guardan los últimos 200 mensajes.','Di laman ini hanya anda berdua melihatnya. Ia tidak disulitkan, jadi pemilik laman boleh membacanya dalam pangkalan data. 200 mesej terkini disimpan.','Sur le site, vous seuls la voyez. Elle n’est pas chiffrée : le propriétaire du site pourrait la lire dans la base de données. Les 200 derniers messages sont conservés.'],
    'n.dm': ['{n} private from {name}','{n} privati da {name}','{name} 发来 {n} 条私聊','{n} privados de {name}','{n} mesej peribadi daripada {name}','{n} message(s) privé(s) de {name}'],
    'chat.ph': ['Write a message…','Scrivi un messaggio…','写条消息…','Escribe un mensaje…','Tulis mesej…','Écrire un message…'],
    'chat.send': ['Send','Invia','发送','Enviar','Hantar','Envoyer'],
    'chat.empty': ['No messages yet. Say hello!','Ancora nessun messaggio. Saluta!','还没有消息，打个招呼吧！','Aún no hay mensajes. ¡Saluda!','Belum ada mesej. Ucap helo!','Pas encore de messages. Dites bonjour !'],
    'chat.notice': ['Messages are not encrypted and only the latest 200 are kept. Don\'t share anything private.','I messaggi non sono cifrati e vengono conservati solo gli ultimi 200. Non condividere nulla di privato.','消息未加密，仅保留最近 200 条。请勿分享隐私内容。','Los mensajes no están cifrados y se conservan solo los últimos 200. No compartas nada privado.','Mesej tidak disulitkan dan hanya 200 terkini disimpan. Jangan kongsi perkara peribadi.','Les messages ne sont pas chiffrés et seuls les 200 derniers sont conservés. Ne partagez rien de privé.'],
    'inv.btn': ['Share invite','Condividi invito','分享邀请','Compartir invitación','Kongsi jemputan','Partager l\'invitation'],
    'copy.done': ['✓ Copied','✓ Copiato','✓ 已复制','✓ Copiado','✓ Disalin','✓ Copié'],
    'inv.copied': ['Invitation copied. Paste it into any chat.','Invito copiato. Incollalo in qualsiasi chat.','邀请已复制，可粘贴到任何聊天中。','Invitación copiada. Pégala en cualquier chat.','Jemputan disalin. Tampal dalam mana-mana sembang.','Invitation copiée. Collez-la dans n\'importe quelle discussion.'],
    'inv.text': ['Join my group "{name}" on Together, a small site for learning and playing together.\n\nHow to join:\n1. Open this link: {link}\n2. Choose a nickname.\n3. Tap "Join".\n\nIf the code is not filled in for you, it is {code}.','Unisciti al mio gruppo "{name}" su Together, un piccolo sito per imparare e giocare insieme.\n\nCome entrare:\n1. Apri questo link: {link}\n2. Scegli un soprannome.\n3. Tocca "Entra".\n\nSe il codice non è già inserito, è {code}.','加入我在 Together 上的小组「{name}」，这是一个可以一起学习、一起玩的小网站。\n\n加入方法：\n1. 打开这个链接：{link}\n2. 选一个昵称。\n3. 点“加入”。\n\n如果代码没有自动填好，代码是 {code}。','Únete a mi grupo "{name}" en Together, un pequeño sitio para aprender y jugar juntos.\n\nCómo unirte:\n1. Abre este enlace: {link}\n2. Elige un apodo.\n3. Pulsa "Unirse".\n\nSi el código no aparece ya escrito, es {code}.','Sertai kumpulan saya "{name}" di Together, laman kecil untuk belajar dan bermain bersama.\n\nCara menyertai:\n1. Buka pautan ini: {link}\n2. Pilih nama panggilan.\n3. Tekan "Sertai".\n\nJika kod tidak diisi secara automatik, kodnya ialah {code}.','Rejoignez mon groupe "{name}" sur Together, un petit site pour apprendre et jouer ensemble.\n\nComment rejoindre :\n1. Ouvrez ce lien : {link}\n2. Choisissez un pseudo.\n3. Appuyez sur "Rejoindre".\n\nSi le code n\'est pas déjà rempli, c\'est {code}.'],
    'ren.save': ['Save','Salva','保存','Guardar','Simpan','Enregistrer'],
    'mem.remove': ['Remove','Rimuovi','移除','Quitar','Buang','Retirer'],
    'mem.removeConfirm': ['Remove {name} from this group? They can join again with the group code unless you make a new code.','Rimuovere {name} da questo gruppo? Potrà rientrare con il codice del gruppo, a meno che tu non ne crei uno nuovo.','要把 {name} 移出这个小组吗？除非你生成新的小组代码，否则对方仍可用代码重新加入。','¿Quitar a {name} de este grupo? Podrá volver a entrar con el código del grupo, salvo que crees uno nuevo.','Buang {name} daripada kumpulan ini? Mereka boleh menyertai semula dengan kod kumpulan melainkan anda membuat kod baharu.','Retirer {name} de ce groupe ? La personne pourra revenir avec le code du groupe, sauf si vous en créez un nouveau.'],
    'mem.removed': ['{name} was removed.','{name} è stato rimosso.','已移除 {name}。','Se ha quitado a {name}.','{name} telah dibuang.','{name} a été retiré.'],
    'ren.saved': ['Saved.','Salvato.','已保存。','Guardado.','Disimpan.','Enregistré.'],
    'ren.group': ['Group name','Nome del gruppo','小组名称','Nombre del grupo','Nama kumpulan','Nom du groupe'],
    'ren.nick': ['Your nickname in this group','Il tuo soprannome in questo gruppo','你在本小组的昵称','Tu apodo en este grupo','Nama panggilan anda dalam kumpulan ini','Votre pseudo dans ce groupe'],
    'chat.edit': ['Edit','Modifica','编辑','Editar','Sunting','Modifier'],
    'chat.editPrompt': ['Edit your message:','Modifica il tuo messaggio:','编辑你的消息：','Edita tu mensaje:','Sunting mesej anda:','Modifiez votre message :'],
    'chat.edited': ['edited','modificato','已编辑','editado','disunting','modifié'],
    'chat.del': ['Delete','Elimina','删除','Eliminar','Padam','Supprimer'],
    'chat.delConfirm': ['Delete this message?','Eliminare questo messaggio?','删除这条消息？','¿Eliminar este mensaje?','Padam mesej ini?','Supprimer ce message ?'],
    'chat.err.slow': ['Slow down a little.','Vai un po\' più piano.','请慢一点。','Más despacio, por favor.','Perlahan sedikit.','Doucement.'],
    'rec.h': ['New phone or cleared browser?','Nuovo telefono o browser svuotato?','换了手机或清除了浏览器？','¿Teléfono nuevo o navegador borrado?','Telefon baharu atau pelayar dikosongkan?','Nouveau téléphone ou navigateur vidé ?'],
    'rec.make': ['Make a recovery code','Crea un codice di recupero','生成恢复代码','Crear un código de recuperación','Buat kod pemulihan','Créer un code de récupération'],
    'rec.show': ['Your recovery code: {c}. Keep it somewhere safe. On a new device, enter it below to bring back all your groups. A new code replaces the old one. You can use it again and again until then.','Il tuo codice di recupero: {c}. Conservalo al sicuro. Su un nuovo dispositivo inseriscilo qui sotto per riavere tutti i tuoi gruppi. Un nuovo codice sostituisce il vecchio. Fino ad allora puoi usarlo più volte.','你的恢复代码：{c}。请妥善保存。在新设备上于下方输入，即可找回所有小组。新代码会取代旧代码。 在此之前可以反复使用。','Tu código de recuperación: {c}. Guárdalo en un lugar seguro. En un dispositivo nuevo, introdúcelo abajo para recuperar todos tus grupos. Un código nuevo sustituye al anterior. Hasta entonces puedes usarlo varias veces.','Kod pemulihan anda: {c}. Simpan di tempat selamat. Pada peranti baharu, masukkan di bawah untuk memulihkan semua kumpulan anda. Kod baharu menggantikan yang lama. Sehingga itu anda boleh menggunakannya berulang kali.','Votre code de récupération : {c}. Gardez-le en lieu sûr. Sur un nouvel appareil, saisissez-le ci-dessous pour retrouver tous vos groupes. Un nouveau code remplace l\'ancien. Jusque-là, vous pouvez le réutiliser.'],
    'rec.share': ['Share recovery','Condividi recupero','分享恢复信息','Compartir recuperación','Kongsi pemulihan','Partager la récupération'],
    'rec.copied': ['Copied. Send it only to yourself or someone you trust: anyone with the code can take over your groups.','Copiato. Invialo solo a te stesso o a chi ti fidi: chiunque abbia il codice può prendere il controllo dei tuoi gruppi.','已复制。只发给自己或信任的人：拿到代码的人可以接管你的小组。','Copiado. Envíalo solo a ti mismo o a alguien de confianza: quien tenga el código puede quedarse con tus grupos.','Disalin. Hantar hanya kepada diri sendiri atau orang yang dipercayai: sesiapa yang ada kod boleh mengambil alih kumpulan anda.','Copié. Envoyez-le seulement à vous-même ou à quelqu\'un de confiance : toute personne ayant le code peut prendre le contrôle de vos groupes.'],
    'rec.text': ['My recovery code for Together is {code}.\n\nTo get my groups back on a new phone or browser:\n1. Open this link: {link}\n2. The code is filled in for you.\n3. Tap "Recover my groups".\n\nKeep this private. Anyone with the code can take over my groups.','Il mio codice di recupero per Together è {code}.\n\nPer riavere i miei gruppi su un nuovo telefono o browser:\n1. Apri questo link: {link}\n2. Il codice è già inserito.\n3. Tocca "Recupera i miei gruppi".\n\nTienilo riservato. Chiunque abbia il codice può prendere il controllo dei miei gruppi.','我在 Together 的恢复代码是 {code}。\n\n在新手机或新浏览器上找回我的小组：\n1. 打开这个链接：{link}\n2. 代码会自动填好。\n3. 点“找回我的小组”。\n\n请保密。拿到代码的人可以接管我的小组。','Mi código de recuperación de Together es {code}.\n\nPara recuperar mis grupos en un teléfono o navegador nuevo:\n1. Abre este enlace: {link}\n2. El código ya aparece escrito.\n3. Pulsa "Recuperar mis grupos".\n\nMantenlo en privado. Quien tenga el código puede quedarse con mis grupos.','Kod pemulihan saya untuk Together ialah {code}.\n\nUntuk memulihkan kumpulan saya pada telefon atau pelayar baharu:\n1. Buka pautan ini: {link}\n2. Kod diisi secara automatik.\n3. Tekan "Pulihkan kumpulan saya".\n\nJaga kerahsiaannya. Sesiapa yang ada kod boleh mengambil alih kumpulan saya.','Mon code de récupération pour Together est {code}.\n\nPour retrouver mes groupes sur un nouveau téléphone ou navigateur :\n1. Ouvrez ce lien : {link}\n2. Le code est déjà rempli.\n3. Appuyez sur "Récupérer mes groupes".\n\nGardez-le privé. Toute personne ayant le code peut prendre le contrôle de mes groupes.'],
    'rec.ph': ['Recovery code','Codice di recupero','恢复代码','Código de recuperación','Kod pemulihan','Code de récupération'],
    'rec.use': ['Recover my groups','Recupera i miei gruppi','找回我的小组','Recuperar mis grupos','Pulihkan kumpulan saya','Récupérer mes groupes'],
    'rec.ok': ['Done. Your groups are back on this device.','Fatto. I tuoi gruppi sono di nuovo su questo dispositivo.','完成。你的小组已回到此设备。','Listo. Tus grupos están de nuevo en este dispositivo.','Selesai. Kumpulan anda kembali pada peranti ini.','Terminé. Vos groupes sont de retour sur cet appareil.'],
    'rec.err.no': ['That recovery code was not found.','Codice di recupero non trovato.','找不到该恢复代码。','No se encontró ese código de recuperación.','Kod pemulihan itu tidak ditemui.','Ce code de récupération est introuvable.'],
    'rec.err.same': ['That code belongs to this device already.','Quel codice appartiene già a questo dispositivo.','该代码已属于此设备。','Ese código ya pertenece a este dispositivo.','Kod itu sudah milik peranti ini.','Ce code appartient déjà à cet appareil.'],
    'members.h': ['Members','Membri','成员','Miembros','Ahli','Membres'],
    'wall.change': ['🖼️ Change wallpaper','🖼️ Cambia sfondo','🖼️ 更换壁纸','🖼️ Cambiar fondo','🖼️ Tukar kertas dinding','🖼️ Changer le fond d\'écran'],
    'wall.reset': ['Reset','Ripristina','重置','Restablecer','Set semula','Réinitialiser'],
    'wall.groups': ['👥 Groups','👥 Gruppi','👥 小组','👥 Grupos','👥 Kumpulan','👥 Groupes'],
    'wall.saving': ['Saving…','Salvataggio…','保存中…','Guardando…','Menyimpan…','Enregistrement…'],
    'wall.saved': ['Wallpaper saved.','Sfondo salvato.','壁纸已保存。','Fondo guardado.','Kertas dinding disimpan.','Fond d\'écran enregistré.'],
    'wall.fail': ['Sorry, that image could not be saved. Try a smaller one.','Spiacenti, non è stato possibile salvare l\'immagine. Prova con una più piccola.','抱歉，无法保存这张图片。请换一张小一点的。','Lo sentimos, no se pudo guardar la imagen. Prueba con una más pequeña.','Maaf, imej itu tidak dapat disimpan. Cuba yang lebih kecil.','Désolé, cette image n\'a pas pu être enregistrée. Essayez-en une plus petite.'],
    'wall.cleared': ['Wallpaper cleared.','Sfondo rimosso.','壁纸已清除。','Fondo eliminado.','Kertas dinding dipadam.','Fond d\'écran supprimé.'],
    'wall.note': ['Your wallpaper is saved on this device. A group can share one wallpaper with all its members.','Lo sfondo è salvato su questo dispositivo. Un gruppo può condividere uno sfondo con tutti i suoi membri.','壁纸保存在此设备上。小组可以与所有成员共用一张壁纸。','Tu fondo se guarda en este dispositivo. Un grupo puede compartir un fondo con todos sus miembros.','Kertas dinding disimpan pada peranti ini. Sesebuah kumpulan boleh berkongsi satu kertas dinding dengan semua ahlinya.','Votre fond d\'écran est enregistré sur cet appareil. Un groupe peut partager un fond d\'écran avec tous ses membres.'],

    'minread': ['{n} min read','{n} min di lettura','阅读约 {n} 分钟','{n} min de lectura','{n} min bacaan','{n} min de lecture'],
    'follow': ['Follow up','Per approfondire','延伸阅读','Para saber más','Bacaan lanjut','Pour aller plus loin'],
    'ask': ['Ask each other','Chiedetevi a vicenda','互相问问','Pregúntense','Tanya satu sama lain','Posez-vous la question'],
    'start': ['Where to start','Da dove iniziare','从哪里开始','Por dónde empezar','Mula dari mana','Par où commencer'],
    'together': ['Enjoy it together','Godetevelo insieme','一起享受','Disfrútenlo juntos','Nikmati bersama','À savourer ensemble'],
    'prev': ['← Earlier','← Prima','← 更早','← Antes','← Terdahulu','← Avant'],
    'next': ['Later →','Dopo →','更新 →','Después →','Seterusnya →','Après →'],

    'quiz.daily': ['Daily quiz','Quiz del giorno','每日问答','Cuestionario diario','Kuiz harian','Quiz du jour'],
    'quiz.n': ['5 questions','5 domande','5 道题','5 preguntas','5 soalan','5 questions'],
    'quiz.practice': ['practice','esercizio','练习','práctica','latihan','entraînement'],
    'quiz.qof': ['Question {i} of {n}','Domanda {i} di {n}','第 {i} 题 / 共 {n} 题','Pregunta {i} de {n}','Soalan {i} daripada {n}','Question {i} sur {n}'],
    'quiz.correct': ['Correct','Corretto','答对了','Correcto','Betul','Correct'],
    'quiz.wrong': ['Not quite','Non proprio','不太对','No exactamente','Belum tepat','Pas tout à fait'],
    'quiz.more': ['Read more','Leggi di più','了解更多','Leer más','Baca lagi','En savoir plus'],
    'quiz.score': ['See my score →','Vedi il mio punteggio →','查看我的分数 →','Ver mi puntuación →','Lihat markah saya →','Voir mon score →'],
    'quiz.next': ['Next question →','Domanda successiva →','下一题 →','Siguiente pregunta →','Soalan seterusnya →','Question suivante →'],
    'quiz.replay': ['You already played this day. This was your score.','Hai già giocato questo giorno. Questo era il tuo punteggio.','你已经玩过这一天了。这是你的分数。','Ya jugaste este día. Esta fue tu puntuación.','Anda sudah bermain hari ini. Ini markah anda.','Vous avez déjà joué ce jour. Voici votre score.'],
    'quiz.practiceNote': ['Practice round: your first score still counts.','Giro di esercizio: conta ancora il tuo primo punteggio.','练习轮：仍以你的第一次得分为准。','Ronda de práctica: tu primera puntuación sigue contando.','Pusingan latihan: markah pertama anda masih diambil kira.','Tour d\'entraînement : votre premier score compte toujours.'],
    'quiz.saved': ['Saved to your score on this device.','Salvato nel tuo punteggio su questo dispositivo.','已保存到本设备上的分数。','Guardado en tu puntuación en este dispositivo.','Disimpan pada markah anda di peranti ini.','Enregistré dans votre score sur cet appareil.'],
    'quiz.again': ['Play again for practice','Gioca ancora per esercizio','再玩一次练习','Jugar otra vez para practicar','Main lagi untuk latihan','Rejouer pour s\'entraîner'],
    'quiz.seeBoard': ['See the leaderboard →','Vai alla classifica →','查看排行榜 →','Ver la clasificación →','Lihat papan pendahulu →','Voir le classement →'],
    'quiz.earlier': ['Earlier quizzes','Quiz precedenti','往期问答','Cuestionarios anteriores','Kuiz terdahulu','Quiz précédents'],
    'quiz.earlierSoon': ['Earlier quizzes (they will appear here as days pass)','Quiz precedenti (appariranno qui col passare dei giorni)','往期问答（随着时间推移会出现在这里）','Cuestionarios anteriores (aparecerán aquí con el paso de los días)','Kuiz terdahulu (akan muncul di sini apabila hari berlalu)','Quiz précédents (ils apparaîtront ici au fil des jours)'],
    'quiz.notPlayed': ['Not played','Non giocato','未玩','Sin jugar','Belum dimain','Non joué'],
    'quiz.loading': ['Loading questions…','Caricamento delle domande…','正在加载题目…','Cargando preguntas…','Memuatkan soalan…','Chargement des questions…'],

    'lb.hall': ['Hall of Fame','Albo d\'oro','荣誉榜','Salón de la fama','Dewan Kemasyhuran','Temple de la renommée'],
    'lb.sub': ['Who knows the most?','Chi ne sa di più?','谁知道得最多？','¿Quién sabe más?','Siapa paling tahu?','Qui en sait le plus ?'],
    'lb.correct': ['{n} pts','{n} punti','{n} 分','{n} pts','{n} mata','{n} pts'],
    'lb.streak': ['🔥 {n}-day streak','🔥 serie di {n} giorni','🔥 连续 {n} 天','🔥 racha de {n} días','🔥 {n} hari berturut-turut','🔥 série de {n} jours'],
    'lb.days': ['{n} days played','{n} giorni giocati','已玩 {n} 天','{n} días jugados','{n} hari dimain','{n} jours joués'],
    'lb.you': ['You','Tu','你','Tú','Anda','Vous'],
    'lb.noGroup': ['Join or create a group to see a leaderboard.','Entra in un gruppo o creane uno per vedere la classifica.','加入或创建一个小组，即可查看排行榜。','Únete a un grupo o crea uno para ver la clasificación.','Sertai atau cipta kumpulan untuk melihat papan pendahulu.','Rejoignez ou créez un groupe pour voir le classement.'],
    'lb.manage': ['Manage groups →','Gestisci i gruppi →','管理小组 →','Gestionar grupos →','Urus kumpulan →','Gérer les groupes →'],
    'lb.empty': ['No scores in this group yet. Play today\'s quiz!','Ancora nessun punteggio in questo gruppo. Gioca al quiz di oggi!','这个小组还没有分数。去玩今天的问答吧！','Aún no hay puntuaciones en este grupo. ¡Juega el cuestionario de hoy!','Belum ada markah dalam kumpulan ini. Main kuiz hari ini!','Pas encore de scores dans ce groupe. Jouez au quiz du jour !'],
    'lb.note': ['Scores count the first try of each day\'s quiz, and are shared with the groups you are in.','I punteggi contano il primo tentativo del quiz di ogni giorno e sono condivisi con i gruppi di cui fai parte.','分数以每天问答的第一次作答为准，并会与你所在的小组共享。','Las puntuaciones cuentan el primer intento del cuestionario de cada día y se comparten con los grupos en los que estás.','Markah dikira daripada percubaan pertama kuiz setiap hari dan dikongsi dengan kumpulan yang anda sertai.','Les scores comptent le premier essai du quiz de chaque jour et sont partagés avec les groupes dont vous faites partie.'],

    'g.title': ['Groups','Gruppi','小组','Grupos','Kumpulan','Groupes'],
    'g.intro': ['A group is a private circle for a couple, a family or friends. Anyone with the 6-letter code can join, and you can be in as many groups as you like.','Un gruppo è una cerchia privata per una coppia, una famiglia o degli amici. Chiunque abbia il codice di 6 lettere può entrare, e puoi far parte di quanti gruppi vuoi.','小组是为情侣、家人或朋友设立的私密圈子。任何拿到 6 位字母代码的人都可以加入，而且你可以加入任意多个小组。','Un grupo es un círculo privado para una pareja, una familia o amigos. Cualquiera con el código de 6 letras puede unirse, y puedes estar en todos los grupos que quieras.','Kumpulan ialah bulatan peribadi untuk pasangan, keluarga atau rakan. Sesiapa yang ada kod 6 huruf boleh menyertai, dan anda boleh berada dalam seberapa banyak kumpulan yang anda mahu.','Un groupe est un cercle privé pour un couple, une famille ou des amis. Toute personne ayant le code à 6 lettres peut le rejoindre, et vous pouvez faire partie d\'autant de groupes que vous voulez.'],
    'g.privacy': ['Anyone who has a group\'s code can see its member nicknames, scores and wallpaper. Share codes only with people you trust.','Chiunque abbia il codice di un gruppo può vedere i soprannomi dei membri, i punteggi e lo sfondo. Condividi i codici solo con persone di cui ti fidi.','任何拿到小组代码的人都能看到成员昵称、分数和壁纸。请只把代码分享给你信任的人。','Cualquiera que tenga el código de un grupo puede ver los apodos de los miembros, las puntuaciones y el fondo. Comparte los códigos solo con personas de confianza.','Sesiapa yang mempunyai kod kumpulan boleh melihat nama panggilan ahli, markah dan kertas dinding. Kongsi kod hanya dengan orang yang anda percayai.','Toute personne ayant le code d\'un groupe peut voir les pseudos des membres, les scores et le fond d\'écran. Ne partagez les codes qu\'avec des personnes de confiance.'],
    'g.nickname': ['Nickname','Soprannome','昵称','Apodo','Nama panggilan','Pseudo'],
    'g.groupName': ['Group name','Nome del gruppo','小组名称','Nombre del grupo','Nama kumpulan','Nom du groupe'],
    'g.createH': ['Create a group','Crea un gruppo','创建小组','Crear un grupo','Cipta kumpulan','Créer un groupe'],
    'g.create': ['Create','Crea','创建','Crear','Cipta','Créer'],
    'g.joinH': ['Join a group','Unisciti a un gruppo','加入小组','Unirse a un grupo','Sertai kumpulan','Rejoindre un groupe'],
    'g.codePh': ['6-letter code','Codice di 6 lettere','6 位字母代码','Código de 6 letras','Kod 6 huruf','Code à 6 lettres'],
    'g.join': ['Join','Entra','加入','Unirse','Sertai','Rejoindre'],
    'g.mine': ['My groups','I miei gruppi','我的小组','Mis grupos','Kumpulan saya','Mes groupes'],
    'g.none': ['You are not in any group yet.','Non fai ancora parte di nessun gruppo.','你还没有加入任何小组。','Todavía no estás en ningún grupo.','Anda belum berada dalam mana-mana kumpulan.','Vous ne faites encore partie d\'aucun groupe.'],
    'g.members': ['{n} members','{n} membri','{n} 位成员','{n} miembros','{n} ahli','{n} membres'],
    'g.code': ['Code','Codice','代码','Código','Kod','Code'],
    'g.copy': ['Copy code','Copia codice','复制代码','Copiar código','Salin kod','Copier le code'],
    'g.copied': ['Copied','Copiato','已复制','Copiado','Disalin','Copié'],
    'g.setWall': ['Set group wallpaper','Imposta lo sfondo del gruppo','设置小组壁纸','Establecer fondo del grupo','Tetapkan kertas dinding kumpulan','Définir le fond du groupe'],
    'g.useWall': ['Use group wallpaper','Usa lo sfondo del gruppo','使用小组壁纸','Usar fondo del grupo','Guna kertas dinding kumpulan','Utiliser le fond du groupe'],
    'g.newCode': ['New code','Nuovo codice','更换代码','Código nuevo','Kod baharu','Nouveau code'],
    'g.newCodeConfirm': ['Make a new code? The old code will stop working. People already in the group stay in.','Creare un nuovo codice? Il vecchio codice smetterà di funzionare. Chi è già nel gruppo resta dentro.','要生成新代码吗？旧代码将失效，已在小组里的人不受影响。','¿Crear un código nuevo? El código anterior dejará de funcionar. Quienes ya están en el grupo siguen dentro.','Buat kod baharu? Kod lama tidak lagi berfungsi. Ahli yang sedia ada kekal dalam kumpulan.','Créer un nouveau code ? L\'ancien code ne fonctionnera plus. Les personnes déjà dans le groupe y restent.'],
    'g.leave': ['Leave','Esci','退出','Salir','Keluar','Quitter'],
    'g.leaveConfirm': ['Leave this group?','Uscire da questo gruppo?','要退出这个小组吗？','¿Salir de este grupo?','Keluar dari kumpulan ini?','Quitter ce groupe ?'],
    'g.owner': ['creator','creatore','创建者','creador','pencipta','créateur'],
    'g.err.nick': ['Please choose a nickname (1 to 20 characters).','Scegli un soprannome (da 1 a 20 caratteri).','请输入昵称（1 到 20 个字符）。','Elige un apodo (de 1 a 20 caracteres).','Sila pilih nama panggilan (1 hingga 20 aksara).','Choisissez un pseudo (1 à 20 caractères).'],
    'g.err.name': ['Please give the group a name.','Dai un nome al gruppo.','请为小组起个名字。','Ponle un nombre al grupo.','Sila beri nama kepada kumpulan.','Donnez un nom au groupe.'],
    'g.err.code': ['That code does not look right. It has 6 letters.','Quel codice non sembra corretto. Ha 6 lettere.','这个代码看起来不对，应为 6 个字母。','Ese código no parece correcto. Tiene 6 letras.','Kod itu nampaknya tidak betul. Ia mempunyai 6 huruf.','Ce code ne semble pas correct. Il comporte 6 lettres.'],
    'g.err.taken': ['That nickname is already used in this group. Pick another.','Quel soprannome è già usato in questo gruppo. Scegline un altro.','这个昵称在该小组里已被使用，请换一个。','Ese apodo ya se usa en este grupo. Elige otro.','Nama panggilan itu sudah digunakan dalam kumpulan ini. Pilih yang lain.','Ce pseudo est déjà utilisé dans ce groupe. Choisissez-en un autre.'],
    'g.err.nogroup': ['No group with that code.','Nessun gruppo con quel codice.','没有找到该代码对应的小组。','No hay ningún grupo con ese código.','Tiada kumpulan dengan kod itu.','Aucun groupe avec ce code.'],
    'g.err.generic': ['Something went wrong. Please try again.','Qualcosa è andato storto. Riprova.','出了点问题，请重试。','Algo salió mal. Inténtalo de nuevo.','Sesuatu telah berlaku. Sila cuba lagi.','Une erreur s\'est produite. Veuillez réessayer.'],
    'g.err.big': ['That image is too large. Try a smaller one.','L\'immagine è troppo grande. Prova con una più piccola.','图片太大了，请换一张小一点的。','La imagen es demasiado grande. Prueba con una más pequeña.','Imej terlalu besar. Cuba yang lebih kecil.','Cette image est trop grande. Essayez-en une plus petite.'],
    'g.notSetup': ['Groups are not switched on for this site yet.','I gruppi non sono ancora attivi su questo sito.','本站尚未启用小组功能。','Los grupos aún no están activados en este sitio.','Kumpulan belum diaktifkan untuk laman ini.','Les groupes ne sont pas encore activés sur ce site.'],
    'g.joined': ['Joined {name}.','Sei entrato in {name}.','已加入「{name}」。','Te uniste a {name}.','Anda telah menyertai {name}.','Vous avez rejoint {name}.'],
    'g.created': ['Created {name}. Share the code with the people you want to invite.','{name} creato. Condividi il codice con le persone che vuoi invitare.','已创建「{name}」。把代码分享给你想邀请的人。','Se creó {name}. Comparte el código con las personas que quieras invitar.','{name} telah dicipta. Kongsi kod dengan orang yang anda mahu jemput.','{name} a été créé. Partagez le code avec les personnes à inviter.'],
    'g.wallOk': ['Group wallpaper updated.','Sfondo del gruppo aggiornato.','小组壁纸已更新。','Fondo del grupo actualizado.','Kertas dinding kumpulan dikemas kini.','Fond du groupe mis à jour.'],
    'g.wallUsing': ['Now using the group wallpaper on this device.','Ora usi lo sfondo del gruppo su questo dispositivo.','此设备现在使用小组壁纸。','Ahora usas el fondo del grupo en este dispositivo.','Kini menggunakan kertas dinding kumpulan pada peranti ini.','Le fond du groupe est maintenant utilisé sur cet appareil.'],
    'g.wallEmpty': ['This group has no wallpaper yet.','Questo gruppo non ha ancora uno sfondo.','该小组还没有壁纸。','Este grupo todavía no tiene fondo.','Kumpulan ini belum mempunyai kertas dinding.','Ce groupe n\'a pas encore de fond d\'écran.']
  };

  // question / topic categories
  const GENRES = {
    'Ancient & Classical History': ['Storia antica e classica','古代与古典史','Historia antigua y clásica','Sejarah Purba dan Klasik','Histoire antique et classique'],
    'Medieval & Early Modern History': ['Storia medievale e della prima età moderna','中世纪与近代早期史','Historia medieval y de la Edad Moderna temprana','Sejarah Zaman Pertengahan dan Moden Awal','Histoire médiévale et du début de l\'époque moderne'],
    'Modern & Contemporary History': ['Storia moderna e contemporanea','近现代史','Historia moderna y contemporánea','Sejarah Moden dan Kontemporari','Histoire moderne et contemporaine'],
    'Geography & Places': ['Geografia e luoghi','地理与地方','Geografía y lugares','Geografi dan Tempat','Géographie et lieux'],
    'Physics & Space': ['Fisica e spazio','物理与太空','Física y espacio','Fizik dan Angkasa','Physique et espace'],
    'Chemistry, Earth & Life Science': ['Chimica, scienze della Terra e della vita','化学、地球与生命科学','Química, ciencias de la Tierra y de la vida','Kimia, Sains Bumi dan Hayat','Chimie, sciences de la Terre et de la vie'],
    'Nature & Animals': ['Natura e animali','自然与动物','Naturaleza y animales','Alam dan Haiwan','Nature et animaux'],
    'Mathematics & Logic': ['Matematica e logica','数学与逻辑','Matemáticas y lógica','Matematik dan Logik','Mathématiques et logique'],
    'Technology & Computing': ['Tecnologia e informatica','科技与计算','Tecnología e informática','Teknologi dan Pengkomputeran','Technologie et informatique'],
    'Economics & Business': ['Economia e affari','经济与商业','Economía y negocios','Ekonomi dan Perniagaan','Économie et affaires'],
    'Politics, Law & Governance': ['Politica, diritto e governo','政治、法律与治理','Política, derecho y gobierno','Politik, Undang-undang dan Tadbir Urus','Politique, droit et gouvernance'],
    'Psychology & the Mind': ['Psicologia e mente','心理学与心智','Psicología y mente','Psikologi dan Minda','Psychologie et esprit'],
    'Philosophy & Ethics': ['Filosofia ed etica','哲学与伦理','Filosofía y ética','Falsafah dan Etika','Philosophie et éthique'],
    'Literature & Storytelling': ['Letteratura e narrazione','文学与叙事','Literatura y narración','Sastera dan Penceritaan','Littérature et récit'],
    'Visual Arts, Architecture & Design': ['Arti visive, architettura e design','视觉艺术、建筑与设计','Artes visuales, arquitectura y diseño','Seni Visual, Seni Bina dan Reka Bentuk','Arts visuels, architecture et design'],
    'Music & Performing Arts': ['Musica e arti dello spettacolo','音乐与表演艺术','Música y artes escénicas','Muzik dan Seni Persembahan','Musique et arts du spectacle'],
    'Pop Culture & Media': ['Cultura pop e media','流行文化与媒体','Cultura pop y medios','Budaya Pop dan Media','Culture pop et médias'],
    'Language & Linguistics': ['Lingua e linguistica','语言与语言学','Lengua y lingüística','Bahasa dan Linguistik','Langue et linguistique'],
    'Religion, Myth & Folklore': ['Religione, mito e folclore','宗教、神话与民间传说','Religión, mito y folclore','Agama, Mitos dan Cerita Rakyat','Religion, mythe et folklore'],
    'Society, Food, Health & Sport': ['Società, cibo, salute e sport','社会、饮食、健康与体育','Sociedad, comida, salud y deporte','Masyarakat, Makanan, Kesihatan dan Sukan','Société, alimentation, santé et sport'],
    'Hollywood & Anglophone Film': ['Hollywood e cinema anglofono','好莱坞与英语电影','Hollywood y cine anglófono','Hollywood dan Filem Berbahasa Inggeris','Hollywood et cinéma anglophone'],
    'European & Russian Cinema': ['Cinema europeo e russo','欧洲与俄罗斯电影','Cine europeo y ruso','Sinema Eropah dan Rusia','Cinéma européen et russe'],
    'East Asian Film': ['Cinema dell\'Asia orientale','东亚电影','Cine de Asia oriental','Filem Asia Timur','Cinéma d\'Asie de l\'Est'],
    'South Asian Film': ['Cinema dell\'Asia meridionale','南亚电影','Cine del sur de Asia','Filem Asia Selatan','Cinéma d\'Asie du Sud'],
    'Middle East, North Africa & Turkey': ['Medio Oriente, Nord Africa e Turchia','中东、北非与土耳其','Oriente Medio, norte de África y Turquía','Timur Tengah, Afrika Utara dan Turki','Moyen-Orient, Afrique du Nord et Turquie'],
    'Latin American & Iberian': ['America Latina e penisola iberica','拉丁美洲与伊比利亚','Latinoamérica e Iberia','Amerika Latin dan Iberia','Amérique latine et Ibérie'],
    'African & Diaspora': ['Africa e diaspora','非洲与离散族裔','África y diáspora','Afrika dan Diaspora','Afrique et diaspora'],
    'Southeast Asian & Oceanian': ['Sud-est asiatico e Oceania','东南亚与大洋洲','Sudeste asiático y Oceanía','Asia Tenggara dan Oceania','Asie du Sud-Est et Océanie'],
    'Western TV Series': ['Serie TV occidentali','西方电视剧','Series de TV occidentales','Siri TV Barat','Séries télé occidentales'],
    'East Asian Drama & Anime': ['Drama e anime dell\'Asia orientale','东亚剧集与动画','Dramas y anime de Asia oriental','Drama dan Anime Asia Timur','Dramas et anime d\'Asie de l\'Est'],
    'Animation & Documentary': ['Animazione e documentari','动画与纪录片','Animación y documental','Animasi dan Dokumentari','Animation et documentaire'],
    'Western Video Games': ['Videogiochi occidentali','西方电子游戏','Videojuegos occidentales','Permainan Video Barat','Jeux vidéo occidentaux'],
    'Japanese & East Asian Games': ['Giochi giapponesi e dell\'Asia orientale','日本与东亚游戏','Juegos japoneses y de Asia oriental','Permainan Jepun dan Asia Timur','Jeux japonais et d\'Asie de l\'Est'],
    'Indie, Global, Mobile & Tabletop Games': ['Giochi indie, globali, mobile e da tavolo','独立、全球、手机与桌面游戏','Juegos indie, globales, móviles y de mesa','Permainan Indie, Global, Mudah Alih dan Papan','Jeux indépendants, mondiaux, mobiles et de plateau'],
    'Western Literature': ['Letteratura occidentale','西方文学','Literatura occidental','Sastera Barat','Littérature occidentale'],
    'World Literature in Translation': ['Letteratura mondiale in traduzione','翻译的世界文学','Literatura mundial traducida','Sastera Dunia Terjemahan','Littérature mondiale en traduction'],
    'Comics, Manga, Manhwa & Webtoons': ['Fumetti, manga, manhwa e webtoon','漫画、日漫、韩漫与条漫','Cómics, manga, manhwa y webtoons','Komik, Manga, Manhwa dan Webtoon','Bandes dessinées, mangas, manhwas et webtoons'],
    'Western Popular Music': ['Musica popolare occidentale','西方流行音乐','Música popular occidental','Muzik Popular Barat','Musique populaire occidentale'],
    'Asian, Latin, African & MENA Music': ['Musica asiatica, latina, africana e MENA','亚洲、拉美、非洲与中东北非音乐','Música asiática, latina, africana y de MENA','Muzik Asia, Latin, Afrika dan MENA','Musique asiatique, latine, africaine et MENA'],
    'Podcasts, Stage, Comedy & Local Scenes': ['Podcast, teatro, commedia e scene locali','播客、舞台、喜剧与本地文艺','Pódcasts, teatro, comedia y escenas locales','Podcast, Pentas, Komedi dan Aksi Tempatan','Podcasts, scène, comédie et scènes locales']
  };

  function detect() {
    let v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    if (v && CODES.indexOf(v) >= 0) return v;
    const n = (navigator.language || 'en').toLowerCase().slice(0, 2);
    return CODES.indexOf(n) >= 0 ? n : 'en';
  }
  let lang = detect();
  const idx = () => CODES.indexOf(lang);

  function t(key, vars) {
    const row = S[key];
    let s = row ? (row[idx()] || row[0]) : key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function genre(g) {
    const r = GENRES[g];
    if (!r || lang === 'en') return g;
    return r[idx() - 1] || g;
  }
  function locale() { return LOCALE[lang]; }

  function apply() {
    document.documentElement.lang = LOCALE[lang];
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
    const tk = document.documentElement.getAttribute('data-title');
    if (tk) document.title = t(tk);
    const tb = document.getElementById('langTranslate');
    if (tb) { tb.hidden = true; tb.textContent = t('lang.translate'); }
    const sel = document.getElementById('langSel');
    if (sel) sel.value = lang;
  }

  function setLang(l) {
    if (CODES.indexOf(l) < 0) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    apply();
    window.dispatchEvent(new Event('langchange'));
    translatePage();
  }

  // Automatic machine translation of everything on the page (topics, picks, questions, clues),
  // using Google's free page translator. It starts by itself whenever a non-English language is chosen.
  // Group chat, names, the word-search grid and the crossword are marked translate="no" so they stay as written.
  let gtReady = false, gtLoading = false, gtBusy = false, gtLast = 0, gtObs = null;
  function gtCombo() { return document.querySelector('select.goog-te-combo'); }
  function gtPick() {
    const c = gtCombo(); if (!c) return;
    const target = GOOGLE[lang] || '';
    gtBusy = true;
    if (c.value !== target) c.value = target;
    c.dispatchEvent(new Event('change'));
    gtLast = Date.now();
    setTimeout(() => { gtBusy = false; }, 2500);
  }
  function gtWatch() {
    if (gtObs) return;
    const root = document.querySelector('main') || document.body;
    let timer = null;
    const fromPage = recs => recs.some(r => {
      if (r.type === 'characterData') return !(r.target.parentElement && r.target.parentElement.closest('font'));
      return Array.prototype.some.call(r.addedNodes, n => n.nodeType === 1 && n.tagName !== 'FONT' && !n.closest('font'));
    });
    gtObs = new MutationObserver(recs => {
      if (gtBusy || lang === 'en' || !gtReady || !fromPage(recs)) return;
      clearTimeout(timer);
      timer = setTimeout(() => { if (!gtBusy && Date.now() - gtLast > 3000) gtPick(); }, 900);
    });
    gtObs.observe(root, { childList: true, subtree: true, characterData: true });
  }
  function translatePage() {
    if (lang === 'en') {
      if (gtReady) gtPick();   // back to the original English
      return;
    }
    if (!GOOGLE[lang]) return;
    if (gtReady) { gtPick(); setTimeout(gtPick, 2500); return; }
    if (gtLoading) return;
    gtLoading = true;
    let box = document.getElementById('goog_el');
    if (!box) { box = document.createElement('div'); box.id = 'goog_el'; box.style.cssText = 'position:absolute;left:-9999px;top:0'; document.body.appendChild(box); }
    window.__togetherGT = function () {
      new window.google.translate.TranslateElement({ pageLanguage:'en', includedLanguages:'it,zh-CN,es,ms,fr', autoDisplay:false }, 'goog_el');
      gtReady = true; gtLoading = false;
      gtWatch();
      let tries = 0;
      (function wait() { if (gtCombo()) { gtPick(); setTimeout(gtPick, 2500); setTimeout(gtPick, 6000); } else if (tries++ < 30) setTimeout(wait, 300); })();
    };
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=__togetherGT';
    s.onerror = () => { gtLoading = false; };
    document.head.appendChild(s);
  }
  function mountBar() {
    const main = document.querySelector('main');
    if (!main || document.getElementById('langSel')) return;
    const bar = document.createElement('div');
    bar.className = 'langbar notranslate';
    bar.setAttribute('translate', 'no');
    const sel = document.createElement('select');
    sel.id = 'langSel'; sel.setAttribute('aria-label', 'Language');
    CODES.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = NAMES[c]; sel.appendChild(o); });
    sel.onchange = () => setLang(sel.value);
    const tb = document.createElement('button');
    tb.id = 'langTranslate'; tb.type = 'button'; tb.onclick = translatePage;
    bar.appendChild(sel); bar.appendChild(tb);
    main.insertBefore(bar, main.firstChild);
    apply();
    if (lang !== 'en') translatePage();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar); else mountBar();

  window.TogetherI18n = { t, genre, locale, setLang, apply, get lang() { return lang; }, CODES, NAMES };
})();
