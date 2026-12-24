/* Together: holidays. Festive themes, countdown banner, day-by-day journeys (Christmas, Lunar New Year),
   birthdays and anniversaries, and the greeting helpers. Loaded on every page after site.js. */
(function () {
  'use strict';
  const T = window.Together;
  if (!T) return;
  const DAYMS = 86400000, LS = 'together.season', SPK = 'together.specialdays';

  function dn(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / DAYMS); }
  function ymd(n) { const d = new Date(n * DAYMS); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function fmt(n, o) { return new Date(n * DAYMS).toLocaleDateString(window.TogetherI18n ? window.TogetherI18n.locale() : undefined, Object.assign({ day: 'numeric', month: 'long', timeZone: 'UTC' }, o || {})); }
  function today() { return T.dayNumber(0); }
  function esc(s) { return T.esc(String(s == null ? '' : s)); }

  // ---- translations for the holiday and Celebrate screens. Each row: it, zh, es, ms, fr ----
  const L = {
    "Celebrate": ["Festeggia","庆祝","Celebrar","Raikan","Fêter"],
    "Holidays & special days": ["Feste e giorni speciali","节日与特别的日子","Fiestas y días especiales","Perayaan & hari istimewa","Fêtes et jours spéciaux"],
    "Send a greeting, keep birthdays and anniversaries, and see what festival is next.": ["Invia un augurio, segna compleanni e anniversari e scopri la prossima festa.","发送祝福，记下生日和纪念日，看看下一个节日是什么。","Envía una felicitación, guarda cumpleaños y aniversarios y mira cuál es la próxima fiesta.","Hantar ucapan, simpan hari lahir dan ulang tahun, dan lihat perayaan seterusnya.","Envoyez des vœux, notez les anniversaires et découvrez la prochaine fête."],
    "Send a greeting, keep birthdays and anniversaries, and see what is coming up.": ["Invia un augurio, segna compleanni e anniversari e guarda cosa c’è in arrivo.","发送祝福，记下生日和纪念日，看看接下来有什么。","Envía una felicitación, guarda cumpleaños y aniversarios y mira lo que viene.","Hantar ucapan, simpan hari lahir dan ulang tahun, dan lihat apa yang akan datang.","Envoyez des vœux, notez les anniversaires et voyez ce qui arrive."],
    "💌 Send a greeting": ["💌 Invia un augurio","💌 发送祝福","💌 Enviar una felicitación","💌 Hantar ucapan","💌 Envoyer des vœux"],
    "Join or create a group first, then you can send greetings to the people in it.": ["Prima entra in un gruppo o creane uno, poi potrai inviare auguri.","请先加入或创建一个小组，然后就可以给组员发送祝福。","Primero únete a un grupo o crea uno; después podrás enviar felicitaciones.","Sertai atau cipta kumpulan dahulu, kemudian anda boleh menghantar ucapan.","Rejoignez ou créez d’abord un groupe pour envoyer des vœux à ses membres."],
    "Open Groups": ["Apri Gruppi","打开小组","Abrir Grupos","Buka Kumpulan","Ouvrir les groupes"],
    "Group": ["Gruppo","小组","Grupo","Kumpulan","Groupe"],
    "To": ["A","发给","Para","Kepada","À"],
    "Occasion": ["Occasione","场合","Ocasión","Majlis","Occasion"],
    "Your message": ["Il tuo messaggio","你的祝福语","Tu mensaje","Mesej anda","Votre message"],
    "Send greeting": ["Invia augurio","发送祝福","Enviar felicitación","Hantar ucapan","Envoyer"],
    "📬 Greetings for you": ["📬 Auguri per te","📬 给你的祝福","📬 Felicitaciones para ti","📬 Ucapan untuk anda","📬 Vos vœux reçus"],
    "Checking…": ["Controllo…","加载中…","Comprobando…","Menyemak…","Vérification…"],
    "🎂 Birthdays and anniversaries": ["🎂 Compleanni e anniversari","🎂 生日和纪念日","🎂 Cumpleaños y aniversarios","🎂 Hari lahir dan ulang tahun","🎂 Anniversaires"],
    "Add a day for your group": ["Aggiungi una data per il gruppo","为小组添加一个日子","Añade un día para tu grupo","Tambah tarikh untuk kumpulan anda","Ajouter une date pour votre groupe"],
    "Birthday": ["Compleanno","生日","Cumpleaños","Hari lahir","Anniversaire"],
    "Anniversary": ["Anniversario","纪念日","Aniversario","Ulang tahun","Anniversaire de couple"],
    "Whose? e.g. Sam, or Our anniversary": ["Di chi? es. Sam, o Il nostro anniversario","谁的？例如：小明，或 我们的纪念日","¿De quién? p. ej. Sam, o Nuestro aniversario","Milik siapa? cth. Sam, atau Ulang tahun kami","Pour qui ? ex. Sam, ou Notre anniversaire"],
    "Day": ["Giorno","日","Día","Hari","Jour"],
    "Year (optional)": ["Anno (facoltativo)","年份（可不填）","Año (opcional)","Tahun (pilihan)","Année (facultatif)"],
    "Add": ["Aggiungi","添加","Añadir","Tambah","Ajouter"],
    "🗓️ Coming up": ["🗓️ In arrivo","🗓️ 即将到来","🗓️ Próximamente","🗓️ Akan datang","🗓️ À venir"],
    "Everyone in the group": ["Tutto il gruppo","小组全体","Todo el grupo","Semua dalam kumpulan","Tout le groupe"],
    "Join a group to send and receive greetings.": ["Entra in un gruppo per inviare e ricevere auguri.","加入小组后即可收发祝福。","Únete a un grupo para enviar y recibir felicitaciones.","Sertai kumpulan untuk menghantar dan menerima ucapan.","Rejoignez un groupe pour envoyer et recevoir des vœux."],
    "Join a group to share birthdays and anniversaries.": ["Entra in un gruppo per condividere compleanni e anniversari.","加入小组后即可分享生日和纪念日。","Únete a un grupo para compartir cumpleaños y aniversarios.","Sertai kumpulan untuk berkongsi hari lahir dan ulang tahun.","Rejoignez un groupe pour partager les anniversaires."],
    "Nothing yet. Greetings people send you will show here for two weeks.": ["Ancora niente. Gli auguri che ricevi restano qui per due settimane.","还没有祝福。别人发给你的祝福会在这里显示两周。","Aún no hay nada. Las felicitaciones que recibas se verán aquí dos semanas.","Belum ada. Ucapan yang dihantar kepada anda akan dipaparkan di sini selama dua minggu.","Rien pour l’instant. Les vœux reçus restent ici deux semaines."],
    "to {name}": ["a {name}","发给 {name}","para {name}","kepada {name}","à {name}"],
    "No birthdays or anniversaries yet. Add the first one below.": ["Ancora nessuna data. Aggiungi la prima qui sotto.","还没有生日或纪念日。在下面添加第一个吧。","Aún no hay fechas. Añade la primera abajo.","Belum ada tarikh. Tambah yang pertama di bawah.","Aucune date pour l’instant. Ajoutez la première ci-dessous."],
    "added by {name}": ["aggiunto da {name}","由 {name} 添加","añadido por {name}","ditambah oleh {name}","ajouté par {name}"],
    "you": ["te","你","ti","anda","vous"],
    "Remove": ["Rimuovi","删除","Quitar","Buang","Retirer"],
    "{n} days": ["{n} giorni","{n} 天","{n} días","{n} hari","{n} jours"],
    "now": ["ora","现在","ahora","sekarang","maintenant"],
    "tomorrow": ["domani","明天","mañana","esok","demain"],
    "in {n} days": ["tra {n} giorni","{n} 天后","en {n} días","{n} hari lagi","dans {n} jours"],
    "Nothing in the next year.": ["Niente nel prossimo anno.","未来一年内没有节日。","Nada en el próximo año.","Tiada apa-apa dalam setahun akan datang.","Rien dans l’année à venir."],
    "That is a lot of greetings for one day. Try again tomorrow.": ["Sono tanti auguri per un solo giorno. Riprova domani.","今天发送的祝福太多了，请明天再试。","Son muchas felicitaciones para un día. Inténtalo mañana.","Terlalu banyak ucapan untuk sehari. Cuba lagi esok.","Cela fait beaucoup de vœux pour un jour. Réessayez demain."],
    "That person is not in this group.": ["Quella persona non è in questo gruppo.","这个人不在这个小组里。","Esa persona no está en este grupo.","Orang itu tiada dalam kumpulan ini.","Cette personne n’est pas dans ce groupe."],
    "You have added the most days allowed for this group.": ["Hai aggiunto il numero massimo di date per questo gruppo.","这个小组添加的日子已达上限。","Has añadido el máximo de fechas para este grupo.","Anda telah mencapai had tarikh untuk kumpulan ini.","Vous avez atteint le nombre maximal de dates pour ce groupe."],
    "Check the message and the details, then try again.": ["Controlla il messaggio e i dati, poi riprova.","请检查内容后再试。","Revisa el mensaje y los datos e inténtalo de nuevo.","Semak mesej dan butiran, kemudian cuba lagi.","Vérifiez le message et les détails, puis réessayez."],
    "This needs a one-time database update. Ask the site owner to run the holidays SQL.": ["Serve un aggiornamento del database. Chiedi al proprietario del sito di eseguirlo.","需要更新一次数据库，请联系网站管理员。","Hace falta actualizar la base de datos una vez. Pídeselo al dueño del sitio.","Pangkalan data perlu dikemas kini sekali. Minta pemilik laman melakukannya.","La base de données doit être mise à jour. Demandez au propriétaire du site."],
    "That did not work. Try again in a moment.": ["Non ha funzionato. Riprova tra poco.","没有成功，请稍后再试。","No ha funcionado. Inténtalo en un momento.","Tidak berjaya. Cuba lagi sebentar.","Cela n’a pas marché. Réessayez dans un instant."],
    "Write a message or tap one of the suggestions.": ["Scrivi un messaggio o tocca un suggerimento.","写一句祝福，或点一个建议。","Escribe un mensaje o toca una sugerencia.","Tulis mesej atau ketik satu cadangan.","Écrivez un message ou touchez une suggestion."],
    "Sent! {name} will see it on their home page.": ["Inviato! {name} lo vedrà sulla pagina iniziale.","已发送！{name} 会在首页看到。","¡Enviado! {name} lo verá en su página de inicio.","Dihantar! {name} akan melihatnya di laman utama.","Envoyé ! {name} le verra sur sa page d’accueil."],
    "Sent! Your group will see it on their home page, and it is now in the group chat too.": ["Inviato! Il gruppo lo vedrà sulla pagina iniziale ed è anche nella chat.","已发送！组员会在首页看到，小组聊天里也有了。","¡Enviado! Tu grupo lo verá en la página de inicio y también está en el chat.","Dihantar! Kumpulan anda akan melihatnya di laman utama, dan ia juga ada dalam sembang.","Envoyé ! Le groupe le verra sur la page d’accueil et dans la discussion."],
    "Add a name, such as Sam or Our anniversary.": ["Aggiungi un nome, per esempio Sam.","请填写名称，例如：小明 或 我们的纪念日。","Añade un nombre, como Sam o Nuestro aniversario.","Tambah nama, seperti Sam atau Ulang tahun kami.","Ajoutez un nom, par exemple Sam."],
    "Enter the day of the month.": ["Inserisci il giorno del mese.","请填写日期（几号）。","Escribe el día del mes.","Masukkan hari dalam bulan.","Indiquez le jour du mois."],
    "That date does not exist.": ["Questa data non esiste.","这个日期不存在。","Esa fecha no existe.","Tarikh itu tidak wujud.","Cette date n’existe pas."],
    "Added. Everyone in the group will see it on the day.": ["Aggiunto. Il gruppo lo vedrà quel giorno.","已添加。到那天全组都会看到。","Añadido. Todo el grupo lo verá ese día.","Ditambah. Semua ahli akan melihatnya pada hari itu.","Ajouté. Tout le groupe le verra le jour venu."],
    "Christmas": ["Natale","圣诞节","Navidad","Krismas","Noël"],
    "New Year": ["Capodanno","新年","Año Nuevo","Tahun Baharu","Nouvel An"],
    "Lunar New Year": ["Capodanno lunare","春节","Año Nuevo Lunar","Tahun Baru Cina","Nouvel An lunaire"],
    "Valentine’s Day": ["San Valentino","情人节","San Valentín","Hari Kekasih","Saint-Valentin"],
    "Easter": ["Pasqua","复活节","Pascua","Easter","Pâques"],
    "Halloween": ["Halloween","万圣节","Halloween","Halloween","Halloween"],
    "Just because": ["Così, senza motivo","只是想你","Porque sí","Saja-saja","Juste comme ça"],
    "Happy Valentine’s Day": ["Buon San Valentino","情人节快乐","Feliz San Valentín","Selamat Hari Kekasih","Joyeuse Saint-Valentin"],
    "Happy Easter": ["Buona Pasqua","复活节快乐","Feliz Pascua","Selamat Hari Easter","Joyeuses Pâques"],
    "Happy Halloween": ["Buon Halloween","万圣节快乐","Feliz Halloween","Selamat Halloween","Joyeux Halloween"],
    "A day for the person beside you. Say the thing you usually just mean.": ["Un giorno per chi ti sta accanto. Di’ quello che di solito pensi soltanto.","属于身边那个人的一天。把平时只放在心里的话说出来。","Un día para quien tienes al lado. Di eso que normalmente solo piensas.","Hari untuk insan di sisi anda. Luahkan apa yang biasanya hanya terpendam.","Un jour pour la personne à vos côtés. Dites ce que vous pensez d’habitude tout bas."],
    "Spring, eggs and a long weekend. Happy Easter.": ["Primavera, uova e un lungo fine settimana. Buona Pasqua.","春天、彩蛋和长周末。复活节快乐。","Primavera, huevos y un fin de semana largo. Feliz Pascua.","Musim bunga, telur dan hujung minggu panjang. Selamat Hari Easter.","Le printemps, des œufs et un long week-end. Joyeuses Pâques."],
    "The night when the old year’s ghosts come out to play.": ["La notte in cui i fantasmi dell’anno vecchio escono a giocare.","旧年的幽灵出来玩耍的夜晚。","La noche en que los fantasmas del año viejo salen a jugar.","Malam apabila hantu tahun lama keluar bermain.","La nuit où les fantômes de l’année sortent jouer."],
    "The Twelve Days of Christmas": ["I dodici giorni di Natale","圣诞十二天","Los doce días de Navidad","Dua Belas Hari Krismas","Les douze jours de Noël"],
    "Lunar New Year: eve to Lantern Festival": ["Capodanno lunare: dalla vigilia alla Festa delle lanterne","春节：除夕到元宵节","Año Nuevo Lunar: de la víspera a la Fiesta de los Faroles","Tahun Baru Cina: malam raya hingga Chap Goh Meh","Nouvel An lunaire : du réveillon à la fête des lanternes"],
    "Christmas Eve": ["Vigilia di Natale","平安夜","Nochebuena","Malam Krismas","Réveillon de Noël"],
    "New Year’s Eve": ["Vigilia di Capodanno","除夕","Nochevieja","Malam Tahun Baru","Réveillon du Nouvel An"],
    "Day {n} of 12": ["Giorno {n} di 12","第 {n} 天（共 12 天）","Día {n} de 12","Hari {n} daripada 12","Jour {n} sur 12"],
    "Day {n} of 15": ["Giorno {n} di 15","第 {n} 天（共 15 天）","Día {n} de 15","Hari {n} daripada 15","Jour {n} sur 15"],
    "Light the tree": ["Accendi l’albero","点亮圣诞树","Ilumina el árbol","Nyalakan pokok","Illuminez le sapin"],
    "Light the firecrackers": ["Accendi i petardi","点燃鞭炮","Enciende los petardos","Nyalakan mercun","Allumez les pétards"],
    "{name} starts tomorrow": ["{name}: si inizia domani","{name}明天开始","{name} empieza mañana","{name} bermula esok","{name} commence demain"],
    "{name} starts in {n} days": ["{name}: si inizia tra {n} giorni","{name}还有 {n} 天开始","{name} empieza en {n} días","{name} bermula dalam {n} hari","{name} commence dans {n} jours"],
    "{name} begins on {date}. Peek at the plan.": ["{name} inizia il {date}. Dai un’occhiata al programma.","{name}从{date}开始。先看看安排吧。","{name} empieza el {date}. Echa un vistazo al plan.","{name} bermula pada {date}. Intai rancangannya.","{name} commence le {date}. Jetez un œil au programme."],
    "{name} is tomorrow": ["{name}: è domani","{name}就在明天","{name} es mañana","{name} esok","{name}, c’est demain"],
    "{name} is in {n} days": ["{name}: tra {n} giorni","距离{name}还有 {n} 天","{name} es en {n} días","{name} dalam {n} hari","{name}, c’est dans {n} jours"],
    "{date}. Get a greeting ready.": ["{date}. Prepara un augurio.","{date}。准备好祝福吧。","{date}. Ten lista una felicitación.","{date}. Sediakan ucapan.","{date}. Préparez vos vœux."],
    "Today is {name}": ["Oggi: {name}","今天是{name}","Hoy es {name}","Hari ini {name}","Aujourd’hui : {name}"],
    "Happy anniversary, {name}": ["Buon anniversario, {name}","纪念日快乐，{name}","Feliz aniversario, {name}","Selamat ulang tahun, {name}","Joyeux anniversaire de couple, {name}"],
    "Send a little message to make it feel special.": ["Manda un messaggino per renderlo speciale.","发一句话，让这一天更特别。","Envía un mensajito para hacerlo especial.","Hantar mesej ringkas supaya terasa istimewa.","Envoyez un petit mot pour marquer le coup."],
    "{name}’s birthday": ["Compleanno di {name}","{name}的生日","Cumpleaños de {name}","Hari lahir {name}","Anniversaire de {name}"],
    "{name} · 1 year": ["{name} · 1 anno","{name} · 1 周年","{name} · 1 año","{name} · 1 tahun","{name} · 1 an"],
    "{name} · {n} years": ["{name} · {n} anni","{name} · {n} 周年","{name} · {n} años","{name} · {n} tahun","{name} · {n} ans"],
    "{n}/{total} lit": ["{n}/{total} accesi","已点亮 {n}/{total}","{n}/{total} encendidos","{n}/{total} dinyalakan","{n}/{total} allumés"],
    "{n} of {total} lit": ["{n} su {total} accesi","已点亮 {n}/{total}","{n} de {total} encendidos","{n} daripada {total} dinyalakan","{n} sur {total} allumés"],
    "{name} special": ["Speciale {name}","{name}特辑","Especial de {name}","Istimewa {name}","Spécial {name}"],
    "How to start": ["Come iniziare","如何开始","Cómo empezar","Cara bermula","Pour commencer"],
    "Together": ["Insieme","一起体验","Juntos","Bersama","Ensemble"],
    "Ask each other": ["Chiedetevi a vicenda","互相问问","Pregúntense","Tanya satu sama lain","Demandez-vous"],
    "Today’s regular topic follows below.": ["Qui sotto c’è l’argomento di oggi.","下面是今天的常规话题。","Abajo está el tema normal de hoy.","Topik biasa hari ini ada di bawah.","Le sujet habituel du jour suit ci-dessous."],
    "Today’s regular pick follows below.": ["Qui sotto c’è la scelta di oggi.","下面是今天的常规推荐。","Abajo está la elección normal de hoy.","Pilihan biasa hari ini ada di bawah.","Le choix habituel du jour suit ci-dessous."],
    "Open the {name} journey": ["Apri il percorso: {name}","打开{name}之旅","Abrir el recorrido de {name}","Buka perjalanan {name}","Ouvrir le parcours {name}"],
    "{start} to {end}. Every day has its own topic, pick and question.": ["Dal {start} al {end}. Ogni giorno ha il suo argomento, la sua scelta e una domanda.","{start}至{end}。每天都有专属的话题、推荐和问题。","Del {start} al {end}. Cada día tiene su tema, su elección y su pregunta.","{start} hingga {end}. Setiap hari ada topik, pilihan dan soalan tersendiri.","Du {start} au {end}. Chaque jour a son sujet, son choix et sa question."],
    "Answer each day’s question to light another firecracker on the string.": ["Rispondi alla domanda del giorno per accendere un altro petardo.","回答每天的问题，点燃一串鞭炮中的又一个。","Responde la pregunta de cada día para encender otro petardo.","Jawab soalan setiap hari untuk menyalakan satu lagi mercun.","Répondez à la question du jour pour allumer un pétard de plus."],
    "Answer each day’s question to hang another ornament on the tree.": ["Rispondi alla domanda del giorno per appendere un’altra decorazione.","回答每天的问题，在树上挂一个装饰。","Responde la pregunta de cada día para colgar otro adorno.","Jawab soalan setiap hari untuk menggantung satu lagi hiasan.","Répondez à la question du jour pour accrocher une décoration de plus."],
    "🔥 {n}-day streak": ["🔥 {n} giorni di fila","🔥 连续 {n} 天","🔥 racha de {n} días","🔥 {n} hari berturut-turut","🔥 {n} jours d’affilée"],
    "Starts in 1 day": ["Inizia tra 1 giorno","1 天后开始","Empieza en 1 día","Bermula dalam 1 hari","Commence dans 1 jour"],
    "Starts in {n} days": ["Inizia tra {n} giorni","{n} 天后开始","Empieza en {n} días","Bermula dalam {n} hari","Commence dans {n} jours"],
    "The whole string is lit!": ["Tutti i petardi sono accesi!","整串鞭炮都点燃了！","¡Toda la ristra está encendida!","Semua mercun sudah dinyalakan!","Toute la guirlande est allumée !"],
    "Every ornament is hung!": ["Tutte le decorazioni sono appese!","所有装饰都挂好了！","¡Todos los adornos están colgados!","Semua hiasan sudah digantung!","Toutes les décorations sont accrochées !"],
    "You came back every day of {name}. Send a greeting to celebrate.": ["Sei tornato ogni giorno di {name}. Invia un augurio per festeggiare.","{name}期间你每天都回来了。发个祝福庆祝一下吧。","Has vuelto cada día de {name}. Envía una felicitación para celebrarlo.","Anda kembali setiap hari sepanjang {name}. Hantar ucapan untuk meraikannya.","Vous êtes revenu chaque jour de {name}. Envoyez des vœux pour fêter ça."],
    "Answer a day’s question to light its firecracker. Missed a day? You can still light it later.": ["Rispondi alla domanda per accendere il petardo del giorno. Ne hai saltato uno? Puoi accenderlo dopo.","回答当天的问题即可点燃鞭炮。错过了？以后还可以补。","Responde la pregunta para encender su petardo. ¿Te saltaste un día? Puedes hacerlo luego.","Jawab soalan hari itu untuk menyalakan mercunnya. Terlepas sehari? Boleh nyalakan kemudian.","Répondez à la question pour allumer son pétard. Un jour manqué ? Vous pouvez l’allumer plus tard."],
    "Answer a day’s question to hang its ornament. Missed a day? You can still add it later.": ["Rispondi alla domanda per appendere la decorazione. Ne hai saltato uno? Puoi aggiungerla dopo.","回答当天的问题即可挂上装饰。错过了？以后还可以补。","Responde la pregunta para colgar su adorno. ¿Te saltaste un día? Puedes añadirlo luego.","Jawab soalan hari itu untuk menggantung hiasannya. Terlepas sehari? Boleh tambah kemudian.","Répondez à la question pour accrocher sa décoration. Un jour manqué ? Vous pouvez l’ajouter plus tard."],
    "Eve": ["Vigilia","前夜","Víspera","Malam","Veille"],
    "Day {n}": ["Giorno {n}","第 {n} 天","Día {n}","Hari {n}","Jour {n}"],
    "Opens on {date}.": ["Si apre il {date}.","{date}开放。","Se abre el {date}.","Dibuka pada {date}.","Ouvre le {date}."],
    "Come back then for the topic, the pick and the question.": ["Torna allora per l’argomento, la scelta e la domanda.","到时候再来看话题、推荐和问题。","Vuelve entonces para ver el tema, la elección y la pregunta.","Datang semula untuk topik, pilihan dan soalan.","Revenez ce jour-là pour le sujet, le choix et la question."],
    "📚 Special topic": ["📚 Argomento speciale","📚 特别话题","📚 Tema especial","📚 Topik istimewa","📚 Sujet spécial"],
    "🎬 Special pick": ["🎬 Scelta speciale","🎬 特别推荐","🎬 Elección especial","🎬 Pilihan istimewa","🎬 Choix spécial"],
    "🔎 Festive word search": ["🔎 Cerca parole festivo","🔎 节日找单词","🔎 Sopa de letras festiva","🔎 Cari kata perayaan","🔎 Mots cachés de fête"],
    "Right!": ["Esatto!","答对了！","¡Correcto!","Betul!","Bravo !"],
    "Not quite.": ["Non proprio.","不太对。","No exactamente.","Belum tepat.","Pas tout à fait."],
    "(added late)": ["(aggiunto in ritardo)","（补答）","(añadido tarde)","(ditambah lewat)","(ajouté en retard)"],
    "All days": ["Tutti i giorni","全部日子","Todos los días","Semua hari","Tous les jours"],
    "lit": ["acceso","已点亮","encendido","dinyalakan","allumé"],
    "open": ["aperto","可作答","abierto","dibuka","ouvert"],
    "Loading…": ["Caricamento…","加载中…","Cargando…","Memuatkan…","Chargement…"],
    "Could not load the festive journey. Try again later.": ["Impossibile caricare il percorso. Riprova più tardi.","无法加载节日内容，请稍后再试。","No se pudo cargar el recorrido. Inténtalo más tarde.","Tidak dapat memuatkan perjalanan perayaan. Cuba lagi nanti.","Impossible de charger le parcours. Réessayez plus tard."],
    "{name} sent you a greeting": ["{name} ti ha mandato un augurio","{name} 给你发了祝福","{name} te ha enviado una felicitación","{name} menghantar ucapan kepada anda","{name} vous a envoyé des vœux"],
    "👤 Account": ["👤 Account","👤 账号","👤 Cuenta","👤 Akaun","👤 Compte"],
    "Open chat": ["Apri la chat","打开聊天","Abrir el chat","Buka sembang","Ouvrir la discussion"],
    "{name} is today": ["{name}: è oggi","{name}就是今天","{name} es hoy","{name} hari ini","{name}, c’est aujourd’hui"]
  };
  // ready-made greetings, by occasion: it, zh, es, ms, fr
  const QL = {
    'Christmas': [["Buon Natale! 🎄","Ti auguro un Natale sereno e felice","Grazie per quest’anno ❤️","Buon Natale, ti voglio bene"],["圣诞快乐！🎄","愿你有个温馨快乐的圣诞节","谢谢你这一年的陪伴 ❤️","圣诞快乐，我爱你"],["¡Feliz Navidad! 🎄","Que tengas una Navidad cálida y feliz","Gracias por este año ❤️","Feliz Navidad, te quiero"],["Selamat Hari Krismas! 🎄","Semoga Krismas anda ceria dan bahagia","Terima kasih untuk tahun ini ❤️","Selamat Krismas, saya sayang awak"],["Joyeux Noël ! 🎄","Je te souhaite un Noël doux et heureux","Merci pour cette année ❤️","Joyeux Noël, je t’aime"]],
    'New Year': [["Buon anno! 🎆","A un anno meraviglioso insieme","Cin cin a noi e a tutto ciò che verrà","Grazie per l’anno passato. Non vedo l’ora di questo"],["新年快乐！🎆","愿我们一起度过美好的一年","为我们和未来的一切干杯","谢谢你过去一年，期待新的一年"],["¡Feliz Año Nuevo! 🎆","Por un año maravilloso juntos","Brindo por nosotros y por lo que viene","Gracias por el año pasado. Con ganas de este"],["Selamat Tahun Baharu! 🎆","Untuk setahun yang indah bersama","Untuk kita dan semua yang mendatang","Terima kasih untuk tahun lepas. Tak sabar untuk tahun ini"],["Bonne année ! 🎆","À une merveilleuse année ensemble","À nous et à tout ce qui vient","Merci pour l’année passée. Vivement celle-ci"]],
    'Lunar New Year': [["Buon Capodanno lunare! 🧧","Gong xi fa cai! 恭喜发财","Ti auguro fortuna e salute","Che l’anno nuovo ti porti gioia"],["春节快乐！🧧","恭喜发财！","新年快乐，祝你身体健康、万事如意","阖家幸福！"],["¡Feliz Año Nuevo Lunar! 🧧","Gong xi fa cai! 恭喜发财","Te deseo suerte y buena salud","Que el año nuevo te traiga alegría"],["Selamat Tahun Baru Cina! 🧧","Gong xi fa cai! 恭喜发财","Semoga murah rezeki dan sihat selalu","Semoga tahun baharu penuh gembira"],["Bon Nouvel An lunaire ! 🧧","Gong xi fa cai ! 恭喜发财","Je te souhaite chance et santé","Que la nouvelle année t’apporte la joie"]],
    'Valentine’s Day': [["Buon San Valentino 💝","Sei ancora la parte più bella della mia giornata","Grazie di essere come sei"],["情人节快乐 💝","你依然是我每天最美好的部分","谢谢你做你自己"],["Feliz San Valentín 💝","Sigues siendo lo mejor de mi día","Gracias por ser tú"],["Selamat Hari Kekasih 💝","Awak masih bahagian terbaik hari saya","Terima kasih kerana menjadi diri awak"],["Joyeuse Saint-Valentin 💝","Toujours le meilleur moment de ma journée","Merci d’être toi"]],
    'Easter': [["Buona Pasqua! 🐣","Ti auguro un bel fine settimana di primavera"],["复活节快乐！🐣","祝你有个美好的春日周末"],["¡Feliz Pascua! 🐣","Que tengas un bonito fin de semana de primavera"],["Selamat Hari Easter! 🐣","Semoga hujung minggu anda indah"],["Joyeuses Pâques ! 🐣","Je te souhaite un beau week-end de printemps"]],
    'Halloween': [["Buon Halloween! 🎃","Passa una serata paurosa e divertente"],["万圣节快乐！🎃","祝你有个又惊又喜的夜晚"],["¡Feliz Halloween! 🎃","Que tengas una noche terrorífica y divertida"],["Selamat Halloween! 🎃","Selamat menikmati malam yang seram dan seronok"],["Joyeux Halloween ! 🎃","Passe une soirée effrayante et amusante"]],
    'Birthday': [["Buon compleanno! 🎂","Spero che la tua giornata sia splendida","Un altro anno di te. Che bello averti qui"],["生日快乐！🎂","希望你今天过得开心","又长一岁啦，有你真好"],["¡Feliz cumpleaños! 🎂","Espero que tengas un día estupendo","Otro año contigo. Qué alegría que estés"],["Selamat hari lahir! 🎂","Semoga hari anda indah","Setahun lagi bersama awak. Gembira awak ada"],["Joyeux anniversaire ! 🎂","J’espère que ta journée sera belle","Une année de plus avec toi. Heureux que tu sois là"]],
    'Anniversary': [["Buon anniversario ❤️","Grazie per ogni giorno con te","A tanti altri anni insieme"],["纪念日快乐 ❤️","谢谢你陪我的每一天","愿我们还有很多很多年"],["Feliz aniversario ❤️","Gracias por cada día contigo","Por muchos años más"],["Selamat ulang tahun perkahwinan ❤️","Terima kasih untuk setiap hari bersama awak","Semoga kekal bertahun-tahun lagi"],["Joyeux anniversaire à nous ❤️","Merci pour chaque jour avec toi","À de nombreuses années encore"]],
    'Just because': [["Ti penso","Spero tu abbia una bella giornata","Grazie di essere come sei"],["想你了","希望你今天愉快","谢谢你做你自己"],["Pensando en ti","Espero que tengas un buen día","Gracias por ser tú"],["Teringatkan awak","Semoga hari awak indah","Terima kasih kerana menjadi diri awak"],["Je pense à toi","Je te souhaite une belle journée","Merci d’être toi"]]
  };
  const LANGS = ['it', 'zh', 'es', 'ms', 'fr'];
  function li() { const I = window.TogetherI18n; return I ? LANGS.indexOf(I.lang) : -1; }
  function tr(s, vars) {
    const i = li(), row = L[s];
    let out = row && i >= 0 ? row[i] : s;
    if (vars) Object.keys(vars).forEach(k => { out = out.split('{' + k + '}').join(vars[k]); });
    return out;
  }
  function quickFor(occ) { const i = li(); return (i >= 0 && QL[occ] ? QL[occ][i] : QUICK[occ]) || []; }
  // fills every element marked data-hol (text) or data-hol-ph (placeholder); the English wording is the key
  function localize() {
    document.querySelectorAll('[data-hol]').forEach(el => { el.textContent = tr(el.getAttribute('data-hol')); });
    document.querySelectorAll('[data-hol-ph]').forEach(el => { el.placeholder = tr(el.getAttribute('data-hol-ph')); });
  }

  // eve of Lunar New Year (the 5th of Feb 2027 is the eve of New Year's Day on the 6th)
  const CNY_EVE = { 2027: [2, 5], 2028: [1, 25], 2029: [2, 12], 2030: [2, 2], 2031: [1, 22] };

  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return dn(y, mo, da);
  }

  // ---- themes ----
  const THEMES = {
    xmas: { bg: 'linear-gradient(160deg,#0f3326 0%,#1f4d3a 55%,#3a1f1f 100%)', b1: '#1f4d3a', b2: '#2f7a54', ink: '#f4f7f5', acc: '#f2c94c', font: 'Fraunces', pat: 'stars', glyph: '🎄', decor: ['❄', '❅', '✦', '❄'], mode: 'fall' },
    cny: { bg: 'linear-gradient(160deg,#4a0b09 0%,#a8231b 55%,#5e1410 100%)', b1: '#8e1913', b2: '#c0392b', ink: '#fbe9b0', acc: '#f2c94c', font: 'Shippori Mincho', pat: 'rings', glyph: '🏮', decor: ['✦', '🏮', '✨', '🧧'], mode: 'fall' },
    valentine: { bg: 'linear-gradient(160deg,#4a1030 0%,#a02a5e 60%,#5c1a3a 100%)', b1: '#8a2252', b2: '#c24578', ink: '#fff0f5', acc: '#ffc2d6', font: 'Playfair Display', pat: 'dots', glyph: '💝', decor: ['💗', '✿', '💕'], mode: 'rise' },
    easter: { bg: 'linear-gradient(160deg,#1f3b4d 0%,#3f7a6e 60%,#6a5a8a 100%)', b1: '#3f7a6e', b2: '#6a9a8e', ink: '#fffdf2', acc: '#ffe08a', font: 'Fredoka', pat: 'dots', glyph: '🐣', decor: ['🌸', '🥚', '🌷'], mode: 'fall' },
    halloween: { bg: 'linear-gradient(160deg,#150d26 0%,#3b1a4a 55%,#6a3008 100%)', b1: '#3b1a4a', b2: '#6a3008', ink: '#ffe9c8', acc: '#ff9f1c', font: 'Uncial Antiqua', pat: 'cross', glyph: '🎃', decor: ['🦇', '🎃', '✦'], mode: 'fall' },
    party: { bg: 'linear-gradient(160deg,#2b1a4a 0%,#7a2d7a 55%,#c0457a 100%)', b1: '#6a2a8a', b2: '#c0457a', ink: '#fff4fb', acc: '#ffd166', font: 'Righteous', pat: 'dots', glyph: '🎂', decor: ['🎈', '✨', '🎉', '💖'], mode: 'rise' }
  };

  const SINGLE = [
    { id: 'valentine', name: 'Valentine’s Day', emoji: '💝', theme: 'valentine', date: y => dn(y, 2, 14), line: 'A day for the person beside you. Say the thing you usually just mean.', occ: 'Valentine’s Day' },
    { id: 'easter', name: 'Easter', emoji: '🐣', theme: 'easter', date: y => easter(y), line: 'Spring, eggs and a long weekend. Happy Easter.', occ: 'Easter' },
    { id: 'halloween', name: 'Halloween', emoji: '🎃', theme: 'halloween', date: y => dn(y, 10, 31), line: 'The night when the old year’s ghosts come out to play.', occ: 'Halloween' }
  ];

  const META = {
    xmas: { name: 'The Twelve Days of Christmas', short: 'Christmas', emoji: '🎄', theme: 'xmas', occ: 'Christmas', gameName: 'Light the tree',
      label: i => i === 0 ? 'Christmas Eve' : 'Day ' + i + ' of 12', last: 12 },
    cny: { name: 'Lunar New Year: eve to Lantern Festival', short: 'Lunar New Year', emoji: '🧨', theme: 'cny', occ: 'Lunar New Year', gameName: 'Light the firecrackers',
      label: i => i === 0 ? 'New Year’s Eve' : 'Day ' + i + ' of 15', last: 15 }
  };

  function journeysAround(n) {
    const y = ymd(n).y, out = [];
    for (let yy = y - 1; yy <= y + 1; yy++) {
      out.push({ type: 'xmas', id: 'xmas' + yy, year: yy, start: dn(yy, 12, 24), len: 13 });
      if (CNY_EVE[yy]) out.push({ type: 'cny', id: 'cny' + yy, year: yy, start: dn(yy, CNY_EVE[yy][0], CNY_EVE[yy][1]), len: 16 });
    }
    return out.sort((a, b) => a.start - b.start);
  }
  function journeyById(id) { return journeysAround(today()).concat(journeysAround(today() + 366)).find(j => j.id === id) || null; }

  // ---- content (fetched once) ----
  let contentP = null;
  function content() {
    if (!contentP) contentP = fetch('holiday-content.json').then(r => r.json()).catch(() => ({}));
    return contentP;
  }

  // ---- journey progress (on this device) ----
  function readJ() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function stateOf(j) { return readJ()[j.id] || {}; }
  function complete(j, i, right, late) {
    const a = readJ(); a[j.id] = a[j.id] || {};
    if (!a[j.id][i]) a[j.id][i] = { right: !!right, late: !!late };
    try { localStorage.setItem(LS, JSON.stringify(a)); } catch (e) {}
  }
  function stats(j) {
    const st = stateOf(j), t = today();
    let lit = 0; for (let i = 0; i < j.len; i++) if (st[i]) lit++;
    const cur = Math.min(j.len - 1, Math.max(-1, t - j.start));
    let streak = 0;
    for (let i = cur; i >= 0; i--) { if (st[i] && !st[i].late) streak++; else if (i === cur) continue; else break; }
    return { lit, streak, cur, total: j.len, all: lit === j.len };
  }

  // ---- birthdays and anniversaries (from the groups; cached on this device) ----
  function specials() { try { return (JSON.parse(localStorage.getItem(SPK) || '{}').rows) || []; } catch (e) { return []; } }
  function nextOccurrence(r, from) {
    const y = ymd(from).y;
    for (let yy = y; yy <= y + 1; yy++) { const n = dn(yy, r.month, r.day); if (n >= from) return n; }
    return null;
  }
  function specialLabel(r, n) {
    const yrs = r.year ? ymd(n).y - r.year : 0;
    if (r.kind === 'birthday') return tr('{name}’s birthday', { name: r.label }) + (yrs > 0 ? ' (' + yrs + ')' : '');
    return yrs > 0 ? tr(yrs === 1 ? '{name} · 1 year' : '{name} · {n} years', { name: r.label, n: yrs }) : r.label;
  }
  function refreshSpecials(force) {
    const C = window.TogetherCloud;
    if (!C || !C.configured) return Promise.resolve(specials());
    let c = {}; try { c = JSON.parse(localStorage.getItem(SPK) || '{}'); } catch (e) {}
    if (!force && c.t && Date.now() - c.t < 6 * 3600 * 1000) return Promise.resolve(c.rows || []);
    return C.myGroups().then(gs => {
      const codes = (gs || []).map(g => g.code);
      if (!codes.length) return [];
      return C.groupSpecialDays(codes);
    }).then(rows => {
      rows = rows || [];
      try { localStorage.setItem(SPK, JSON.stringify({ t: Date.now(), rows })); } catch (e) {}
      return rows;
    }).catch(() => specials());
  }

  // ---- what is happening today? ----
  function events(from, to) {
    const out = [];
    journeysAround(from).forEach(j => { if (j.start + j.len > from && j.start <= to) out.push({ kind: 'journey', j, start: j.start, end: j.start + j.len - 1, meta: META[j.type] }); });
    for (let y = ymd(from).y; y <= ymd(to).y; y++) SINGLE.forEach(h => { const n = h.date(y); if (n >= from && n <= to) out.push({ kind: 'day', h, start: n, end: n }); });
    specials().forEach(r => { const n = nextOccurrence(r, from); if (n !== null && n <= to) out.push({ kind: 'special', r, start: n, end: n }); });
    return out.sort((a, b) => a.start - b.start);
  }

  function current() {
    const t = today(), ev = events(t, t + 14);
    const live = ev.filter(e => e.start <= t && e.end >= t);
    const j = live.find(e => e.kind === 'journey');
    if (j) { const i = t - j.j.start; return { mode: 'day', e: j, theme: j.meta.theme, index: i, emoji: j.meta.emoji }; }
    const sp = live.find(e => e.kind === 'special');
    if (sp) return { mode: 'day', e: sp, theme: 'party', emoji: sp.r.kind === 'birthday' ? '🎂' : '💞' };
    const hd = live.find(e => e.kind === 'day');
    if (hd) return { mode: 'day', e: hd, theme: hd.h.theme, emoji: hd.h.emoji };
    const next = ev.filter(e => e.start > t)[0];
    if (next) return { mode: 'soon', e: next, days: next.start - t };
    return null;
  }

  // ---- theme and decoration ----
  function applyThemeVars(name) {
    const th = THEMES[name]; if (!th) return;
    const s = document.documentElement.style;
    s.setProperty('--hol-bg', th.bg); s.setProperty('--hol-b1', th.b1); s.setProperty('--hol-b2', th.b2);
    s.setProperty('--hol-ink', th.ink); s.setProperty('--hol-acc', th.acc);
    document.documentElement.classList.add('hol', 'hol-' + name);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('holdecor')) return;
    const d = document.createElement('div'); d.id = 'holdecor'; d.className = 'holdecor ' + th.mode; d.setAttribute('aria-hidden', 'true');
    const n = window.innerWidth < 600 ? 12 : 22;
    for (let i = 0; i < n; i++) {
      const sp = document.createElement('span');
      sp.textContent = th.decor[i % th.decor.length];
      sp.style.left = (Math.random() * 100).toFixed(1) + '%';
      sp.style.fontSize = (12 + Math.random() * 16).toFixed(0) + 'px';
      sp.style.animationDuration = (9 + Math.random() * 12).toFixed(1) + 's';
      sp.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
      d.appendChild(sp);
    }
    document.body.appendChild(d);
  }

  function describe(cur, cont) {
    // returns { title, line, href, emoji } for the banner
    if (!cur) return null;
    if (cur.mode === 'soon') {
      const e = cur.e, d = cur.days;
      const is = name => tr(d === 1 ? '{name} is tomorrow' : '{name} is in {n} days', { name, n: d });
      const ready = tr('{date}. Get a greeting ready.', { date: fmt(e.start) });
      if (e.kind === 'journey') return { emoji: e.meta.emoji, title: tr(d === 1 ? '{name} starts tomorrow' : '{name} starts in {n} days', { name: tr(e.meta.short), n: d }), line: tr('{name} begins on {date}. Peek at the plan.', { name: tr(e.meta.name), date: fmt(e.start) }), href: 'season.html?j=' + e.j.id };
      if (e.kind === 'day') return { emoji: e.h.emoji, title: is(tr(e.h.name)), line: ready, href: 'celebrate.html?o=' + encodeURIComponent(e.h.occ) };
      return { emoji: e.r.kind === 'birthday' ? '🎂' : '💞', title: is(specialLabel(e.r, e.start)), line: ready, href: 'celebrate.html?o=' + encodeURIComponent(e.r.kind === 'birthday' ? 'Birthday' : 'Anniversary') };
    }
    const e = cur.e;
    if (e.kind === 'journey') {
      const entry = cont && cont[e.j.type] && cont[e.j.type][cur.index];
      const st = stats(e.j);
      return { emoji: entry && entry.emoji || e.meta.emoji, title: label(e.meta, cur.index) + (entry ? ' · ' + entry.name : ''), line: (entry && entry.line) || tr(e.meta.name), href: 'season.html?j=' + e.j.id, tail: tr('{n}/{total} lit', { n: st.lit, total: e.j.len }) };
    }
    if (e.kind === 'day') return { emoji: e.h.emoji, title: tr('Happy ' + e.h.name), line: tr(e.h.line), href: 'celebrate.html?o=' + encodeURIComponent(e.h.occ) };
    return { emoji: cur.emoji, title: tr(e.r.kind === 'birthday' ? 'Today is {name}' : 'Happy anniversary, {name}', { name: specialLabel(e.r, e.start) }), line: tr('Send a little message to make it feel special.'), href: 'celebrate.html?o=' + encodeURIComponent(e.r.kind === 'birthday' ? 'Birthday' : 'Anniversary') };
  }

  function banner(cur, cont) {
    if (document.body.hasAttribute('data-nobanner')) return;
    const old = document.getElementById('holbanner'); if (old) old.remove();
    const b = describe(cur, cont); if (!b) return;
    const main = document.querySelector('main'); if (!main) return;
    const a = document.createElement('a'); a.id = 'holbanner'; a.className = 'holbanner' + (cur.mode === 'soon' ? ' soon' : ''); a.href = b.href;
    a.innerHTML = '<span class="hbe">' + esc(b.emoji) + '</span><span class="hbt"><b>' + esc(b.title) + '</b><small>' + esc(b.line) + '</small></span>' +
      (b.tail ? '<span class="hbn">' + esc(b.tail) + '</span>' : '') + '<span class="hba">→</span>';
    main.insertBefore(a, main.firstChild);
  }

  function label(meta, i) { return i === 0 ? tr(meta.label(0)) : tr('Day {n} of ' + meta.last, { n: i }); }

  function boot() {
    localize();
    let cur = current();
    if (cur && cur.mode === 'day') applyThemeVars(cur.theme);
    content().then(c => { banner(cur, c); });
    refreshSpecials(false).then(() => {
      const again = current();
      if (JSON.stringify(again && again.e && again.e.start) !== JSON.stringify(cur && cur.e && cur.e.start) || (again && again.mode) !== (cur && cur.mode)) {
        cur = again; if (cur && cur.mode === 'day') applyThemeVars(cur.theme);
        content().then(c => banner(cur, c));
      }
    });
  }

  // ---- holiday special on the topic and pick pages ----
  function entryFor(day) {
    const j = journeysAround(day).find(x => day >= x.start && day < x.start + x.len);
    return j ? { j, i: day - j.start, meta: META[j.type] } : null;
  }
  function renderSpecial(kind, day, el) {
    if (!el) return;
    const f = entryFor(day);
    if (!f) { el.innerHTML = ''; return; }
    content().then(c => {
      const ent = c[f.j.type] && c[f.j.type][f.i];
      const x = ent && (kind === 'k' ? ent.topic : ent.pick);
      if (!x) { el.innerHTML = ''; return; }
      const th = THEMES[f.meta.theme];
      let h = '<div class="hero" id="holhero"><div class="glyph">' + th.glyph + '</div>' +
        '<div class="tag" style="color:' + th.acc + '">' + esc(tr('{name} special', { name: tr(f.meta.short) })) + ' · ' + esc(label(f.meta, f.i)) + (kind === 'e' && x.medium ? ' · ' + esc(x.medium) : '') + '</div>' +
        '<h1 style="font-family:\'' + th.font + '\',serif">' + T.inline(x.title) + '</h1><p class="hook">' + T.inline(x.hook) + '</p></div>' +
        '<div class="paper">' + x.body.map(p => '<p>' + T.inline(p) + '</p>').join('') + '</div>';
      if (kind === 'e') h += '<div class="box"><h2>' + esc(tr('How to start')) + '</h2><p>' + T.inline(x.start) + '</p></div><div class="box"><h2>' + esc(tr('Together')) + '</h2><p>' + T.inline(x.together) + '</p></div>';
      else h += '<div class="box ask" style="--accent:' + th.acc + '"><h2>' + esc(tr('Ask each other')) + '</h2><p>' + T.inline(x.ask) + '</p></div>';
      h += '<p class="holdiv">' + esc(tr(kind === 'k' ? 'Today’s regular topic follows below.' : 'Today’s regular pick follows below.')) + ' <a href="season.html?j=' + f.j.id + '">' + esc(tr('Open the {name} journey', { name: tr(f.meta.short) })) + '</a></p>';
      el.innerHTML = h;
      T.applyTheme(document.getElementById('holhero'), th);
    });
  }

  // ---- greetings ----
  const OCC = ['Christmas', 'New Year', 'Lunar New Year', 'Valentine’s Day', 'Easter', 'Halloween', 'Birthday', 'Anniversary', 'Just because'];
  const QUICK = {
    'Christmas': ['Merry Christmas! 🎄', 'Wishing you a cosy, happy Christmas', 'Thank you for this year ❤️', 'Merry Christmas, I love you'],
    'New Year': ['Happy New Year! 🎆', 'Here’s to a wonderful year together', 'Cheers to us and to everything ahead', 'Thank you for last year. Excited for this one'],
    'Lunar New Year': ['Happy Lunar New Year! 🧧', 'Gong xi fa cai! 恭喜发财', '新年快乐! Wishing you luck and good health', 'Chúc mừng năm mới!', '새해 복 많이 받으세요!'],
    'Valentine’s Day': ['Happy Valentine’s Day 💝', 'Still the best part of my day', 'Thank you for being you'],
    'Easter': ['Happy Easter! 🐣', 'Wishing you a lovely spring weekend'],
    'Halloween': ['Happy Halloween! 🎃', 'Have a spooky, fun night'],
    'Birthday': ['Happy birthday! 🎂', 'Hope your day is wonderful', 'Another year of you. So glad you are here'],
    'Anniversary': ['Happy anniversary ❤️', 'Thank you for every day with you', 'Here’s to many more years'],
    'Just because': ['Thinking of you', 'Hope you have a lovely day', 'Thank you for being you']
  };
  function defaultOccasion() {
    const c = current();
    if (!c) return 'Just because';
    if (c.e.kind === 'journey') { const t = today(), d = ymd(t); if (c.e.j.type === 'xmas') return (d.m === 12 && d.d >= 31) || (d.m === 1 && d.d <= 2) ? 'New Year' : 'Christmas'; return 'Lunar New Year'; }
    if (c.e.kind === 'day') return c.e.h.occ;
    if (c.e.kind === 'special') return c.e.r.kind === 'birthday' ? 'Birthday' : 'Anniversary';
    return 'Just because';
  }

  function shuffle(arr, seed) {
    const a = arr.slice(); let s = seed >>> 0;
    const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); const x = a[i]; a[i] = a[k]; a[k] = x; }
    return a;
  }

  window.TogetherHol = { THEMES, META, SINGLE, OCC, QUICK, journeysAround, journeyById, content, stateOf, complete, stats, current, events,
    describe, defaultOccasion, tr, quickFor, localize, label, renderSpecial, entryFor, specials, refreshSpecials, nextOccurrence, specialLabel, applyThemeVars, shuffle, dn, ymd, fmt, today, rerun: boot };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('langchange', boot);
})();
