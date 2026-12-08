import 'models.dart';

/// Built-in curated YouTube music catalog for instant loading and offline/quota
/// resilience across Home, Discover, and Search screens.
class FallbackMusic {
  FallbackMusic._();

  static Track _t(
    String id,
    String title,
    String artist, [
    int durationMs = 210000,
  ]) => Track(
    id: id,
    title: title,
    artist: artist,
    album: 'Single',
    artworkUrl: 'https://i.ytimg.com/vi/$id/hqdefault.jpg',
    durationMs: durationMs,
  );

  static final List<Track> popularHits = [
    _t('JGwWNGJdvx8', 'Shape of You', 'Ed Sheeran', 263000),
    _t('4NRXx6U8ABQ', 'Blinding Lights', 'The Weeknd', 200000),
    _t('kJQP7kiw5Fk', 'Despacito ft. Daddy Yankee', 'Luis Fonsi', 282000),
    _t('OPf0YbXqDm0', 'Uptown Funk ft. Bruno Mars', 'Mark Ronson', 270000),
    _t('TUVcZfQe-Kw', 'Levitating', 'Dua Lipa', 203000),
    _t('09R8_2nJtjg', 'Sugar', 'Maroon 5', 301000),
    _t('CevxZvSJLk8', 'Roar', 'Katy Perry', 269000),
    _t('fRh_vgS2dFE', 'Sorry', 'Justin Bieber', 205000),
    _t('hT_nvWreIhg', 'Counting Stars', 'OneRepublic', 283000),
    _t('e-ORhEE9VVg', 'Blank Space', 'Taylor Swift', 231000),
    _t('DyDfgMOUjCI', 'bad guy', 'Billie Eilish', 194000),
    _t('aJOTlE1K90k', 'Girls Like You ft. Cardi B', 'Maroon 5', 270000),
  ];

  static final List<Track> bollywoodHits = [
    _t('hoNb6HuNmU0', 'Khairiyat (Chhichhore)', 'Arijit Singh, Pritam', 280000),
    _t('TmRgK-pXH9c', 'Humnava Mere', 'Jubin Nautiyal', 320000),
    _t('huxhqphtDrM', 'Besharam Rang (Pathaan)', 'Vishal-Shekhar, Shilpa Rao', 258000),
    _t('zpsVpnvFfZQ', 'Chittiyaan Kalaiyaan', 'Meet Bros, Kanika Kapoor', 200000),
    _t('BBAyRBTfsOU', 'Vaaste', 'Dhvani Bhanushali, Tanishk Bagchi', 196000),
    _t('DS-raAyMxl4', 'Sanam Re', 'Arijit Singh, Mithoon', 310000),
    _t('JFcgOboQZ08', 'Dilbar', 'Neha Kakkar, Dhvani Bhanushali', 184000),
    _t('qFkNATtc3mc', 'Ghungroo (War)', 'Arijit Singh, Shilpa Rao', 302000),
    _t('sCbbMZ-q4-I', 'Lut Gaye', 'Jubin Nautiyal', 228000),
    _t('gvyUuxdRdR4', 'Raataan Lambiyan', 'Jubin Nautiyal, Asees Kaur', 230000),
    _t('Umqb9KENgmk', 'Tum Hi Ho', 'Arijit Singh, Mithoon', 262000),
    _t('BddP6PYo2gs', 'Kesariya', 'Arijit Singh, Pritam', 268000),
  ];

  static final List<Track> hindiHits = [
    _t('sCbbMZ-q4-I', 'Lut Gaye', 'Jubin Nautiyal', 228000),
    _t('gvyUuxdRdR4', 'Raataan Lambiyan', 'Jubin Nautiyal, Asees Kaur', 230000),
    _t('Umqb9KENgmk', 'Tum Hi Ho', 'Arijit Singh, Mithoon', 262000),
    _t('BddP6PYo2gs', 'Kesariya', 'Arijit Singh, Pritam', 268000),
    _t('hoNb6HuNmU0', 'Khairiyat', 'Arijit Singh, Pritam', 280000),
    _t('TmRgK-pXH9c', 'Humnava Mere', 'Jubin Nautiyal', 320000),
    _t('BBAyRBTfsOU', 'Vaaste', 'Dhvani Bhanushali', 196000),
    _t('DS-raAyMxl4', 'Sanam Re', 'Arijit Singh', 310000),
    _t('huxhqphtDrM', 'Besharam Rang', 'Vishal-Shekhar, Shilpa Rao', 258000),
    _t('zpsVpnvFfZQ', 'Chittiyaan Kalaiyaan', 'Meet Bros, Kanika Kapoor', 200000),
    _t('JFcgOboQZ08', 'Dilbar', 'Neha Kakkar', 184000),
    _t('qFkNATtc3mc', 'Ghungroo', 'Arijit Singh, Shilpa Rao', 302000),
  ];

  static final List<Track> sinhalaHits = [
    _t('6bhFve62TMs', 'Manike Mage Hithe', 'Yohani, Chamath Sangeeth', 222000),
    _t('dwZTdlrR-uU', 'Kelle', 'Hana Shafa', 210000),
    _t('gHwX3ujcVas', 'Nama Meka', 'Dinesh Gamage', 245000),
    _t('tQ0yjYUFKAE', 'Neththara', 'Bathiya & Santhush', 255000),
    _t('5EzBFudsqRY', 'Danena Thuru Maa', 'Dinesh Gamage, Kanchana Anuradhi', 230000),
    _t('t1_zCeNMYDc', 'Saragi Asille', 'Bathiya & Santhush, Umaria, Sanuka', 240000),
    _t('T900Gc9IMbI', 'Sanda Wage Pena', 'Hana Shafa, Dilo', 215000),
    _t('RsEoXcrnSxg', 'Manda Pama', 'Umaria', 220000),
    _t('A90mMu1gcbQ', 'Rangume', 'Umaria', 210000),
    _t('0OrMPASl9kQ', 'Seedevi', 'Piyath Rajapakse', 225000),
    _t('0etRmROgWQE', 'Mata Himi Nathi Kandulu', 'Athula Adhikari', 240000),
    _t('izKxgHWzQ80', 'Saragaye', 'Sanuka', 235000),
  ];

  static final List<Track> kpopHits = [
    _t('gdZLi9oWNZg', 'Dynamite', 'BTS', 223000),
    _t('WMweEpGlu_U', 'Butter', 'BTS', 182000),
    _t('ioNng23DkIM', 'How You Like That', 'BLACKPINK', 183000),
    _t('2S24-y0Ij3Y', 'Kill This Love', 'BLACKPINK', 195000),
    _t('9bZkp7q19f0', 'GANGNAM STYLE', 'PSY', 253000),
    _t('i0p1bmr0EmE', 'What is Love?', 'TWICE', 210000),
    _t('ArmDp-zijuc', 'Super Shy', 'NewJeans', 155000),
    _t('TQTlCHxyuu8', 'God\'s Menu', 'Stray Kids', 188000),
    _t('IHNzOHi8sJs', 'DDU-DU DDU-DU', 'BLACKPINK', 215000),
    _t('MBdVXkSdhwU', 'DNA', 'BTS', 223000),
    _t('7C2z4GqqS5E', 'FAKE LOVE', 'BTS', 242000),
    _t('gQlMMD8auMs', 'Pink Venom', 'BLACKPINK', 193000),
  ];

  static final List<Track> hipHopHits = [
    _t('XbGs_qK2PQA', 'Rap God', 'Eminem', 363000),
    _t('_Yhyp-_hX2s', 'Lose Yourself', 'Eminem', 326000),
    _t('6ONRf7h3Mdk', 'SICKO MODE ft. Drake', 'Travis Scott', 312000),
    _t('tvTRZJ-4EyI', 'HUMBLE.', 'Kendrick Lamar', 177000),
    _t('xpVfcZ0ZcFM', 'God\'s Plan', 'Drake', 198000),
    _t('PEGccV-NOm8', 'Bodak Yellow', 'Cardi B', 223000),
    _t('4JipHEz53sU', 'Super Bass', 'Nicki Minaj', 200000),
    _t('5qm8PH4xAss', 'In Da Club', '50 Cent', 193000),
    _t('YVkUvmDQ3HY', 'Without Me', 'Eminem', 290000),
    _t('S9bCLPwzSC0', 'Mockingbird', 'Eminem', 251000),
    _t('UceaB4D0jpo', 'rockstar ft. 21 Savage', 'Post Malone', 218000),
    _t('SC4xMk98Pdc', 'Congratulations ft. Quavo', 'Post Malone', 220000),
  ];

  static final List<Track> chillHits = [
    _t('V1Pl8CzNzCw', 'lovely', 'Billie Eilish, Khalid', 200000),
    _t('2Vv-BfVoq4g', 'Perfect', 'Ed Sheeran', 263000),
    _t('k4V3Mo61fJM', 'Fix You', 'Coldplay', 295000),
    _t('hLQl3WQQoQ0', 'Someone Like You', 'Adele', 285000),
    _t('zABLecsR5UE', 'Someone You Loved', 'Lewis Capaldi', 182000),
    _t('450p7goxZqg', 'All of Me', 'John Legend', 269000),
    _t('ZmDBbnmKpqQ', 'drivers license', 'Olivia Rodrigo', 242000),
    _t('uJ_1HMAGb4k', 'Riptide', 'Vance Joy', 204000),
    _t('YQHsXMglC9A', 'Hello', 'Adele', 295000),
    _t('pB-5XG-DbAA', 'Stay With Me', 'Sam Smith', 172000),
    _t('RBumgq5yVrA', 'Let Her Go', 'Passenger', 252000),
    _t('JGwWNGJdvx8', 'Shape of You', 'Ed Sheeran', 263000),
  ];

  static final List<Track> rockHits = [
    _t('kXYiU_JCYtU', 'Numb', 'Linkin Park', 187000),
    _t('fJ9rUzIMcZQ', 'Bohemian Rhapsody', 'Queen', 359000),
    _t('hTWKbfoikeg', 'Smells Like Teen Spirit', 'Nirvana', 278000),
    _t('1w7OgIMMRc4', 'Sweet Child O\' Mine', 'Guns N\' Roses', 302000),
    _t('eVTXPUF4Oz4', 'In The End', 'Linkin Park', 216000),
    _t('v2AC41dglnM', 'Thunderstruck', 'AC/DC', 292000),
    _t('lDK9QqIzhwk', 'Livin\' On A Prayer', 'Bon Jovi', 249000),
    _t('8SbUC-UaAxE', 'November Rain', 'Guns N\' Roses', 537000),
    _t('tAGnKpE4NCI', 'Nothing Else Matters', 'Metallica', 388000),
    _t('yKNxeF4KMsY', 'Yellow', 'Coldplay', 269000),
    _t('dvgZkm1xWPE', 'Viva La Vida', 'Coldplay', 242000),
    _t('k4V3Mo61fJM', 'Fix You', 'Coldplay', 295000),
  ];

  static final List<Track> danceHits = [
    _t('IcrbM1l_BoI', 'Wake Me Up', 'Avicii', 272000),
    _t('PT2_F-1esPk', 'Closer ft. Halsey', 'The Chainsmokers', 244000),
    _t('60ItHLz5WEA', 'Faded', 'Alan Walker', 212000),
    _t('YqeW9_5kURI', 'Lean On', 'Major Lazer & DJ Snake', 176000),
    _t('JRfuAukYTKg', 'Titanium ft. Sia', 'David Guetta', 245000),
    _t('ebXbLfLACGM', 'Summer', 'Calvin Harris', 222000),
    _t('UtF6Jej8yb4', 'The Nights', 'Avicii', 190000),
    _t('ALZHF5UqnU4', 'Alone', 'Marshmello', 199000),
    _t('TUVcZfQe-Kw', 'Levitating', 'Dua Lipa', 203000),
    _t('4NRXx6U8ABQ', 'Blinding Lights', 'The Weeknd', 200000),
    _t('OPf0YbXqDm0', 'Uptown Funk', 'Mark Ronson ft. Bruno Mars', 270000),
    _t('oygrmJFKYZY', 'Don\'t Start Now', 'Dua Lipa', 183000),
  ];

  static final List<Track> rnbHits = [
    _t('34Na4j8AVgA', 'Starboy ft. Daft Punk', 'The Weeknd', 230000),
    _t('MSRcC626prw', 'Kill Bill', 'SZA', 153000),
    _t('by3yRdlQvzs', 'Location', 'Khalid', 219000),
    _t('4NRXx6U8ABQ', 'Blinding Lights', 'The Weeknd', 200000),
    _t('LjhCEhWiKXk', 'Just The Way You Are', 'Bruno Mars', 220000),
    _t('lWA2pjMjpBs', 'Diamonds', 'Rihanna', 225000),
    _t('rZbtHnsITxQ', 'No One', 'Alicia Keys', 253000),
    _t('yzTuBuRdAyA', 'The Hills', 'The Weeknd', 242000),
    _t('LDY_XyxBu8A', 'Snooze', 'SZA', 201000),
    _t('IPfJnp1guPc', 'Young Dumb & Broke', 'Khalid', 202000),
    _t('UqyT8IEBkvY', '24K Magic', 'Bruno Mars', 226000),
    _t('450p7goxZqg', 'All of Me', 'John Legend', 269000),
  ];

  static List<Track> forQuery(String query, {int limit = 12}) {
    final q = query.toLowerCase();
    List<Track> source;
    if (q.contains('bollywood')) {
      source = bollywoodHits;
    } else if (q.contains('hindi') || q.contains('tamil')) {
      source = hindiHits;
    } else if (q.contains('sinhala')) {
      source = sinhalaHits;
    } else if (q.contains('kpop') || q.contains('k-pop') || q.contains('korean')) {
      source = kpopHits;
    } else if (q.contains('hip hop') || q.contains('hip-hop') || q.contains('rap')) {
      source = hipHopHits;
    } else if (q.contains('chill') || q.contains('lofi') || q.contains('sleep') || q.contains('focus') || q.contains('ambient') || q.contains('wellness')) {
      source = chillHits;
    } else if (q.contains('rock') || q.contains('alternative') || q.contains('indie')) {
      source = rockHits;
    } else if (q.contains('dance') || q.contains('edm') || q.contains('party') || q.contains('workout')) {
      source = danceHits;
    } else if (q.contains('rnb') || q.contains('r&b') || q.contains('soul') || q.contains('love')) {
      source = rnbHits;
    } else {
      source = popularHits;
    }
    return source.take(limit).toList();
  }

  static List<Track> get allUnique {
    final seen = <String>{};
    final result = <Track>[];
    for (final list in [
      popularHits,
      bollywoodHits,
      sinhalaHits,
      kpopHits,
      hipHopHits,
      chillHits,
      rockHits,
      danceHits,
      rnbHits,
    ]) {
      for (final track in list) {
        if (seen.add(track.id)) {
          result.add(track);
        }
      }
    }
    return result;
  }

  static List<Album> newReleases({int limit = 12}) {
    return popularHits
        .take(limit)
        .map(
          (t) => Album(
            id: t.id,
            title: t.title,
            artist: t.artist,
            artworkUrl: t.artworkUrl,
            releaseDate: '2026',
            totalTracks: 1,
            tracks: [t],
          ),
        )
        .toList();
  }
}
