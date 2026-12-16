// Real data from the live Eruki API (eruki-api.walver.dev), read on 2026-12-16.
// Descriptions are trimmed to their first paragraph. `history` and `schedule` are
// built from these titles to show local history and the airing calendar.
(() => {
  const A = 'https://s4.anilist.co/file/anilistcdn/media/anime';
  const trending = [
    { id: 207329, title: 'The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life', romaji: 'Tsuihou Sareta Cheat Fuyo Majutsushi wa Kimama na Second Life wo Ouka Suru.', native: '追放されたチート付与魔術師は気ままなセカンドライフを謳歌する。', genres: ['Adventure','Comedy','Fantasy','Slice of Life'], studios: ['P.A.WORKS'], status: 'RELEASING', episodes: 12, duration: 24, meanScore: 74, coverColor: '#f1e4c9', cover: `${A}/cover/medium/b207329-6VPeZIDfF4Sr.png`, banner: `${A}/banner/207329-9IqRSKIsM3TC.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 12, airingAt: 1797951600 }, description: 'Rein, an enchanter, is suddenly expelled from his guild one day. But instead of despairing, he declares, “Now I can do anything!” and begins reclaiming the massive number of enhancement points he once poured into his guildmates’ gear, setting off on a brand-new path as an adventurer.' },
    { id: 206949, title: 'Nia Liston: The Merciless Maiden', romaji: 'Kyouran Reijou Nia Liston', native: '凶乱令嬢ニア・リストン', genres: ['Action','Fantasy'], studios: ['KONAMI animation'], status: 'RELEASING', episodes: 25, duration: 24, meanScore: 74, coverColor: '#f15dbb', cover: `${A}/cover/large/bx206949-4HYI3YuP0eLI.png`, banner: `${A}/banner/206949-c5hfhixdgvy5.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 12, airingAt: 1797942300 }, description: 'A great hero lies undefeated on her deathbed, regretting that she never found a foe who could take her down. When she suddenly comes to in the body of the young, frail Nia Liston, she’s got an all-new fight ahead of her.' },
    { id: 21, title: 'ONE PIECE', romaji: 'ONE PIECE', native: 'ONE PIECE', genres: ['Action','Adventure','Comedy','Drama','Fantasy'], studios: ['Toei Animation'], status: 'RELEASING', episodes: null, duration: 24, meanScore: 87, coverColor: '#e49335', cover: `${A}/cover/large/bx21-ELSYx3yMPcKM.jpg`, banner: `${A}/banner/21-wf37VakJmZqs.jpg`, season: 'FALL', seasonYear: 1999, next: { episode: 1181, airingAt: 1798985760 }, description: 'Gold Roger was known as the Pirate King, the strongest and most infamous being to have sailed the Grand Line. His last words revealed the location of the greatest treasure in the world, One Piece, and brought about the Grand Age of Pirates.' },
    { id: 195516, title: 'The Apothecary Diaries Season 3', romaji: 'Kusuriya no Hitorigoto 3rd Season', native: '薬屋のひとりごと 第3期', genres: ['Drama','Mystery'], studios: ['OLM'], status: 'RELEASING', episodes: 12, duration: 24, meanScore: 85, coverColor: '#e4a128', cover: `${A}/cover/large/bx195516-MJpUZlOberqH.jpg`, banner: `${A}/banner/195516-B5M0cPaQbQXI.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 12, airingAt: 1797602400 }, description: 'In the aftermath of the Shi Clan’s rebellion, things have finally settled down, and Maomao has returned to her old life as a pharmacist in the pleasure district.' },
    { id: 195604, title: 'Black Clover Season 2', romaji: 'Black Clover 2nd Season', native: 'ブラッククローバー 第2期', genres: ['Action','Fantasy'], studios: ['Studio Pierrot'], status: 'RELEASING', episodes: null, duration: 24, meanScore: 88, coverColor: '#f1a143', cover: `${A}/cover/large/bx195604-tSZcfKbVqSEG.jpg`, banner: `${A}/banner/195604-lQpCzTziSA17.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 12, airingAt: 1797688800 }, description: 'As tyranny engulfs the Clover Kingdom, Asta and the Magic Knights launch a desperate raid on the Spade Kingdom to rescue their squad captains from the Dark Triad.' },
    { id: 191656, title: 'Even the Student Council Has Its Holes!', romaji: 'Seitokai ni mo Ana wa Aru!', native: '生徒会にも穴はある！', genres: ['Comedy','Ecchi','Slice of Life'], studios: ['Passione'], status: 'RELEASING', episodes: 12, duration: 24, meanScore: 75, coverColor: '#5dbbe4', cover: `${A}/cover/large/bx191656-xFHtxM8SUTdU.png`, banner: `${A}/banner/191656-JQILdzh3FQxN.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 11, airingAt: 1797694200 }, description: 'High school first-year Ume Mizunoe joins the student council to keep from repeating a year, and meets its charismatic, sullen president.' },
    { id: 198727, title: 'Chitose Is in the Ramune Bottle 2nd Cour', romaji: 'Chitose-kun wa Ramune Bin no Naka Part 2', native: '千歳くんはラムネ瓶のなか 2クール', genres: ['Comedy','Romance'], studios: ['feel.'], status: 'RELEASING', episodes: 11, duration: 24, meanScore: 80, coverColor: '#bbe4f1', cover: `${A}/cover/large/bx198727-BL0JTpg0G8tq.jpg`, banner: null, season: 'FALL', seasonYear: 2026, next: { episode: 11, airingAt: 1797948000 }, description: 'The second part of Chitose-kun wa Ramune Bin no Naka.' },
    { id: 209502, title: 'The Cold Sato-san is Only Sweet to Me', romaji: 'Shiotaiou no Satou-san ga Ore ni dake Amai', native: '塩対応の佐藤さんが俺にだけ甘い', genres: ['Comedy','Romance'], studios: ['Tezuka Productions'], status: 'RELEASING', episodes: 12, duration: 24, meanScore: 66, coverColor: '#f1bb50', cover: `${A}/cover/large/bx209502-C81oN8M4Smlo.jpg`, banner: `${A}/banner/209502-TATgyznMxQOe.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 12, airingAt: 1797944400 }, description: 'Sato-san is the unattainable flower of the class, always cold and curt, but only I know she is very cute when she smiles.' },
    { id: 97940, title: 'Black Clover', romaji: 'Black Clover', native: 'ブラッククローバー', genres: ['Action','Adventure','Comedy','Fantasy'], studios: ['Studio Pierrot'], status: 'FINISHED', episodes: 170, duration: 24, meanScore: 79, coverColor: '#d6c96b', cover: `${A}/cover/large/bx97940-fyh8o7gNbha0.png`, banner: `${A}/banner/97940-1URQdQ4U1a0b.jpg`, season: 'FALL', seasonYear: 2017, next: null, description: 'In a world where magic is everything, Asta and Yuno are both found abandoned at a church on the same day. Asta is the only one in this world without any magic.' },
    { id: 207191, title: 'Hello, I am a Witch and my Crush Wants me to Make a Love Potion!', romaji: 'Doumo, Suki na Hito ni Horegusuri wo Irai Sareta Majo desu.', native: 'どうも、好きな人に惚れ薬を依頼された魔女です。', genres: ['Fantasy','Romance'], studios: ['diomedéa'], status: 'RELEASING', episodes: 12, duration: 24, meanScore: 77, coverColor: '#aed6e4', cover: `${A}/cover/large/bx207191-VgkIzfH92WoZ.jpg`, banner: `${A}/banner/207191-xYgpkCDnXc5m.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 12, airingAt: 1797856200 }, description: '“Make me a love potion.” With that single sentence, the Good Witch of the Lake’s secret crush on the dashing Sir Harij ends in heartbreak.' },
    { id: 269, title: 'Bleach', romaji: 'BLEACH', native: 'BLEACH', genres: ['Action','Adventure','Supernatural'], studios: ['Studio Pierrot'], status: 'FINISHED', episodes: 366, duration: 24, meanScore: 79, coverColor: '#f1a150', cover: `${A}/cover/large/bx269-d2GmRkJbMopq.png`, banner: `${A}/banner/269-08ar2HJOUAuL.jpg`, season: 'FALL', seasonYear: 2004, next: null, description: 'Ichigo Kurosaki is a normal high school student apart from the fact he can see ghosts, until the day he meets the Shinigami Rukia Kuchiki.' },
    { id: 189123, title: 'Blue Box Season 2', romaji: 'Ao no Hako Season 2', native: 'アオのハコ Season２', genres: ['Romance','Slice of Life','Sports'], studios: ['Electric Circus'], status: 'RELEASING', episodes: 12, duration: 24, meanScore: 83, coverColor: '#e4ae50', cover: `${A}/cover/large/bx189123-0secXELIhkIW.jpg`, banner: `${A}/banner/189123-aGJ7pIDUo2Xs.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 11, airingAt: 1797751800 }, description: 'As Taiki and Chinatsu navigate their evolving feelings, a fractured friendship from the past and fierce competition cloud the road to nationals.' },
    { id: 205909, title: 'Firefly Wedding', romaji: 'Hotaru no Yomeiri', native: 'ホタルの嫁入り', genres: ['Drama','Romance'], studios: ['david production'], status: 'RELEASING', episodes: 12, duration: 23, meanScore: 77, coverColor: '#aebb35', cover: `${A}/cover/large/bx205909-DM0fAzNQulod.jpg`, banner: `${A}/banner/205909-hGeuFYrdhf9S.jpg`, season: 'FALL', seasonYear: 2026, next: { episode: 11, airingAt: 1797604200 }, description: 'Satoko is beautiful and a nobleman’s daughter, but she is ill with little time left. When the assassin Shinpei comes for her, she makes a desperate proposal: marriage.' },
    { id: 205896, title: 'Full Clearing Another World under a Goddess with Zero Believers', romaji: 'Shinja Zero no Megami-sama to Hajimeru Isekai Kouryaku', native: '信者ゼロの女神サマと始める異世界攻略', genres: ['Adventure','Fantasy'], studios: ['HORNETS'], status: 'RELEASING', episodes: null, duration: null, meanScore: 66, coverColor: '#5dbbe4', cover: `${A}/cover/large/bx205896-ElrV8oVAsuax.jpg`, banner: null, season: 'FALL', seasonYear: 2026, next: { episode: 11, airingAt: 1797777000 }, description: 'RPG player Makoto Takatsuki is hurled into another world with awful skills and stats, and meets a goddess named Noah who asks him to become her first believer.' },
  ];

  // GET /api/anime/195516 (detail) and /api/anime/195516/episodes
  const detail = {
    ...trending.find((a) => a.id === 195516),
    description: 'In the aftermath of the Shi Clan’s rebellion, things have finally settled down, and Maomao has returned to her old life as a pharmacist in the pleasure district.\n\nOne day, triggered by a breakfast served at the Verdigris House, Maomao senses an anomaly and begins investigating its true nature.\n\nMeanwhile, Jinshi, who has revealed his true identity as the Imperial brother, is deeply troubled by the final message left by Loulan: a warning of an impending “disaster that will strike the nation.”',
    tags: ['Medicine','Female Protagonist','Politics','Historical','Ancient China','Detective','Royal Affairs','Conspiracy'],
    trailer: { id: 'YvNvvUeCztE', site: 'youtube' },
    relations: [
      { id: 176301, relationType: 'PREQUEL', title: 'The Apothecary Diaries Season 2', cover: `${A}/cover/medium/bx176301-TIGmldLffQGX.jpg`, format: 'TV' },
      { id: 200927, relationType: 'SEQUEL', title: 'Kusuriya no Hitorigoto 3rd Season Part 2', cover: `${A}/cover/medium/bx200927-IXFYyIb728bM.png`, format: 'TV' },
    ],
    // Recommendations carry no coverColor in the API; these tints are placeholders for the fallback art.
    recommendations: [
      { id: 154587, title: 'Frieren: Beyond Journey’s End', cover: `${A}/cover/medium/bx154587-qQTzQnEJJ3oB.jpg`, meanScore: 90, coverColor: '#d6e4f1' },
      { id: 161645, title: 'The Apothecary Diaries', cover: `${A}/cover/medium/bx161645-QLbzHXiYRgV2.jpg`, meanScore: 87, coverColor: '#e4c95d' },
      { id: 190569, title: 'Jaadugar: A Witch in Mongolia', cover: `${A}/cover/medium/bx190569-KnCQLI3Z8hPX.jpg`, meanScore: 83, coverColor: '#c9a16b' },
      { id: 188139, title: 'Though I Am an Inept Villainess', cover: `${A}/cover/medium/bx188139-1qIJfWxym8FX.jpg`, meanScore: 81, coverColor: '#e4a1bb' },
      { id: 20770, title: 'Yona of the Dawn', cover: `${A}/cover/medium/bx20770-brCDvhTXlums.png`, meanScore: 79, coverColor: '#e45d50' },
      { id: 142701, title: 'Raven of the Inner Palace', cover: `${A}/cover/medium/bx142701-jyjYorMpj3lf.jpg`, meanScore: 73, coverColor: '#35506b' },
    ],
    characters: [
      { name: 'Maomao', role: 'MAIN', va: 'Aoi Yuuki', image: 'https://s4.anilist.co/file/anilistcdn/character/large/b126824-MqsCncTO1qpv.png' },
      { name: 'Jinshi', role: 'MAIN', va: 'Takeo Ootsuka', image: 'https://s4.anilist.co/file/anilistcdn/character/large/b127278-0qCQciTkPOMS.jpg' },
      { name: 'Gaoshun', role: 'SUPPORTING', va: 'Katsuyuki Konishi', image: 'https://s4.anilist.co/file/anilistcdn/character/large/b244317-zm6LeJmLN9kZ.png' },
      { name: 'Lakan', role: 'SUPPORTING', va: 'Takuya Kirimoto', image: 'https://s4.anilist.co/file/anilistcdn/character/large/b232926-YIzdIzMMGcac.jpg' },
      { name: 'Riishu', role: 'SUPPORTING', va: 'Hina Kino', image: 'https://s4.anilist.co/file/anilistcdn/character/large/b156764-aEbQtGaJ9PzZ.jpg' },
      { name: 'Pairin', role: 'SUPPORTING', va: 'Ami Koshimizu', image: 'https://s4.anilist.co/file/anilistcdn/character/large/b274189-HUP7GDBJMzXs.png' },
    ],
    episodeList: [
      [1,'Locusts','蝗','2026-10-02T14:00:00Z'],[2,'Fire Rat’s Cloak','火鼠の皮衣','2026-10-09T14:00:00Z'],[3,'Let Them Eat Cake','麺麭がなければ','2026-10-16T14:00:00Z'],[4,'The Last Volume','最後の一冊','2026-10-23T14:00:00Z'],[5,'The White-Snake Immortal','白蛇仙女','2026-10-30T14:00:00Z'],[6,'The Paper Village','紙の村','2026-11-06T14:00:00Z'],[7,'The Bet','賭け','2026-11-13T14:00:00Z'],[8,'Hemp and Folk Religion','麻と民間信仰','2026-11-20T14:00:00Z'],[9,'Problems Accumulate','積み重なる問題','2026-11-27T14:00:00Z'],[10,'The Western Capital','西都','2026-12-04T14:00:00Z'],[11,'Banquet','宴','2026-12-11T14:00:00Z'],[12,null,null,'2026-12-18T14:00:00Z'],
    ].map(([number, title, titleJapanese, aired]) => ({ number, title, titleJapanese, aired, unaired: Date.parse(aired) > Date.parse('2026-12-16T05:00:00Z') })),
  };

  // Sample local history, as the browser would store it.
  const pick = (id) => trending.find((a) => a.id === id);
  const history = [
    { anime: pick(195516), episode: 9, position: 1110, duration: 1440 },
    { anime: pick(189123), episode: 10, position: 260, duration: 1420 },
    { anime: pick(205909), episode: 8, position: 1380, duration: 1400 },
    { anime: pick(21), episode: 1178, position: 640, duration: 1440 },
  ];
  // ?fresh shows a first visit: nothing watched yet.
  if (new URLSearchParams(location.search).has('fresh')) history.length = 0;

  const schedule = trending.filter((a) => a.next).map((a) => ({ anime: a, episode: a.next.episode, airingAt: a.next.airingAt })).sort((x, y) => x.airingAt - y.airingAt);

  // Cover art with a designed fallback: when AniList's image fails, show a field
  // tinted with the title's coverColor and the title set in type.
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const img = (src, alt, color, cls = '') =>
    `<span class="eruki-img ${cls}" style="--tint-raw:${esc(color || '#45475a')}" data-alt="${esc(alt)}">${src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.remove()">` : ''}</span>`;

  window.ERUKI = { trending, detail, history, schedule, esc, img, now: Date.parse('2026-12-16T05:00:00Z') };
})();
