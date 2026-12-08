/**
 * fallbackMusic.js
 * ----------------
 * Curated YouTube songs for when the upstream API quota is reached (HTTP 429)
 * or a live search returns fewer than the requested number of playable songs.
 * Home categories can each supply 12 distinct tracks.
 */

const makeTrack = (id, title, artist, durationMs = 210000) => ({
  id,
  name: title,
  artists: [{ id: `channel-${id}`, name: artist }],
  album: {
    id: `yt-single-${id}`,
    name: 'YouTube Music',
    images: [
      { url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` },
      { url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` }
    ],
  },
  duration_ms: durationMs,
  preview_url: `https://www.youtube.com/watch?v=${id}`,
  youtube_video_id: id,
  popularity: 95,
});

const POPULAR_HITS = [
  makeTrack('kJQP7kiw5Fk', 'Luis Fonsi - Despacito ft. Daddy Yankee', 'Luis Fonsi', 282000),
  makeTrack('JGwWNGJdvx8', 'Ed Sheeran - Shape of You', 'Ed Sheeran', 263000),
  makeTrack('OPf0YbXqDm0', 'Mark Ronson - Uptown Funk ft. Bruno Mars', 'Mark Ronson', 270000),
  makeTrack('pRpeEdMmmQ0', 'Shakira - Waka Waka (This Time for Africa)', 'Shakira', 211000),
  makeTrack('09R8_2nJtjg', 'Maroon 5 - Sugar', 'Maroon 5', 301000),
  makeTrack('CevxZvSJLk8', 'Katy Perry - Roar', 'Katy Perry', 269000),
  makeTrack('fRh_vgS2dFE', 'Justin Bieber - Sorry', 'Justin Bieber', 205000),
  makeTrack('hT_nvWreIhg', 'OneRepublic - Counting Stars', 'OneRepublic', 283000),
];

const BOLLYWOOD_HITS = [
  makeTrack('hoNb6HuNmU0', 'Full Song: KHAIRIYAT | Chhichhore | Arijit Singh', 'Arijit Singh, Pritam', 280000),
  makeTrack('TmRgK-pXH9c', 'Official Video: Humnava Mere | Jubin Nautiyal', 'Jubin Nautiyal, T-Series', 320000),
  makeTrack('huxhqphtDrM', 'Besharam Rang | Pathaan | Shah Rukh Khan, Deepika', 'Vishal-Shekhar, Shilpa Rao', 258000),
  makeTrack('zpsVpnvFfZQ', 'Chittiyaan Kalaiyaan | Roy | Meet Bros, Kanika Kapoor', 'Meet Bros, Kanika Kapoor', 200000),
  makeTrack('BBAyRBTfsOU', 'Vaaste Song | Dhvani Bhanushali, Tanishk Bagchi', 'Dhvani Bhanushali', 196000),
  makeTrack('DS-raAyMxl4', 'SANAM RE Title Song | Arijit Singh', 'Arijit Singh, Mithoon', 310000),
  makeTrack('JFcgOboQZ08', 'Dilbar | Satyameva Jayate | Neha Kakkar', 'Neha Kakkar, Dhvani Bhanushali', 184000),
  makeTrack('qFkNATtc3mc', 'Ghungroo Song | War | Hrithik Roshan, Vaani Kapoor', 'Arijit Singh, Shilpa Rao', 302000),
];

const HINDI_HITS = [
  makeTrack('sCbbMZ-q4-I', 'Lut Gaye | Jubin Nautiyal, Emraan Hashmi', 'Jubin Nautiyal', 228000),
  makeTrack('gvyUuxdRdR4', 'Raataan Lambiyan | Shershaah | Sidharth Malhotra', 'Jubin Nautiyal, Asees Kaur', 230000),
  makeTrack('Umqb9KENgmk', 'Tum Hi Ho | Aashiqui 2 | Arijit Singh', 'Arijit Singh, Mithoon', 262000),
  makeTrack('BddP6PYo2gs', 'Kesariya | Brahmāstra | Ranbir Kapoor, Alia Bhatt', 'Arijit Singh, Pritam', 268000),
  makeTrack('BBAyRBTfsOU', 'Vaaste Song | Dhvani Bhanushali', 'Dhvani Bhanushali, Nikhil D\'Souza', 196000),
  makeTrack('TmRgK-pXH9c', 'Humnava Mere Song | Jubin Nautiyal', 'Jubin Nautiyal', 320000),
  makeTrack('DS-raAyMxl4', 'Sanam Re Title Song | Arijit Singh', 'Arijit Singh', 310000),
  makeTrack('hoNb6HuNmU0', 'Khairiyat | Chhichhore | Arijit Singh', 'Arijit Singh', 280000),
];

const KOREAN_HITS = [
  makeTrack('9bZkp7q19f0', 'PSY - GANGNAM STYLE (강남스타일) M/V', 'PSY', 253000),
  makeTrack('gdZLi9oWNZg', 'BTS (방탄소년단) - Dynamite Official MV', 'BTS', 223000),
  makeTrack('ioNng23DkIM', 'BLACKPINK - \'How You Like That\' M/V', 'BLACKPINK', 183000),
  makeTrack('2S24-y0Ij3Y', 'BLACKPINK - \'Kill This Love\' M/V', 'BLACKPINK', 195000),
  makeTrack('WMweEpGlu_U', 'BTS (방탄소년단) - \'Butter\' Official MV', 'BTS', 182000),
  makeTrack('i0p1bmr0EmE', 'TWICE - \'What is Love?\' M/V', 'TWICE', 210000),
  makeTrack('ArmDp-zijuc', 'NewJeans (뉴진스) - \'Super Shy\' Official MV', 'NewJeans', 155000),
  makeTrack('TQTlCHxyuu8', 'Stray Kids - \'God\'s Menu\' (神메뉴) M/V', 'Stray Kids', 188000),
  makeTrack('IHNzOHi8sJs', 'BLACKPINK - DDU-DU DDU-DU', 'BLACKPINK'),
  makeTrack('MBdVXkSdhwU', 'BTS - DNA', 'BTS'),
  makeTrack('7C2z4GqqS5E', 'BTS - FAKE LOVE', 'BTS'),
  makeTrack('gQlMMD8auMs', 'BLACKPINK - Pink Venom', 'BLACKPINK'),
];

const SINHALA_HITS = [
  makeTrack('6bhFve62TMs', 'Yohani - Manike Mage Hithe (මැණිකේ මගේ හිතේ)', 'Yohani, Chamath Sangeeth', 222000),
  makeTrack('dwZTdlrR-uU', 'Hana Shafa - Kelle (කෙල්ලේ)', 'Hana Shafa', 210000),
  makeTrack('gHwX3ujcVas', 'Dinesh Gamage - Nama Meka (නම මේක)', 'Dinesh Gamage', 245000),
  makeTrack('tQ0yjYUFKAE', 'Bathiya and Santhush - Neththara (නෙත්තරා)', 'Bathiya & Santhush', 255000),
  makeTrack('5EzBFudsqRY', 'Danena Thuru Maa (දැනෙනා තුරු මා)', 'Dinesh Gamage, Kanchana Anuradhi'),
  makeTrack('t1_zCeNMYDc', 'Saragi Asille (සරාගී ඇසිල්ලේ)', 'Bathiya & Santhush, Umaria, Sanuka'),
  makeTrack('T900Gc9IMbI', 'Sanda Wage Pena (සඳ වගෙ පේනා)', 'Hana Shafa, Dilo'),
  makeTrack('RsEoXcrnSxg', 'Manda Pama (මන්ද පමා)', 'Umaria'),
  makeTrack('A90mMu1gcbQ', 'Rangume (රැඟුමේ)', 'Umaria'),
  makeTrack('0OrMPASl9kQ', 'Seedevi (සීදේවී)', 'Piyath Rajapakse'),
  makeTrack('0etRmROgWQE', 'Mata Himi Nathi Kandulu (මට හිමි නැති කඳුළු)', 'Athula Adhikari'),
  makeTrack('izKxgHWzQ80', 'Saragaye (සරාගයේ)', 'Sanuka'),
];

const POP_HITS = [
  makeTrack('e-ORhEE9VVg', 'Taylor Swift - Blank Space', 'Taylor Swift', 231000),
  makeTrack('TUVcZfQe-Kw', 'Dua Lipa - Levitating', 'Dua Lipa', 203000),
  makeTrack('DyDfgMOUjCI', 'Billie Eilish - bad guy', 'Billie Eilish', 194000),
  makeTrack('4NRXx6U8ABQ', 'The Weeknd - Blinding Lights', 'The Weeknd', 200000),
  makeTrack('aJOTlE1K90k', 'Maroon 5 - Girls Like You ft. Cardi B', 'Maroon 5', 270000),
  makeTrack('fRh_vgS2dFE', 'Justin Bieber - Sorry', 'Justin Bieber', 205000),
];

const HIPHOP_HITS = [
  makeTrack('XbGs_qK2PQA', 'Eminem - Rap God (Explicit)', 'Eminem', 363000),
  makeTrack('_Yhyp-_hX2s', 'Eminem - Lose Yourself', 'Eminem', 326000),
  makeTrack('6ONRf7h3Mdk', 'Travis Scott - SICKO MODE ft. Drake', 'Travis Scott', 312000),
  makeTrack('tvTRZJ-4EyI', 'Kendrick Lamar - HUMBLE.', 'Kendrick Lamar', 177000),
  makeTrack('xpVfcZ0ZcFM', "Drake - God's Plan", 'Drake'),
  makeTrack('PEGccV-NOm8', 'Cardi B - Bodak Yellow', 'Cardi B'),
  makeTrack('4JipHEz53sU', 'Nicki Minaj - Super Bass', 'Nicki Minaj'),
  makeTrack('5qm8PH4xAss', '50 Cent - In Da Club', '50 Cent'),
  makeTrack('YVkUvmDQ3HY', 'Eminem - Without Me', 'Eminem'),
  makeTrack('S9bCLPwzSC0', 'Eminem - Mockingbird', 'Eminem'),
  makeTrack('UceaB4D0jpo', 'Post Malone - rockstar ft. 21 Savage', 'Post Malone'),
  makeTrack('SC4xMk98Pdc', 'Post Malone - Congratulations ft. Quavo', 'Post Malone'),
];

const ROCK_HITS = [
  makeTrack('kXYiU_JCYtU', 'Linkin Park - Numb (Official Music Video)', 'Linkin Park', 187000),
  makeTrack('fJ9rUzIMcZQ', 'Queen - Bohemian Rhapsody (Official Video)', 'Queen', 359000),
  makeTrack('hTWKbfoikeg', 'Nirvana - Smells Like Teen Spirit', 'Nirvana', 278000),
  makeTrack('1w7OgIMMRc4', 'Guns N\' Roses - Sweet Child O\' Mine', 'Guns N\' Roses', 302000),
  makeTrack('eVTXPUF4Oz4', 'Linkin Park - In The End', 'Linkin Park'),
  makeTrack('v2AC41dglnM', 'AC/DC - Thunderstruck', 'AC/DC'),
  makeTrack('lDK9QqIzhwk', "Bon Jovi - Livin' On A Prayer", 'Bon Jovi'),
  makeTrack('8SbUC-UaAxE', "Guns N' Roses - November Rain", "Guns N' Roses"),
  makeTrack('tAGnKpE4NCI', 'Metallica - Nothing Else Matters', 'Metallica'),
  makeTrack('yKNxeF4KMsY', 'Coldplay - Yellow', 'Coldplay'),
  makeTrack('dvgZkm1xWPE', 'Coldplay - Viva La Vida', 'Coldplay'),
  makeTrack('k4V3Mo61fJM', 'Coldplay - Fix You', 'Coldplay'),
];

const DANCE_HITS = [
  makeTrack('IcrbM1l_BoI', 'Avicii - Wake Me Up (Official Video)', 'Avicii', 272000),
  makeTrack('PT2_F-1esPk', 'The Chainsmokers - Closer ft. Halsey', 'The Chainsmokers', 244000),
  makeTrack('60ItHLz5WEA', 'Alan Walker - Faded', 'Alan Walker', 212000),
  makeTrack('YqeW9_5kURI', 'Major Lazer & DJ Snake - Lean On', 'Major Lazer', 176000),
  makeTrack('JRfuAukYTKg', 'David Guetta - Titanium ft. Sia', 'David Guetta'),
  makeTrack('ebXbLfLACGM', 'Calvin Harris - Summer', 'Calvin Harris'),
  makeTrack('UtF6Jej8yb4', 'Avicii - The Nights', 'Avicii'),
  makeTrack('gCYcHz2k5x0', 'Martin Garrix - Animals', 'Martin Garrix'),
  makeTrack('ALZHF5UqnU4', 'Marshmello - Alone', 'Marshmello'),
];

const RNB_HITS = [
  makeTrack('34Na4j8AVgA', 'The Weeknd - Starboy ft. Daft Punk', 'The Weeknd', 230000),
  makeTrack('MSRcC626prw', 'SZA - Kill Bill (Official Video)', 'SZA', 153000),
  makeTrack('by3yRdlQvzs', 'Khalid - Location (Official Video)', 'Khalid', 219000),
  makeTrack('4NRXx6U8ABQ', 'The Weeknd - Blinding Lights', 'The Weeknd', 200000),
  makeTrack('LjhCEhWiKXk', 'Bruno Mars - Just The Way You Are', 'Bruno Mars'),
  makeTrack('lWA2pjMjpBs', 'Rihanna - Diamonds', 'Rihanna'),
  makeTrack('rZbtHnsITxQ', 'Alicia Keys - No One', 'Alicia Keys'),
  makeTrack('yzTuBuRdAyA', 'The Weeknd - The Hills', 'The Weeknd'),
  makeTrack('LDY_XyxBu8A', 'SZA - Snooze', 'SZA'),
  makeTrack('IPfJnp1guPc', 'Khalid - Young Dumb & Broke', 'Khalid'),
  makeTrack('UqyT8IEBkvY', 'Bruno Mars - 24K Magic', 'Bruno Mars'),
  makeTrack('450p7goxZqg', 'John Legend - All of Me', 'John Legend'),
];

const CHILL_HITS = [
  makeTrack('V1Pl8CzNzCw', 'Billie Eilish, Khalid - lovely', 'Billie Eilish, Khalid', 200000),
  makeTrack('ZmDBbnmKpqQ', 'Olivia Rodrigo - drivers license', 'Olivia Rodrigo', 242000),
  makeTrack('uJ_1HMAGb4k', 'Vance Joy - Riptide (Official Video)', 'Vance Joy', 204000),
  makeTrack('JGwWNGJdvx8', 'Ed Sheeran - Shape of You', 'Ed Sheeran', 263000),
  makeTrack('YQHsXMglC9A', 'Adele - Hello', 'Adele'),
  makeTrack('hLQl3WQQoQ0', 'Adele - Someone Like You', 'Adele'),
  makeTrack('2Vv-BfVoq4g', 'Ed Sheeran - Perfect', 'Ed Sheeran'),
  makeTrack('450p7goxZqg', 'John Legend - All of Me', 'John Legend'),
  makeTrack('zABLecsR5UE', 'Lewis Capaldi - Someone You Loved', 'Lewis Capaldi'),
  makeTrack('pB-5XG-DbAA', 'Sam Smith - Stay With Me', 'Sam Smith'),
  makeTrack('k4V3Mo61fJM', 'Coldplay - Fix You', 'Coldplay'),
  makeTrack('RBumgq5yVrA', 'Passenger - Let Her Go', 'Passenger'),
];

const LATIN_HITS = [
  makeTrack('7zp1TbLFPp8', 'Don Omar - Danza Kuduro ft. Lucenzo', 'Don Omar', 198000),
  makeTrack('wnJ6LuUFpMo', 'J Balvin, Willy William - Mi Gente', 'J Balvin', 185000),
  makeTrack('SAcpESN_Fk4', 'Bad Bunny - Ojitos Lindos', 'Bad Bunny, Bomba Estéreo', 258000),
  makeTrack('DiItGE3eAyQ', 'Daddy Yankee & Snow - Con Calma', 'Daddy Yankee', 181000),
  makeTrack('NUsoVlDFqZg', 'Enrique Iglesias - Bailando', 'Enrique Iglesias'),
  makeTrack('6Mgqbai3fKo', 'Shakira - Chantaje ft. Maluma', 'Shakira'),
  makeTrack('t_jHrUE5IOk', 'Maluma - Felices los 4', 'Maluma'),
  makeTrack('hXI8RQYC36Q', 'Nicky Jam & Enrique Iglesias - El Perdón', 'Nicky Jam'),
  makeTrack('QFs3PIZb3js', 'Romeo Santos - Propuesta Indecente', 'Romeo Santos'),
  makeTrack('TapXs54Ah3E', 'J Balvin - Ay Vamos', 'J Balvin'),
];

// A fixed set keeps the Search page's English chart complete even when
// YouTube's search ranking or API quota changes.
const ENGLISH_POPULAR_EXTRA = [
  makeTrack('rYEDA3JcQqw', 'Adele - Rolling in the Deep', 'Adele'),
  makeTrack('nfWlot6h_JM', 'Taylor Swift - Shake It Off', 'Taylor Swift'),
  makeTrack('b1kbLwvqugk', 'Taylor Swift - Anti-Hero', 'Taylor Swift'),
  makeTrack('VuNIsY6JdUw', 'Taylor Swift - You Belong With Me', 'Taylor Swift'),
  makeTrack('8xg3vE8Ie_E', 'Taylor Swift - Love Story', 'Taylor Swift'),
  makeTrack('KEI4qSrkPAs', "The Weeknd - Can't Feel My Face", 'The Weeknd'),
  makeTrack('qFLhGq0060w', 'The Weeknd - I Feel It Coming', 'The Weeknd'),
  makeTrack('XXYlFuWEuKI', 'The Weeknd - Save Your Tears', 'The Weeknd'),
  makeTrack('PMivT7MJ41M', "Bruno Mars - That's What I Like", 'Bruno Mars'),
  makeTrack('SR6iYWJxHqs', 'Bruno Mars - Grenade', 'Bruno Mars'),
  makeTrack('ekzHIouo8Q4', 'Bruno Mars - When I Was Your Man', 'Bruno Mars'),
  makeTrack('oygrmJFKYZY', "Dua Lipa - Don't Start Now", 'Dua Lipa'),
  makeTrack('k2qgadSvNyU', 'Dua Lipa - New Rules', 'Dua Lipa'),
  makeTrack('QYh6mYIJG2Y', 'Ariana Grande - 7 rings', 'Ariana Grande'),
  makeTrack('gl1aHhXnN1k', 'Ariana Grande - thank u, next', 'Ariana Grande'),
  makeTrack('1ekZEVeXwek', 'Ariana Grande - Into You', 'Ariana Grande'),
  makeTrack('2vjPBrBU-TM', 'Sia - Chandelier', 'Sia'),
  makeTrack('nYh-n7EOtMA', 'Sia - Cheap Thrills', 'Sia'),
  makeTrack('qrO4YZeyl0I', 'Lady Gaga - Bad Romance', 'Lady Gaga'),
  makeTrack('bESGLojNYSo', 'Lady Gaga - Poker Face', 'Lady Gaga'),
  makeTrack('0KSOMA3QBU0', 'Katy Perry - Dark Horse', 'Katy Perry'),
  makeTrack('QGJuMBdaqIw', 'Katy Perry - Firework', 'Katy Perry'),
  makeTrack('G7KNmW9a75Y', 'Miley Cyrus - Flowers', 'Miley Cyrus'),
  makeTrack('My2FRPA3Gf8', 'Miley Cyrus - Wrecking Ball', 'Miley Cyrus'),
  makeTrack('H5v3kku4y6Q', 'Harry Styles - As It Was', 'Harry Styles'),
  makeTrack('E07s5ZYygMg', 'Harry Styles - Watermelon Sugar', 'Harry Styles'),
  makeTrack('Uq9gPaIzbe8', 'Sam Smith, Kim Petras - Unholy', 'Sam Smith, Kim Petras'),
  makeTrack('gNi_6U5Pm_o', 'Olivia Rodrigo - good 4 u', 'Olivia Rodrigo'),
  makeTrack('RlPNh_PBZb4', 'Olivia Rodrigo - vampire', 'Olivia Rodrigo'),
  makeTrack('7wtfhZwyrcc', 'Imagine Dragons - Believer', 'Imagine Dragons'),
  makeTrack('ktvTqknDobU', 'Imagine Dragons - Radioactive', 'Imagine Dragons'),
  makeTrack('VPRjCeoBqrI', 'Coldplay - A Sky Full of Stars', 'Coldplay'),
  makeTrack('SlPhMPnQ58k', 'Maroon 5 - Memories', 'Maroon 5'),
  makeTrack('RgKAFK5djSk', 'Wiz Khalifa - See You Again ft. Charlie Puth', 'Wiz Khalifa, Charlie Puth'),
  makeTrack('oyEuk8j8imI', 'Justin Bieber - Love Yourself', 'Justin Bieber'),
];

const uniqueTracks = (...groups) => {
  const seen = new Set();
  return groups.flat().filter((track) => {
    if (seen.has(track.id)) return false;
    seen.add(track.id);
    return true;
  });
};

const getPopularEnglishTracks = (limit = 100) =>
  uniqueTracks(
    POPULAR_HITS.filter((track) => !['kJQP7kiw5Fk', 'pRpeEdMmmQ0'].includes(track.id)),
    POP_HITS,
    HIPHOP_HITS,
    ROCK_HITS,
    DANCE_HITS.filter((track) => track.id !== 'gCYcHz2k5x0'),
    RNB_HITS,
    CHILL_HITS,
    KOREAN_HITS.filter((track) => ['gdZLi9oWNZg', 'WMweEpGlu_U'].includes(track.id)),
    ENGLISH_POPULAR_EXTRA,
  ).slice(0, limit);

const GENRE_RULES = [
  { match: ['bollywood'], tracks: uniqueTracks(BOLLYWOOD_HITS, HINDI_HITS) },
  { match: ['hindi'], tracks: uniqueTracks(HINDI_HITS, BOLLYWOOD_HITS) },
  { match: ['korean', 'kpop', 'k-pop'], tracks: KOREAN_HITS },
  { match: ['sinhala'], tracks: SINHALA_HITS },
  { match: ['hiphop', 'hip hop', 'rap'], tracks: HIPHOP_HITS },
  { match: ['rock'], tracks: ROCK_HITS },
  { match: ['dance', 'edm', 'electronic'], tracks: uniqueTracks(DANCE_HITS, [POP_HITS[1], POP_HITS[3], POPULAR_HITS[2]]) },
  { match: ['rnb', 'r&b', 'soul'], tracks: RNB_HITS },
  { match: ['chill', 'acoustic'], tracks: CHILL_HITS },
  { match: ['latin'], tracks: uniqueTracks(LATIN_HITS, [POPULAR_HITS[0], POPULAR_HITS[3]]) },
  { match: ['pop hits', 'pop'], tracks: uniqueTracks(POP_HITS, POPULAR_HITS) },
  { match: ['trending', 'top hits'], tracks: uniqueTracks(POPULAR_HITS, POP_HITS) },
];

const getFallbackRecommendations = (query = '', limit = 12) => {
  const q = String(query).toLowerCase();
  for (const rule of GENRE_RULES) {
    if (rule.match.some(m => q.includes(m))) {
      return { tracks: rule.tracks.slice(0, limit) };
    }
  }
  return { tracks: uniqueTracks(POPULAR_HITS, POP_HITS).slice(0, limit) };
};

const ALL_FALLBACK_TRACKS = [
  ...BOLLYWOOD_HITS,
  ...HINDI_HITS,
  ...KOREAN_HITS,
  ...SINHALA_HITS,
  ...POP_HITS,
  ...HIPHOP_HITS,
  ...ROCK_HITS,
  ...DANCE_HITS,
  ...RNB_HITS,
  ...CHILL_HITS,
  ...LATIN_HITS,
  ...POPULAR_HITS,
  ...ENGLISH_POPULAR_EXTRA,
];

const getFallbackTrack = (id) => {
  const found = ALL_FALLBACK_TRACKS.find(t => t.id === id);
  if (found) return found;
  return makeTrack(id, 'Music Track', 'Artist', 210000);
};

const getFallbackCatalog = () => ({
  tracks: uniqueTracks(POPULAR_HITS, POP_HITS).slice(0, 12),
  artists: { items: [] },
  albums: { items: [] },
});

module.exports = {
  POPULAR_HITS,
  BOLLYWOOD_HITS,
  HINDI_HITS,
  KOREAN_HITS,
  SINHALA_HITS,
  POP_HITS,
  HIPHOP_HITS,
  ROCK_HITS,
  DANCE_HITS,
  RNB_HITS,
  CHILL_HITS,
  LATIN_HITS,
  getFallbackRecommendations,
  getFallbackTrack,
  getFallbackCatalog,
  getPopularEnglishTracks,
};
