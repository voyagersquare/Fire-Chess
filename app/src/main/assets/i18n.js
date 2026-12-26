// 12-language localization module ported from Chess-M2 (hr, en, sr, de, fr, it, es, ru, cs, pl, hi, zh)
(function () {
  'use strict';

  const LANGS = [
    ['en', 'English'],
    ['hr', 'Hrvatski'],
    ['sr', 'Српски (ћирилица)'],
    ['de', 'Deutsch'],
    ['fr', 'Français'],
    ['it', 'Italiano'],
    ['es', 'Español'],
    ['ru', 'Русский'],
    ['cs', 'Čeština'],
    ['pl', 'Polski'],
    ['hi', 'हिन्दी (Hindi)'],
    ['zh', '中文 (Chinese)']
  ];

  const T = {
    nav_home:     { en:'Home', hr:'Početna', sr:'Почетна', de:'Start', fr:'Accueil', it:'Home', es:'Inicio', ru:'Главная', cs:'Domů', pl:'Start', hi:'होम', zh:'主页' },
    nav_play:     { en:'Play', hr:'Igraj', sr:'Играј', de:'Spielen', fr:'Jouer', it:'Gioca', es:'Jugar', ru:'Играть', cs:'Hrát', pl:'Graj', hi:'खेलें', zh:'对弈' },
    nav_puzzles:  { en:'Puzzles', hr:'Zagonetke', sr:'Загонетке', de:'Rätsel', fr:'Puzzles', it:'Puzzle', es:'Puzzles', ru:'Задачи', cs:'Úlohy', pl:'Zadania', hi:'पहेलियाँ', zh:'谜题' },
    nav_learn:    { en:'Learn', hr:'Učenje', sr:'Учење', de:'Lernen', fr:'Apprendre', it:'Impara', es:'Aprender', ru:'Учёба', cs:'Učení', pl:'Nauka', hi:'सीखें', zh:'学习' },
    nav_profile:  { en:'Profile', hr:'Profil', sr:'Профил', de:'Profil', fr:'Profil', it:'Profilo', es:'Perfil', ru:'Профиль', cs:'Profil', pl:'Profil', hi:'प्रोफ़ाइल', zh:'资料' },
    new_game:     { en:'New Game', hr:'Nova partija', sr:'Нова партија', de:'Neue Partie', fr:'Nouvelle partie', it:'Nuova partita', es:'Nueva partida', ru:'Новая партия', cs:'Nová partie', pl:'Nowa partia', hi:'नया गेम', zh:'新对局' },
    start_game:   { en:'Start Game', hr:'Započni partiju', sr:'Започни партију', de:'Spiel starten', fr:'Démarrer', it:'Inizia', es:'Iniciar', ru:'Начать игру', cs:'Začít hru', pl:'Rozpocznij', hi:'गेम शुरू करें', zh:'开始对局' },
    resign:       { en:'Resign', hr:'Predaj', sr:'Предај', de:'Aufgeben', fr:'Abandon', it:'Abbandona', es:'Rendirse', ru:'Сдаться', cs:'Vzdát se', pl:'Poddaj się', hi:'हार मानें', zh:'认输' },
    offer_draw:   { en:'Offer Draw', hr:'Remi', sr:'Реми', de:'Remis', fr:'Nulle', it:'Patta', es:'Tablas', ru:'Ничья', cs:'Remíza', pl:'Remis', hi:'ड्रॉ', zh:'求和' },
    flip_board:   { en:'Flip Board', hr:'Okreni', sr:'Окрени', de:'Drehen', fr:'Pivoter', it:'Ruota', es:'Girar', ru:'Повернуть', cs:'Otočit', pl:'Obróć', hi:'पलटें', zh:'翻转' },
    settings:     { en:'Settings', hr:'Postavke', sr:'Подешавања', de:'Einstellungen', fr:'Réglages', it:'Impostazioni', es:'Ajustes', ru:'Настройки', cs:'Nastavení', pl:'Ustawienia', hi:'सेटिंग्स', zh:'设置' },
    white:        { en:'White', hr:'Bijeli', sr:'Бели', de:'Weiß', fr:'Blancs', it:'Bianco', es:'Blancas', ru:'Белые', cs:'Bílý', pl:'Białe', hi:'सफेद', zh:'白方' },
    black:        { en:'Black', hr:'Crni', sr:'Црни', de:'Schwarz', fr:'Noirs', it:'Nero', es:'Negras', ru:'Чёрные', cs:'Černý', pl:'Czarne', hi:'काला', zh:'黑方' },
    daily_puzzle: { en:'Daily Puzzle', hr:'Dnevna zagonetka', sr:'Дневна загонетка', de:'Tagesrätsel', fr:'Puzzle du jour', it:'Puzzle del giorno', es:'Puzzle diario', ru:'Задача дня', cs:'Denní úloha', pl:'Zadanie dnia', hi:'दैनिक पहेली', zh:'每日谜题' },
    play_chess:   { en:'Play Chess', hr:'Igraj šah', sr:'Играј шах', de:'Schach spielen', fr:'Jouer aux échecs', it:'Gioca a scacchi', es:'Jugar ajedrez', ru:'Играть в шахматы', cs:'Hrát šachy', pl:'Graj w szachy', hi:'शतरंज खेलें', zh:'开始下棋' },
    recent_stats: { en:'Recent Stats', hr:'Statistika', sr:'Статистика', de:'Statistik', fr:'Stats', it:'Statistiche', es:'Estadísticas', ru:'Статистика', cs:'Statistiky', pl:'Statystyki', hi:'आंकड़े', zh:'近期统计' },
    tournaments:  { en:'Live Tournaments', hr:'Turniri i partije', sr:'Турнири и партије', de:'Turniere', fr:'Tournois', it:'Tornei', es:'Torneos', ru:'Турниры', cs:'Turnaje', pl:'Turnieje', hi:'टूर्नामेंट', zh:'赛事与名局' },
    board_vision: { en:'Board Vision', hr:'Vid ploče', sr:'Вид табле', de:'Brettblick', fr:'Vision', it:'Visione', es:'Visión', ru:'Видение доски', cs:'Vidění šach.', pl:'Wizja szach.', hi:'बोर्ड विज़न', zh:'棋盘坐标' },
    famous_games: { en:'Famous Games', hr:'Slavne partije', sr:'Славне партије', de:'Berühmte Partien', fr:'Parties célèbres', it:'Partite famose', es:'Partidas famosas', ru:'Знаменитые партии', cs:'Slavné partie', pl:'Sławne partie', hi:'प्रसिद्ध खेल', zh:'经典名局' },
    saved_buffer: { en:'Saved Buffer', hr:'Spremljeni međuspremnik', sr:'Сачувани бафер', de:'Puffer', fr:'Mémoire', it:'Archivio', es:'Portapapeles', ru:'Буфер', cs:'Schránka', pl:'Schowek', hi:'बफ़र', zh:'暂存库' },
    retry_mistakes: { en:'Retry Mistakes', hr:'Ispravi greške', sr:'Исправи грешке', de:'Fehler üben', fr:'Rejouer erreurs', it:'Ripeti errori', es:'Reintentar errores', ru:'Ошибки', cs:'Opravit chyby', pl:'Popraw błędy', hi:'गलतियाँ सुधारें', zh:'重做错题' },
    key_moments:  { en:'Key Moments', hr:'Ključni potezi', sr:'Кључни потези', de:'Schlüsselmomente', fr:'Moments clés', it:'Momenti chiave', es:'Momentos clave', ru:'Ключевые', cs:'Klíčové momenty', pl:'Kluczowe', hi:'मुख्य क्षण', zh:'关键时刻' },
    next_game:    { en:'Next Game', hr:'Nova igra', sr:'Следећа игра', de:'Nächstes Spiel', fr:'Suivante', it:'Prossima', es:'Siguiente', ru:'Следующая', cs:'Další hra', pl:'Następna', hi:'अगला गेम', zh:'下一局' },
    settings_title: { en:'Settings & Customization', hr:'Postavke i izgled', sr:'Подешавања и изглед', de:'Einstellungen & Design', fr:'Réglages & Thèmes', it:'Impostazioni e temi', es:'Ajustes y temas', ru:'Настройки и темы', cs:'Nastavení a vzhled', pl:'Ustawienia i wygląd', hi:'सेटिंग्स व थीम', zh:'设置与主题' },
    profile_title: { en:'Profile & Stats', hr:'Profil i statistika', sr:'Профил и статистика', de:'Profil & Statistik', fr:'Profil & Stats', it:'Profilo e stats', es:'Perfil y stats', ru:'Профиль и статистика', cs:'Profil a statistiky', pl:'Profil i statystyki', hi:'प्रोफ़ाइल और आंकड़े', zh:'资料与统计' }
  };

  window.FC_LANGS = LANGS;
  window.fcTr = function (key, lang) {
    const row = T[key];
    if (!row) return key;
    return row[lang] || row.en || key;
  };

  window.applyI18n = function (lang) {
    const tr = (k) => window.fcTr(k, lang);
    const set = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    document.querySelectorAll('.nav-item').forEach(btn => {
      const t = btn.dataset.t;
      const svg = btn.querySelector('svg');
      const label = tr('nav_' + t);
      if (svg && label) btn.innerHTML = svg.outerHTML + label;
    });
    set('#screen-play .topbar-title', tr('new_game'));
    set('#screen-puzzles .topbar-title', tr('nav_puzzles'));
    set('#screen-profile .topbar-title', tr('profile_title'));
    set('#screen-settings .topbar-title', tr('settings_title'));
    set('#i18n-play-chess', tr('play_chess'));
    set('#i18n-daily-puzzle', tr('daily_puzzle'));
    set('#i18n-recent-stats', tr('recent_stats'));
    set('#i18n-tournaments', tr('tournaments'));
    set('#i18n-start-btn-txt', tr('start_game'));
    set('#i18n-resign-txt', tr('resign'));
    set('#i18n-draw-txt', tr('offer_draw'));
    set('#i18n-flip-txt', tr('flip_board'));
    set('#i18n-settings-txt', tr('settings'));
    set('#i18n-rv-retry', tr('retry_mistakes'));
    set('#i18n-rv-key', tr('key_moments'));
    set('#i18n-rv-next', tr('next_game'));
    set('#i18n-vision-title', tr('board_vision'));
    set('#i18n-famous-tab', tr('famous_games'));
    set('#i18n-buffer-title', tr('saved_buffer'));
  };
})();
