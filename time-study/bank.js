// Clock values count minutes from 12:00 on a 12-hour face. Durations do not wrap.
(() => {
  const at = (hour, minute = 0) => hour % 12 * 60 + minute;
  const wrap = minutes => (minutes + 720) % 720;
  const question = (id, start, end, [ja, spokenJa, en, spokenEn]) => ({
    id, mode: id.slice(0, -2), start, end, answer: end,
    ja: {text: ja, speech: spokenJa || ja},
    en: {text: en, speech: spokenEn || en}
  });
  const read = (id, time, ...words) => question(id, time, time, words);
  const elapsed = (id, start, end, ...words) => ({
    ...question(id, start, end, words), answer: wrap(end - start)
  });
  const shift = (id, start, delta, ...words) => ({
    ...question(id, start, wrap(start + delta), words), delta
  });
  const story = (id, start, end, ...words) => question(id, start, end, words);

  window.timeQuestions = [
    read('read01', at(7),
      'ミオさんが おきました。めざまし時計は 何時を さしていますか？',
      'ミオさんが起きました。目覚まし時計は、なんじを指していますか？',
      'Mio just woke up. What time does her alarm clock show?'),
    read('read02', at(9, 30),
      '朝の どくしょが おわりました。教室の 時計は 何時何分ですか？',
      '朝の読書が終わりました。教室の時計は、なんじなんぷんですか？',
      'Reading time is over. What time does the classroom clock show?'),
    read('read03', at(12, 15),
      'きゅう食の 時間です。時計を 見て、何時何分か こたえましょう。',
      '給食の時間です。時計を見て、なんじなんぷんか答えましょう。',
      'It’s lunchtime! Look at the clock. What time is it?'),
    read('read04', at(3, 45),
      'ケンくんは 公園に つきました。公園の 時計は 何時何分ですか？',
      'ケンくんは公園に着きました。公園の時計は、なんじなんぷんですか？',
      'Ken just got to the park. What time does the clock in the park show?'),
    read('read05', at(8, 10),
      '学校の もんが ひらきました。今、何時何分ですか？',
      '学校の門が開きました。いま、なんじなんぷんですか？',
      'The school gates just opened. What time is it now?'),
    read('read06', at(4, 25),
      'ピアノの レッスンが はじまります。何時何分に はじまりますか？',
      'ピアノのレッスンが始まります。なんじなんぷんに始まりますか？',
      'The piano lesson is starting now. What time does it start?'),
    read('read07', at(10, 55),
      '水ぞくかんで イルカが ジャンプ！ このとき 時計は 何時何分ですか？',
      '水族館でイルカがジャンプ！ このとき時計は、なんじなんぷんですか？',
      'A dolphin jumps out of the water! What time does the clock show?'),
    read('read08', at(1, 5),
      'お昼休みの チャイムが なりました。なったのは 何時何分ですか？',
      'お昼休みのチャイムが鳴りました。鳴ったのは、なんじなんぷんですか？',
      'The bell just rang for recess. What time did it ring?'),
    read('read09', at(6, 38),
      'ユキさんが 犬の さんぽから もどりました。今、何時何分ですか？',
      'ユキさんが犬の散歩から戻りました。いま、なんじなんぷんですか？',
      'Yuki just got back from walking the dog. What time is it?'),
    read('read10', at(11, 58),
      'えきに 電車が つきました。えきの 時計は 何時何分ですか？',
      '駅に電車が着きました。駅の時計は、なんじなんぷんですか？',
      'A train just arrived. What time does the station clock show?'),

    elapsed('elapsed01', at(1), at(1, 30),
      'タケくんは 1時に 家を 出て、1時30分に 図書かんに つきました。何時間何分 かかりましたか？',
      'タケくんは、いちじに家を出て、いちじさんじゅっぷんに図書館に着きました。なんじかん、なんぷんかかりましたか？',
      'Take left home at 1:00 and got to the library at 1:30. How long did it take him?',
      'Tah-kay left home at one o’clock and got to the library at one thirty. How long did it take him?'),
    elapsed('elapsed02', at(3, 10), at(3, 35),
      'リナさんは 3時10分から 3時35分まで なわとびを しました。何時間何分 とびましたか？',
      'リナさんは、さんじじゅっぷんから、さんじさんじゅうごふんまで、縄跳びをしました。なんじかん、なんぷん跳びましたか？',
      'Rina jumped rope from 3:10 to 3:35. How long did she jump rope?',
      'Rina jumped rope from three ten to three thirty-five. How long did she jump rope?'),
    elapsed('elapsed03', at(9), at(10),
      '9時に そうじを はじめて、10時に おわりました。何時間何分 そうじを しましたか？',
      'くじに掃除を始めて、じゅうじに終わりました。なんじかん、なんぷん掃除をしましたか？',
      'We started cleaning at 9:00 and finished at 10:00. How long did we clean?',
      'We started cleaning at nine o’clock and finished at ten o’clock. How long did we clean?'),
    elapsed('elapsed04', at(7, 40), at(8),
      'ケンくんは 7時40分に 家を 出て、8時に 学校に つきました。何時間何分 かかりましたか？',
      'ケンくんは、しちじよんじゅっぷんに家を出て、はちじに学校に着きました。なんじかん、なんぷんかかりましたか？',
      'Ken left home at 7:40 and got to school at 8:00. How long was his trip?',
      'Ken left home at seven forty and got to school at eight o’clock. How long was his trip?'),
    elapsed('elapsed05', at(10, 50), at(11, 15),
      '10時50分に バスに のって、11時15分に おりました。何時間何分 のっていましたか？',
      'じゅうじごじゅっぷんにバスに乗って、じゅういちじじゅうごふんに降りました。なんじかん、なんぷん乗っていましたか？',
      'We got on the bus at 10:50 and got off at 11:15. How long was the ride?',
      'We got on the bus at ten fifty and got off at eleven fifteen. How long was the ride?'),
    elapsed('elapsed06', at(2, 20), at(3, 40),
      '2時20分から 3時40分まで 友だちと サッカーを しました。何時間何分 あそびましたか？',
      'にじにじゅっぷんから、さんじよんじゅっぷんまで、友達とサッカーをしました。なんじかん、なんぷん遊びましたか？',
      'We played soccer from 2:20 to 3:40. How long did we play?',
      'We played soccer from two twenty to three forty. How long did we play?'),
    elapsed('elapsed07', at(11, 35), at(12, 15),
      '11時35分に パンを やきはじめ、12時15分に やけました。何時間何分 かかりましたか？',
      'じゅういちじさんじゅうごふんにパンを焼き始め、じゅうにじじゅうごふんに焼けました。なんじかん、なんぷんかかりましたか？',
      'Bread went into the oven at 11:35 and came out at 12:15. How long did it bake?',
      'Bread went into the oven at eleven thirty-five and came out at twelve fifteen. How long did it bake?'),
    elapsed('elapsed08', at(12, 45), at(2, 5),
      'えいがは 12時45分に はじまり、2時5分に おわりました。何時間何分の えいがですか？',
      '映画は、じゅうにじよんじゅうごふんに始まり、にじごふんに終わりました。なんじかん、なんぷんの映画ですか？',
      'A movie started at 12:45 and ended at 2:05. How long was the movie?',
      'A movie started at twelve forty-five and ended at two oh five. How long was the movie?'),
    elapsed('elapsed09', at(8, 12), at(9, 3),
      '8時12分に 電車に のり、9時3分に おりました。のっていた 時間は 何時間何分ですか？',
      'はちじじゅうにふんに電車に乗り、くじさんぷんに降りました。乗っていた時間は、なんじかん、なんぷんですか？',
      'We got on the train at 8:12 and got off at 9:03. How long was the train ride?',
      'We got on the train at eight twelve and got off at nine oh three. How long was the train ride?'),
    elapsed('elapsed10', at(10, 49), at(1, 7),
      '朝の 10時49分に 山を のぼりはじめ、昼の 1時7分に 山の 上に つきました。何時間何分 かかりましたか？',
      '朝のじゅうじよんじゅうきゅうふんに山を登り始め、昼のいちじななふんに山の上に着きました。なんじかん、なんぷんかかりましたか？',
      'We started hiking at 10:49 a.m. and reached the top at 1:07 p.m. How long did it take?',
      'We started hiking at ten forty-nine in the morning and reached the top at one oh seven in the afternoon. How long did it take?'),

    shift('shift01', at(2, 40), 15,
      '今は 2時40分です。15分後に おやつを 食べます。何時何分に 食べますか？',
      'いまは、にじよんじゅっぷんです。じゅうごふんごに、おやつを食べます。なんじなんぷんに食べますか？',
      'It’s 2:40 now. Snack time is in 15 minutes. What time is snack time?',
      'It’s two forty now. Snack time is in fifteen minutes. What time is snack time?'),
    shift('shift02', at(7, 30), -10,
      '朝ごはんは 7時30分です。10分前に おきました。おきたのは 何時何分ですか？',
      '朝ご飯は、しちじさんじゅっぷんです。じゅっぷんまえに起きました。起きたのは、なんじなんぷんですか？',
      'Breakfast is at 7:30. I got up 10 minutes before breakfast. What time did I get up?',
      'Breakfast is at seven thirty. I got up ten minutes before breakfast. What time did I get up?'),
    shift('shift03', at(9, 45), 15,
      '9時45分から 15分間 休みます。休みが おわるのは 何時何分ですか？',
      'くじよんじゅうごふんから、じゅうごふんかん休みます。休みが終わるのは、なんじなんぷんですか？',
      'Our 15-minute break starts at 9:45. What time does it end?',
      'Our fifteen-minute break starts at nine forty-five. What time does it end?'),
    shift('shift04', at(5, 10), 40,
      '5時10分に ごはんを たきはじめます。40分後に たけます。何時何分に たけますか？',
      'ごじじゅっぷんに、ご飯を炊き始めます。よんじゅっぷんごに炊けます。なんじなんぷんに炊けますか？',
      'We start cooking rice at 5:10. It will be ready in 40 minutes. What time will it be ready?',
      'We start cooking rice at five ten. It will be ready in forty minutes. What time will it be ready?'),
    shift('shift05', at(3, 5), -15,
      '3時5分に プールから 出ました。入ったのは その15分前です。何時何分に 入りましたか？',
      'さんじごふんにプールから出ました。入ったのは、そのじゅうごふんまえです。なんじなんぷんに入りましたか？',
      'I got out of the pool at 3:05. I got in 15 minutes earlier. What time did I get in?',
      'I got out of the pool at three oh five. I got in fifteen minutes earlier. What time did I get in?'),
    shift('shift06', at(11, 40), 35,
      '11時40分に えきを 出た 電車は 35分後に 海に つきます。何時何分に つきますか？',
      'じゅういちじよんじゅっぷんに駅を出た電車は、さんじゅうごふんごに海に着きます。なんじなんぷんに着きますか？',
      'A train leaves at 11:40. It gets to the beach 35 minutes later. What time does it arrive?',
      'A train leaves at eleven forty. It gets to the beach thirty-five minutes later. What time does it arrive?'),
    shift('shift07', at(12, 20), -30,
      'おべんとうを 12時20分に 食べおわりました。食べはじめたのは 30分前です。何時何分ですか？',
      'お弁当をじゅうにじにじゅっぷんに食べ終わりました。食べ始めたのは、さんじゅっぷんまえです。なんじなんぷんですか？',
      'We finished lunch at 12:20. We started eating 30 minutes earlier. What time did we start?',
      'We finished lunch at twelve twenty. We started eating thirty minutes earlier. What time did we start?'),
    shift('shift08', at(1, 30), 75,
      '1時30分に バスが 出ます。1時間15分後に 動物園に つきます。何時何分に つきますか？',
      'いちじさんじゅっぷんにバスが出ます。いちじかんじゅうごふんごに、動物園に着きます。なんじなんぷんに着きますか？',
      'The bus leaves at 1:30. It gets to the zoo 1 hour and 15 minutes later. What time does it arrive?',
      'The bus leaves at one thirty. It gets to the zoo one hour and fifteen minutes later. What time does it arrive?'),
    shift('shift09', at(8, 58), 7,
      '今は 8時58分です。あと 7分で お話の 会が はじまります。何時何分に はじまりますか？',
      'いまは、はちじごじゅうはっぷんです。あと、ななふんで、お話の会が始まります。なんじなんぷんに始まりますか？',
      'It’s 8:58 now. Story time starts in 7 minutes. What time will it start?',
      'It’s eight fifty-eight now. Story time starts in seven minutes. What time will it start?'),
    shift('shift10', at(12, 4), -16,
      'ふねが 12時4分に みなとに つきました。16分前に 出たそうです。何時何分に 出ましたか？',
      '船が、じゅうにじよんぷんに港に着きました。じゅうろっぷんまえに出たそうです。なんじなんぷんに出ましたか？',
      'A boat arrived at 12:04. It left the dock 16 minutes earlier. What time did it leave?',
      'A boat arrived at twelve oh four. It left the dock sixteen minutes earlier. What time did it leave?'),

    story('story01', at(8), at(8, 10),
      '8時から 10分間で、絵本を 3さつ よみました。よみおわったのは 何時何分ですか？',
      'はちじから、じゅっぷんかんで、絵本をさんさつ読みました。読み終わったのは、なんじなんぷんですか？',
      'I started reading at 8:00. I read 3 books in 10 minutes. What time did I finish?',
      'I started reading at eight o’clock. I finished three books in ten minutes. What time did I finish?'),
    story('story02', at(10, 15), at(10, 30),
      'バスは 10時10分と 10時30分に 出ます。10時15分に バスていに つきました。つぎの バスは 何時何分に 出ますか？',
      'バスは、じゅうじじゅっぷんと、じゅうじさんじゅっぷんに出ます。じゅうじじゅうごふんにバス停に着きました。次のバスは、なんじなんぷんに出ますか？',
      'Buses leave at 10:10 and 10:30. I get to the stop at 10:15. What time is the next bus?',
      'Buses leave at ten ten and ten thirty. I get to the stop at ten fifteen. What time is the next bus?'),
    story('story03', at(3, 30), at(3, 20),
      'えいがは 3時30分から 4時30分までです。はじまる 10分前に あつまります。何時何分に あつまりますか？',
      '映画は、さんじさんじゅっぷんから、よじさんじゅっぷんまでです。始まるじゅっぷんまえに集まります。なんじなんぷんに集まりますか？',
      'The movie runs from 3:30 to 4:30. We meet 10 minutes before it starts. What time do we meet?',
      'The movie runs from three thirty to four thirty. We meet ten minutes before it starts. What time do we meet?'),
    story('story04', at(2), at(2, 30),
      '2時から 20分間 公園で あそび、そのあと 10分 あるいて 家に つきました。何時何分に つきましたか？',
      'にじから、にじゅっぷんかん公園で遊び、そのあと、じゅっぷん歩いて家に着きました。なんじなんぷんに着きましたか？',
      'We played at the park for 20 minutes starting at 2:00. Then we walked home in 10 minutes. What time did we get home?',
      'We played at the park for twenty minutes starting at two o’clock. Then we walked home in ten minutes. What time did we get home?'),
    story('story05', at(9, 15), at(9, 45),
      '9時に 教室に 入り、9時15分から 30分間 うたの れんしゅうを しました。れんしゅうが おわったのは 何時何分ですか？',
      'くじに教室に入り、くじじゅうごふんから、さんじゅっぷんかん歌の練習をしました。練習が終わったのは、なんじなんぷんですか？',
      'We got to class at 9:00. We started singing at 9:15 and sang for 30 minutes. What time did we stop singing?',
      'We got to class at nine o’clock. We started singing at nine fifteen and sang for thirty minutes. What time did we stop singing?'),
    story('story06', at(11, 35), at(12, 10),
      '11時35分に お昼の したくを はじめました。したくに 15分、食べるのに 20分。食べおわったのは 何時何分ですか？',
      'じゅういちじさんじゅうごふんに、お昼の支度を始めました。支度に、じゅうごふん、食べるのに、にじゅっぷん。食べ終わったのは、なんじなんぷんですか？',
      'At 11:35 we started making lunch. We took 15 minutes to make it and 20 minutes to eat it. What time did we finish?',
      'At eleven thirty-five we started making lunch. We took fifteen minutes to make it and twenty minutes to eat it. What time did we finish?'),
    story('story07', at(4, 30), at(4, 5),
      'ダンスは 4時30分からです。5分前に つきたいです。家から 20分 あるきます。何時何分に 家を 出ますか？',
      'ダンスは、よじさんじゅっぷんからです。ごふんまえに着きたいです。家からにじゅっぷん歩きます。なんじなんぷんに家を出ますか？',
      'Dance class starts at 4:30. I want to arrive 5 minutes early. The walk takes 20 minutes. What time should I leave?',
      'Dance class starts at four thirty. I want to arrive five minutes early. The walk takes twenty minutes. What time should I leave?'),
    story('story08', at(1, 10), at(1, 50),
      'ふねは 1時と 1時30分に 出ます。1時10分に ついて、つぎの ふねに のります。20分 のると 何時何分に しまに つきますか？',
      '船は、いちじと、いちじさんじゅっぷんに出ます。いちじじゅっぷんに着いて、次の船に乗ります。にじゅっぷん乗ると、なんじなんぷんに島に着きますか？',
      'Boats leave at 1:00 and 1:30. We get to the dock at 1:10 and take the next boat. The trip takes 20 minutes. When do we reach the island?',
      'Boats leave at one o’clock and one thirty. We get to the dock at one ten and take the next boat. The trip takes twenty minutes. When do we reach the island?'),
    story('story09', at(12, 20), at(11, 45),
      '12時20分に 友だちと 会います。したくに 15分、家から あるいて 20分。何時何分に したくを はじめれば ぴったりに つきますか？',
      'じゅうにじにじゅっぷんに友達と会います。支度に、じゅうごふん、家から歩いて、にじゅっぷん。なんじなんぷんに支度を始めれば、ぴったりに着きますか？',
      'I’m meeting a friend at 12:20. I need 15 minutes to get ready and 20 minutes to walk there. When should I start getting ready?',
      'I’m meeting a friend at twelve twenty. I need fifteen minutes to get ready and twenty minutes to walk there. When should I start getting ready?'),
    story('story10', at(10, 55), at(11, 55),
      '10時55分に えきに つき、15分 まって 電車に のります。45分 のったら おります。おりるのは 何時何分ですか？',
      'じゅうじごじゅうごふんに駅に着き、じゅうごふん待って電車に乗ります。よんじゅうごふん乗ったら降ります。降りるのは、なんじなんぷんですか？',
      'I get to the station at 10:55 and wait 15 minutes for the train. The ride takes 45 minutes. What time do I get off?',
      'I get to the station at ten fifty-five and wait fifteen minutes for the train. The ride takes forty-five minutes. What time do I get off?')
  ];

  // Give one clue before an answer, then show the reasoning after it.
  const guides = {
    read01: [
      '長い はりが 12なら、ちょうどの 時こく。みじかい はりを 見よう。',
      'みじかい はりが 7、長い はりが 12。7時 ちょうどだね。',
      'The long hand is at 12. Look at the short hand to find the hour.',
      'The short hand points to 7 and the long hand to 12. It’s exactly 7 o’clock.'
    ],
    read02: [
      '長い はりが 下を むくと、1時間の 半分だよ。',
      '9時から はんしゅうで 30分。9時30分だね。',
      'The long hand points down. That’s half an hour.',
      'Half a turn after 9 o’clock is 30 minutes. It’s 9:30.'
    ],
    read03: [
      '長い はりを 12から 1、2、3と たどって、5分ずつ 数えよう。',
      '12時を すぎて、5、10、15分。12時15分だよ。',
      'Start at 12 and count by fives as you pass 1, 2 and 3.',
      'Count 5, 10, 15 minutes past 12. It’s 12:15.'
    ],
    read04: [
      'みじかい はりが、さいごに とおった 数字は どれかな？',
      'まだ 4には とどかないよ。長い はりは 9で 45分。3時45分だね。',
      'Which number did the short hand pass most recently?',
      'The short hand hasn’t reached 4. The long hand is at 9 for 45 minutes. It’s 3:45.'
    ],
    read05: [
      'みじかい はりで「時」、長い はりで「分」を よもう。',
      '8時から 長い はりが 5分ずつ 2つ すすんで、8時10分だよ。',
      'Use the short hand for hours and the long hand for minutes.',
      'The long hand moved two steps of 5 minutes each past 8. It’s 8:10.'
    ],
    read06: [
      '長い はりの 数字まで、5、10、15と つづけて 数えよう。',
      '4時を すぎて、5、10、15、20、25分。4時25分だよ。',
      'Count 5, 10, 15 and keep going until you reach the long hand.',
      'Count 5, 10, 15, 20, 25 minutes past 4. It’s 4:25.'
    ],
    read07: [
      '長い はりは あと 5分で 1しゅう。今は 何分かな？',
      '60分より 5分 すくないと 55分。まだ 11時の 前で、10時55分だよ。',
      'The long hand has 5 minutes left in its turn. How far has it gone?',
      '5 minutes less than 60 is 55. It’s just before 11, so it’s 10:55.'
    ],
    read08: [
      'はりが 2本とも 1の 近くだね。長い はりの 1は 何分かな？',
      '1時から 長い はりが 小さい めもり 5つ分 すすんで、1時5分だよ。',
      'Both hands are near 1. How many minutes does 1 stand for?',
      'The long hand has moved 5 little marks since 1 o’clock. It’s 1:05.'
    ],
    read09: [
      '長い はりの 7は 35分。そこから 小さい めもりを 数えよう。',
      '7の ところから 3めもりで、35分＋3分＝38分。6時38分だよ。',
      'The 7 stands for 35 minutes. Count the small marks after it.',
      'There are 3 more marks after 7. That’s 35 + 3 = 38 minutes. It’s 6:38.'
    ],
    read10: [
      '長い はりは 12まで あと 何めもり？ 60分から ひいてみよう。',
      '60分の 2分前は 58分。12時まで あと 2分で、11時58分だね。',
      'How many marks are left until the long hand reaches 12? Subtract that from 60.',
      '60 minus 2 is 58. It’s 2 minutes before noon, so it’s 11:58.'
    ],
    elapsed01: [
      '1時から 長い はりが どれだけ すすんだかな？ 1時間より みじかいときは 0時間だよ。',
      '長い はりが はんしゅう すすんだね。1時から 1時30分までは 0時間30分だよ。',
      'How far did the long hand move? Use 0 hours for less than an hour.',
      'The long hand made half a turn. From 1:00 to 1:30 is 0 hours and 30 minutes.'
    ],
    elapsed02: [
      'どちらも 3時だね。35分から、はじめの 10分を ひこう。',
      '35分−10分＝25分。とんでいたのは 0時間25分だよ。',
      'Both times are in the same hour. Subtract 10 minutes from 35 minutes.',
      '35 − 10 = 25. Rina jumped for 25 minutes.'
    ],
    elapsed03: [
      '長い はりは 12にもどったね。みじかい はりは いくつ すすんだかな？',
      '9時から 10時まで 長い はりが 1しゅう。1時間0分だよ。',
      'The long hand is back at 12. How many numbers did the short hand move?',
      'The long hand made one full turn from 9:00 to 10:00. That’s exactly 1 hour.'
    ],
    elapsed04: [
      '8時ちょうどは、7時から 60分後。40分から あと 何分かな？',
      '60分−40分＝20分。学校まで 0時間20分だね。',
      '8 o’clock is 60 minutes after 7. How many more minutes do you need after 40?',
      '60 − 40 = 20. The trip to school took 20 minutes.'
    ],
    elapsed05: [
      '11時までの 時間と、11時からの 時間に 分けて たそう。',
      '11時まで 10分。そこから 15分。10分＋15分＝25分だよ。',
      'Split the trip at 11 o’clock. Add the time before 11 to the time after 11.',
      '10 minutes to 11, then 15 more minutes. That’s 25 minutes in all.'
    ],
    elapsed06: [
      '2時20分から まず 1時間 すすめよう。3時40分まで あと 何分かな？',
      '3時20分まで 1時間。そこから 20分で、あわせて 1時間20分だね。',
      'Go forward 1 hour from 2:20. How many more minutes until 3:40?',
      'It’s 1 hour to 3:20 and then 20 more minutes. That’s 1 hour and 20 minutes.'
    ],
    elapsed07: [
      '12時ちょうどまで あと 何分？ それに 15分を たそう。',
      '12時まで 25分、12時から 15分。あわせて 40分だね。',
      'Find the minutes until 12 o’clock, then add 15 minutes.',
      '25 minutes to noon and 15 minutes after noon make 40 minutes.'
    ],
    elapsed08: [
      '12時の つぎは 1時。まず 12時45分から 1時間 すすめよう。',
      '1時45分まで 1時間。2時まで 15分、さらに 5分で、1時間20分だよ。',
      'The hour after 12 is 1. Move forward 1 hour from 12:45.',
      'It’s 1 hour to 1:45, then 15 minutes to 2 and 5 more. That’s 1 hour and 20 minutes.'
    ],
    elapsed09: [
      '8時12分から 9時までを 60分−12分で もとめよう。のこりは 何分？',
      '9時まで 48分、そこから 3分。48分＋3分＝51分だよ。',
      'Use 60 − 12 to find the minutes until 9 o’clock. What’s left after that?',
      'It’s 48 minutes to 9 and then 3 more. That’s 51 minutes in all.'
    ],
    elapsed10: [
      '11時までと、11時から 昼の 1時までと、そのあとの 3つに 分けよう。',
      '11時まで 11分、1時まで 2時間、あと 7分。あわせて 2時間18分だね。',
      'Split the hike into three parts. Count up to 11, then to 1, then to 1:07.',
      '11 minutes to 11, then 2 hours to 1, then 7 more minutes. That’s 2 hours and 18 minutes.'
    ],
    shift01: [
      '「後」は 時計を すすめるよ。40分から 5分ずつ 3回 すすめよう。',
      '40分から 45分、50分、55分。おやつは 2時55分だね。',
      'Move forward from 40 minutes. Take 3 steps of 5 minutes each.',
      'Count on from 40 to 45, 50 and 55. Snack time is at 2:55.'
    ],
    shift02: [
      '「前」は 時計を もどすよ。30分から 10分 もどそう。',
      '30分−10分＝20分。おきたのは 7時20分だよ。',
      'Before means go back. Count back 10 minutes from 30.',
      '30 − 10 = 20. I got up at 7:20.'
    ],
    shift03: [
      '45分に 15分を たすと、長い はりは どこまで すすむかな？',
      '45分＋15分＝60分。1時間は 60分だから 10時ちょうどだね。',
      'What happens to the long hand when you add 15 minutes to 45?',
      '45 + 15 = 60. That’s a whole hour, so it’s 10 o’clock.'
    ],
    shift04: [
      '5時10分から、10分ずつ 4回 すすめよう。',
      '10分＋40分＝50分。ごはんは 5時50分に たけるよ。',
      'Start at 5:10. Count forward 10 minutes at a time, 4 times.',
      '10 + 40 = 50 minutes. The rice will be ready at 5:50.'
    ],
    shift05: [
      '5分 もどると 3時。あと 何分 もどれば いいかな？',
      '3時まで 5分 もどり、もう 10分 もどると 2時50分だよ。',
      'Go back 5 minutes to 3 o’clock. How much farther back should you go?',
      'Go back 5 minutes to 3 and then 10 more minutes to 2:50.'
    ],
    shift06: [
      '12時まで 20分だよ。35分の うち、あと 何分 のこるかな？',
      '20分で 12時。35分−20分＝15分。あと 15分で 12時15分だね。',
      'It takes 20 minutes to reach 12. How much of the 35 minutes is left?',
      'It’s 20 minutes to noon. That leaves 15 more minutes, so we arrive at 12:15.'
    ],
    shift07: [
      '12時20分から 12時まで もどって、のこりの 分も もどそう。',
      '20分 もどって 12時。さらに 10分 もどると 11時50分だね。',
      'Go back from 12:20 to 12. Then go back the remaining minutes.',
      'Go back 20 minutes to noon, then 10 more minutes to 11:50.'
    ],
    shift08: [
      'まず 1時間、つぎに 15分 すすむよ。',
      '1時30分の 1時間後は 2時30分。そこから 15分後は 2時45分だよ。',
      'First go forward 1 hour, then go forward 15 minutes.',
      '1 hour after 1:30 is 2:30. Add 15 more minutes to reach 2:45.'
    ],
    shift09: [
      '9時まで 小さい めもりは いくつ？ 7分から その分を ひこう。',
      '2分で 9時。のこりの 5分を すすめると 9時5分だよ。',
      'How many little marks until 9? Subtract that many minutes from 7.',
      '2 minutes bring us to 9. The 5 minutes left bring us to 9:05.'
    ],
    shift10: [
      '12時まで 4分 もどろう。16分の うち あと 何分 もどるかな？',
      '4分 もどると 12時。あと 12分 もどると 11時48分だね。',
      'Go back 4 minutes to 12. How many of the 16 minutes are left?',
      '4 minutes back takes us to 12. Go back 12 more minutes to 11:48.'
    ],
    story01: [
      '「さつ」は 本の 数だよ。時間を あらわす 数は どれかな？',
      '3さつ ぜんぶで 10分。8時の 10分後だから 8時10分だね。',
      'Which number counts books? Which number tells you how long it took?',
      'All 3 books took 10 minutes in total. That’s 10 minutes after 8, or 8:10.'
    ],
    story02: [
      'バスていに つく 前に 出た バスには のれないね。ついた 後に 出るのは どっち？',
      '10時10分の バスは もう 出たね。つぎは 10時30分の バスだよ。',
      'You can only catch a bus that leaves after you get to the stop. Which one is that?',
      'The 10:10 bus has already left. The next bus leaves at 10:30.'
    ],
    story03: [
      '「はじまる 10分前」だから、はじまる 時こくから もどそう。',
      'はじまるのは 3時30分。そこから 10分 もどった 3時20分に あつまるよ。',
      'Find the start time of the movie, then count back 10 minutes.',
      'The movie starts at 3:30. We meet 10 minutes earlier at 3:20.'
    ],
    story04: [
      'あそぶ 時間と あるく 時間、りょうほう たしてから 時計を すすめよう。',
      '20分＋10分＝30分。2時から 30分後の 2時30分に ついたよ。',
      'Add the time at the park and the time walking home. Then move the clock forward.',
      '20 + 10 = 30 minutes. We got home 30 minutes after 2, at 2:30.'
    ],
    story05: [
      'うたいはじめたのは、教室に 入った すぐあとかな？ れんしゅうの はじめを さがそう。',
      'うたは 9時15分からだね。30分 たすと 9時45分だよ。',
      'Did we sing as soon as we arrived? Find the time we started singing.',
      'Singing started at 9:15. Add 30 minutes and we finish at 9:45.'
    ],
    story06: [
      'したくが おわったときが 食べはじめ。そこから 20分 すすめよう。',
      '11時35分から 15分で 11時50分。さらに 20分で 12時10分だよ。',
      'Find out when lunch was ready. Then add the time it took to eat.',
      'Lunch was ready 15 minutes after 11:35, at 11:50. We finished 20 minutes later at 12:10.'
    ],
    story07: [
      'まず つきたい 時こくを もとめて、あるく 時間も もどそう。',
      '5分前は 4時25分。そこから 20分 もどした 4時5分に 出よう。',
      'Find the time you want to arrive, then count back the walking time.',
      '5 minutes early means arriving at 4:25. Count back 20 minutes and leave at 4:05.'
    ],
    story08: [
      'まず のれる ふねを えらぼう。ふねが 出る 時こくから 20分だよ。',
      '1時の ふねは もう 出たね。1時30分の ふねに 20分 のって 1時50分に つくよ。',
      'Find the boat you can catch. Count 20 minutes from the time it leaves.',
      'The 1:00 boat is gone. We take the 1:30 boat and arrive 20 minutes later at 1:50.'
    ],
    story09: [
      '会う 時こくから、あるく 時間、したくの 時間の じゅんに もどそう。',
      '12時20分の 20分前は 12時。さらに 15分前の 11時45分に したくを はじめよう。',
      'From the meeting time, count back the walking time and then the time to get ready.',
      'Leave at noon to arrive at 12:20. Start getting ready 15 minutes before noon, at 11:45.'
    ],
    story10: [
      'まつ 時間と のる 時間を たすと、長い はりは 何しゅう するかな？',
      '15分＋45分＝60分で ちょうど 1時間。10時55分の 1時間後は 11時55分だね。',
      'Add the waiting time and the train ride. How many turns will the long hand make?',
      '15 + 45 = 60 minutes. Exactly 1 hour after 10:55 is 11:55.'
    ]
  };
  for (const q of window.timeQuestions) {
    [q.ja.hint, q.ja.explain, q.en.hint, q.en.explain] = guides[q.id];
  }
})();
