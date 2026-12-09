/*
  CLUTCH data snapshot. Player table stats are from HLTV's All time / Both versions
  filter (minimum 297 maps), viewed 08.12.2026. Historical honours are from Pley.gg
  career ranking, numbers current through 28.10.2026. This is not a live API feed.
*/
window.CLUTCH_DATA = {
  players: [
    { name:'ZywOo', real:'Mathieu Herbaut', country:'🇫🇷', team:'Vitality', role:'awper', roleLabel:'AWPer / Star', maps:1760, rounds:43790, diff:10593, kd:1.40, rating:1.27, initials:'Z', color:'violet', bio:'Французский игрок Team Vitality. Четырёхкратный игрок года HLTV по историческому рейтингу Pley.gg; три Major и 34 медали MVP в срезе на 28.10.2026.', hltv:'https://www.hltv.org/player/11893/zywoo' },
    { name:'donk', real:'Danil Kryshkovets', country:'🇷🇺', team:'Team Spirit', role:'entry', roleLabel:'Entry / Star', maps:857, rounds:20066, diff:3988, kd:1.30, rating:1.26, initials:'D', color:'orange', bio:'Игрок Team Spirit, известный агрессивным стилем и высоким индивидуальным влиянием. В 2024 году занимал первое место в HLTV Top 20.', hltv:'https://www.hltv.org/player/21167/donk' },
    { name:'s1mple', real:'Oleksandr Kostyliev', country:'🇺🇦', team:'BC.Game', role:'awper', roleLabel:'AWPer', maps:1955, rounds:50646, diff:10460, kd:1.33, rating:1.23, initials:'S', color:'blue', bio:'Один из самых титулованных игроков эпохи CS:GO и CS2. Трижды занимал первое место в HLTV Top 20; обладатель Major и нескольких наград Player of the Year.', hltv:'https://www.hltv.org/player/7998/s1mple' },
    { name:'sh1ro', real:'Dmitry Sokolov', country:'🇷🇺', team:'Team Spirit', role:'awper', roleLabel:'AWPer', maps:1578, rounds:39531, diff:9170, kd:1.43, rating:1.21, initials:'S', color:'cyan', bio:'Российский снайпер, чьи карьерные показатели в выбранном фильтре включают K/D 1.43 и Rating 1.0 1.21.', hltv:'https://www.hltv.org/stats/players' },
    { name:'m0NESY', real:'Ilya Osipov', country:'🇷🇺', team:'Team Falcons', role:'awper', roleLabel:'AWPer', maps:1002, rounds:23821, diff:4765, kd:1.34, rating:1.20, initials:'M', color:'pink', bio:'Один из самых заметных молодых AWP-игроков. В 2025 году занял второе место в HLTV Top 20, согласно историческому обзору Pley.gg.', hltv:'https://www.hltv.org/player/19230/m0nesy' },
    { name:'deko', real:'Dmitry Sokolov', country:'🇷🇺', team:'—', role:'awper', roleLabel:'AWPer', maps:1199, rounds:29501, diff:5928, kd:1.34, rating:1.20, initials:'D', color:'blue', bio:'Профессиональный игрок, попавший в верхнюю часть таблицы общей статистики HLTV при выбранном фильтре.', hltv:'https://www.hltv.org/stats/players' },
    { name:'d4v41', real:'—', country:'🇲🇾', team:'—', role:'rifler', roleLabel:'Rifler', maps:308, rounds:8005, diff:1358, kd:1.27, rating:1.18, initials:'D', color:'green', bio:'Малайзийский профессиональный игрок. Показатели приведены по выбранному фильтру HLTV.', hltv:'https://www.hltv.org/stats/players' },
    { name:'molodoy', real:'Danil Golubenko', country:'🇰🇿', team:'FURIA', role:'awper', roleLabel:'AWPer', maps:547, rounds:11793, diff:2192, kd:1.32, rating:1.18, initials:'M', color:'orange', bio:'Казахстанский снайпер. Данные таблицы — карьерный срез HLTV по фильтру All time / Both.', hltv:'https://www.hltv.org/stats/players' },
    { name:'smooya', real:'Owen Butterfield', country:'🇬🇧', team:'—', role:'awper', roleLabel:'AWPer', maps:1427, rounds:35675, diff:5945, kd:1.27, rating:1.17, initials:'S', color:'violet', bio:'Британский AWP-игрок с большим количеством карт в статистической базе HLTV.', hltv:'https://www.hltv.org/stats/players' },
    { name:'blameF', real:'Benjamin Bremer', country:'🇩🇰', team:'BIG', role:'rifler', roleLabel:'Rifler', maps:1786, rounds:44443, diff:7285, kd:1.27, rating:1.16, initials:'B', color:'green', bio:'Датский рифлер. В выбранной таблице HLTV имеет 1.27 K/D за 1 786 карт.', hltv:'https://www.hltv.org/player/15165/blamef' },
    { name:'device', real:'Nicolai Reedtz', country:'🇩🇰', team:'100 Thieves', role:'awper', roleLabel:'AWPer', maps:2530, rounds:63413, diff:9439, kd:1.24, rating:1.15, initials:'D', color:'cyan', bio:'Четырёхкратный чемпион Major. Один из самых успешных игроков в истории Counter-Strike.', hltv:'https://www.hltv.org/player/7592/device' },
    { name:'NiKo', real:'Nikola Kovač', country:'🇧🇦', team:'Team Falcons', role:'rifler', roleLabel:'Rifler', maps:2386, rounds:60708, diff:7058, kd:1.18, rating:1.14, initials:'N', color:'pink', bio:'Боснийский рифлер, неоднократно входивший в топ-5 HLTV Top 20. Один из наиболее известных игроков в истории дисциплины.', hltv:'https://www.hltv.org/player/3741/niko' }
  ],
  legends: [
    { rank:1, name:'ZywOo', country:'🇫🇷', majors:3, mvps:34, slams:2, top20:'1-е место ×4', era:'CS:GO / CS2', tag:'№1 ALL TIME', initials:'Z', color:'violet', desc:'Максимальное число HLTV MVP в историческом списке Pley.gg.' },
    { rank:2, name:'s1mple', country:'🇺🇦', majors:1, mvps:21, slams:1, top20:'1-е место ×3', era:'CS:GO / CS2', tag:'THE SNIPER', initials:'S', color:'blue', desc:'Трижды становился лучшим игроком года по версии HLTV.' },
    { rank:3, name:'donk', country:'🇷🇺', majors:1, mvps:13, slams:0, top20:'1-е место ×1', era:'CS2', tag:'NEW GENERATION', initials:'D', color:'orange', desc:'Вошёл в историю сцены после яркого прорыва в 2024 году.' },
    { rank:4, name:'device', country:'🇩🇰', majors:4, mvps:19, slams:1, top20:'2-е место ×1', era:'CS:GO / CS2', tag:'FOUR-TIME MAJOR', initials:'D', color:'cyan', desc:'Четырёхкратный чемпион Major — один из главных символов эпохи Astralis.' },
    { rank:5, name:'NiKo', country:'🇧🇦', majors:1, mvps:10, slams:0, top20:'2-е место ×2', era:'CS:GO / CS2', tag:'RIFLE MASTER', initials:'N', color:'pink', desc:'Один из наиболее стабильных игроков высокого уровня на протяжении многих лет.' },
    { rank:6, name:'ropz', country:'🇪🇪', majors:3, mvps:6, slams:3, top20:'3-е место ×2', era:'CS:GO / CS2', tag:'THE CLOSER', initials:'R', color:'green', desc:'Три Major и три Grand Slam в исторической таблице.' },
    { rank:7, name:'GeT_RiGhT', country:'🇸🇪', majors:1, mvps:10, slams:0, top20:'1-е место ×2', era:'CS 1.6 / CS:GO', tag:'LEGACY', initials:'G', color:'orange', desc:'Легенда ранней эпохи CS:GO, дважды лучший игрок года HLTV.' },
    { rank:8, name:'FalleN', country:'🇧🇷', majors:2, mvps:4, slams:0, top20:'2-е место ×1', era:'CS:GO', tag:'THE PROFESSOR', initials:'F', color:'blue', desc:'Двукратный чемпион Major и одна из ключевых фигур бразильской сцены.' },
    { rank:9, name:'apEX', country:'🇫🇷', majors:4, mvps:0, slams:2, top20:'15-е место ×1', era:'CS:GO / CS2', tag:'THE LEADER', initials:'A', color:'violet', desc:'Четырёхкратный чемпион Major и лидер нескольких чемпионских составов.' },
    { rank:10, name:'f0rest', country:'🇸🇪', majors:1, mvps:8, slams:0, top20:'2-е место ×1', era:'CS 1.6 / CS:GO', tag:'THE CLASSIC', initials:'F', color:'cyan', desc:'Одна из самых узнаваемых фигур ранней профессиональной сцены.' }
  ],
  teams: [
    { name:'Team Vitality', short:'V', country:'FR', color:'yellow', note:'Европейская организация', tags:'ZywOo · ropz', link:'https://vitality.gg/' },
    { name:'Team Spirit', short:'S', country:'RU', color:'blue', note:'Организация с сильной CS2-сценой', tags:'donk · sh1ro', link:'https://teamspirit.gg/' },
    { name:'Natus Vincere', short:'N', country:'UA', color:'yellow', note:'Одна из самых известных организаций', tags:'NAVI', link:'https://navi.gg/' },
    { name:'FaZe Clan', short:'F', country:'INT', color:'red', note:'Международная киберспортивная организация', tags:'FaZe', link:'https://fazeclan.com/' },
    { name:'G2 Esports', short:'G2', country:'EU', color:'white', note:'Международная киберспортивная организация', tags:'G2', link:'https://g2esports.com/' },
    { name:'FURIA', short:'F', country:'BR', color:'green', note:'Бразильская киберспортивная организация', tags:'FURIA', link:'https://www.furia.gg/' },
    { name:'MOUZ', short:'M', country:'EU', color:'red', note:'Европейская киберспортивная организация', tags:'MOUZ', link:'https://www.mouz.gg/' },
    { name:'Team Falcons', short:'F', country:'SA', color:'orange', note:'Международный клуб из Саудовской Аравии', tags:'NiKo · m0NESY', link:'https://falcons.sa/' }
  ],
  events: [
    { status:'UPCOMING', date:'16–20 ДЕКАБРЯ 2026', name:'eXTREMESLAND 2026', place:'Шанхай, Китай', prize:'$150,000', tone:'upcoming' },
    { status:'ЗАВЕРШЁН', date:'11–15 НОЯБРЯ 2026', name:'BLAST Rivals Fall 2026', place:'Гонконг', prize:'$1,000,000', tone:'done' },
    { status:'ЗАВЕРШЁН', date:'02–08 НОЯБРЯ 2026', name:'IEM Beijing 2026', place:'Пекин, Китай', prize:'$1,250,000', tone:'done' }
  ],
  maps: [
    { name:'Mirage', style:'balanced', symbol:'M', subtitle:'Классическая карта', palette:'sand' },
    { name:'Dust II', style:'open', symbol:'D2', subtitle:'Открытые дуэли и контроль', palette:'desert' },
    { name:'Inferno', style:'tight', symbol:'I', subtitle:'Узкие проходы и зоны', palette:'ember' },
    { name:'Nuke', style:'vertical', symbol:'N', subtitle:'Вертикальная структура', palette:'steel' },
    { name:'Ancient', style:'tactical', symbol:'A', subtitle:'Плотная структура', palette:'forest' },
    { name:'Anubis', style:'flow', symbol:'AN', subtitle:'Многоуровневые маршруты', palette:'river' },
    { name:'Overpass', style:'complex', symbol:'O', subtitle:'Сложная геометрия', palette:'moss' },
    { name:'Train', style:'industrial', symbol:'T', subtitle:'Индустриальная локация', palette:'rust' }
  ],
  metrics: [
    { code:'K/D', name:'Kill / Death', text:'Отношение убийств к смертям. Значение 1.00 означает одинаковое число убийств и смертей; выше 1.00 — убийств больше.' },
    { code:'K-D', name:'Kill - Death Difference', text:'Разница между количеством убийств и смертей. Положительное число означает, что игрок сделал больше фрагов, чем погиб.' },
    { code:'ADR', name:'Average Damage per Round', text:'Средний урон за раунд. Показывает, сколько урона игрок в среднем наносит за один раунд.' },
    { code:'KAST', name:'Kill / Assist / Survive / Trade', text:'Доля раундов, в которых игрок сделал убийство, ассист, выжил или был разменян.' },
    { code:'Rating', name:'Player Rating', text:'Сводный показатель эффективности. Версии рейтинга отличаются; цифры Rating 1.0 и Rating 3.0 нельзя напрямую смешивать.' },
    { code:'MVP', name:'Most Valuable Player', text:'Награда самому ценному игроку турнира по версии организатора или статистического ресурса.' }
  ]
};
