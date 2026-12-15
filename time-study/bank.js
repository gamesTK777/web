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
    read('read11', at(12),
      'おしろの かねが なりました。大きな 時計は 何時何分ですか？',
      'お城の鐘が鳴りました。大きな時計は、なんじなんぷんですか？',
      'The castle bells are ringing. What time does the big clock show?'),
    read('read12', at(5, 30),
      'ねこが ひるねから おきました。目を さましたのは 何時何分ですか？',
      '猫が昼寝から起きました。目を覚ましたのは、なんじなんぷんですか？',
      'The cat just woke up from a nap. What time did it wake up?'),
    read('read13', at(11, 20),
      'たからばこが ひらいたよ！ ひらいたのは 何時何分ですか？',
      '宝箱が開いたよ！ 開いたのは、なんじなんぷんですか？',
      'The treasure chest just opened! What time did it open?'),
    read('read14', at(1, 40),
      'ゆうえんちの かんらん車が うごきだしました。今、何時何分ですか？',
      '遊園地の観覧車が動き出しました。いま、なんじなんぷんですか？',
      'The Ferris wheel just started turning. What time is it now?'),
    read('read15', at(7, 50),
      '朝の バスが やってきました。バスの 時計は 何時何分ですか？',
      '朝のバスがやってきました。バスの時計は、なんじなんぷんですか？',
      'The morning bus is here. What time does the clock on the bus show?'),
    read('read16', at(10, 2),
      'お店の ドアが ひらきました。時計を 見ると 何時何分ですか？',
      'お店のドアが開きました。時計を見ると、なんじなんぷんですか？',
      'The shop doors just opened. Look at the clock. What time is it?'),
    read('read17', at(2, 17),
      '雨が やんで、空に にじが 出ました。にじが 出たのは 何時何分ですか？',
      '雨がやんで、空に虹が出ました。虹が出たのは、なんじなんぷんですか？',
      'The rain stopped and a rainbow appeared. What time did it appear?'),
    read('read18', at(3, 29),
      'ホットケーキが やけました！ やけたのは 何時何分ですか？',
      'ホットケーキが焼けました！ 焼けたのは、なんじなんぷんですか？',
      'The pancakes are ready! What time is it now?'),
    read('read19', at(9, 44),
      'うんどう会で リレーの スタートです。何時何分に スタートしましたか？',
      '運動会でリレーのスタートです。なんじなんぷんにスタートしましたか？',
      'The relay race just started. What time did it start?'),
    read('read20', at(8, 59),
      'ロケットが うちあがりました！ うちあがったのは 何時何分ですか？',
      'ロケットが打ち上がりました！ 打ち上がったのは、なんじなんぷんですか？',
      'The rocket just blasted off! What time did it blast off?'),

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
    elapsed('elapsed11', at(10, 5), at(10, 20),
      '10時5分から 10時20分まで シャボン玉を とばしました。何時間何分 あそびましたか？',
      'じゅうじごふんから、じゅうじにじゅっぷんまで、シャボン玉を飛ばしました。なんじかん、なんぷん遊びましたか？',
      'We blew bubbles from 10:05 to 10:20. How long did we play?',
      'We blew bubbles from ten oh five to ten twenty. How long did we play?'),
    elapsed('elapsed12', at(2, 30), at(4, 30),
      '2時30分に ぶどうを こおらせはじめ、4時30分に 出しました。何時間何分 こおらせましたか？',
      'にじさんじゅっぷんに、ぶどうを凍らせ始め、よじさんじゅっぷんに出しました。なんじかん、なんぷん凍らせましたか？',
      'We put grapes in the freezer at 2:30 and took them out at 4:30. How long were they in the freezer?',
      'We put grapes in the freezer at two thirty and took them out at four thirty. How long were they in the freezer?'),
    elapsed('elapsed13', at(5, 45), at(6, 20),
      '5時45分に パズルを はじめて、6時20分に できました。何時間何分 かかりましたか？',
      'ごじよんじゅうごふんにパズルを始めて、ろくじにじゅっぷんにできました。なんじかん、なんぷんかかりましたか？',
      'I started a puzzle at 5:45 and finished it at 6:20. How long did it take?',
      'I started a puzzle at five forty-five and finished it at six twenty. How long did it take?'),
    elapsed('elapsed14', at(11, 55), at(12, 5),
      '11時55分に ならび、12時5分に アイスを かえました。何時間何分 まちましたか？',
      'じゅういちじごじゅうごふんに並び、じゅうにじごふんにアイスを買えました。なんじかん、なんぷん待ちましたか？',
      'I got in line at 11:55 and got my ice cream at 12:05. How long did I wait?',
      'I got in line at eleven fifty-five and got my ice cream at twelve oh five. How long did I wait?'),
    elapsed('elapsed15', at(12, 25), at(1, 30),
      '12時25分から 1時30分まで すなで おしろを 作りました。何時間何分 かかりましたか？',
      'じゅうにじにじゅうごふんから、いちじさんじゅっぷんまで、砂でお城を作りました。なんじかん、なんぷんかかりましたか？',
      'We built a sandcastle from 12:25 to 1:30. How long did it take?',
      'We built a sandcastle from twelve twenty-five to one thirty. How long did it take?'),
    elapsed('elapsed16', at(8, 37), at(8, 55),
      '8時37分から 8時55分まで 花だんに 水を あげました。何時間何分 かかりましたか？',
      'はちじさんじゅうななふんから、はちじごじゅうごふんまで、花壇に水をあげました。なんじかん、なんぷんかかりましたか？',
      'I watered the flowers from 8:37 to 8:55. How long did it take?',
      'I watered the flowers from eight thirty-seven to eight fifty-five. How long did it take?'),
    elapsed('elapsed17', at(6, 58), at(7, 11),
      '6時58分に おじいさんに 電話を かけ、7時11分に 切りました。何時間何分 話しましたか？',
      'ろくじごじゅうはっぷんに、おじいさんに電話をかけ、しちじじゅういっぷんに切りました。なんじかん、なんぷん話しましたか？',
      'I called Grandpa at 6:58 and hung up at 7:11. How long did we talk?',
      'I called Grandpa at six fifty-eight and hung up at seven eleven. How long did we talk?'),
    elapsed('elapsed18', at(9, 28), at(10, 42),
      '9時28分に いちごがりを はじめ、10時42分に おわりました。何時間何分 いちごを とりましたか？',
      'くじにじゅうはっぷんに、いちご狩りを始め、じゅうじよんじゅうにふんに終わりました。なんじかん、なんぷんいちごを採りましたか？',
      'We picked strawberries from 9:28 to 10:42. How long did we pick berries?',
      'We picked strawberries from nine twenty-eight to ten forty-two. How long did we pick berries?'),
    elapsed('elapsed19', at(11, 47), at(1, 24),
      '朝の 11時47分から 昼の 1時24分まで スケートを しました。何時間何分 すべりましたか？',
      '朝のじゅういちじよんじゅうななふんから、昼のいちじにじゅうよんぷんまで、スケートをしました。なんじかん、なんぷん滑りましたか？',
      'We went skating from 11:47 a.m. to 1:24 p.m. How long did we skate?',
      'We went skating from eleven forty-seven in the morning to one twenty-four in the afternoon. How long did we skate?'),
    elapsed('elapsed20', at(3, 26), at(6, 2),
      '3時26分に ひこうきが とび立ち、6時2分に つきました。何時間何分 とんでいましたか？',
      'さんじにじゅうろっぷんに飛行機が飛び立ち、ろくじにふんに着きました。なんじかん、なんぷん飛んでいましたか？',
      'Our plane took off at 3:26 and landed at 6:02. How long was the flight?',
      'Our plane took off at three twenty-six and landed at six oh two. How long was the flight?'),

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
    shift('shift11', at(3, 30), 20,
      '3時30分に クッキーを やきはじめます。20分後に やけます。何時何分に やけますか？',
      'さんじさんじゅっぷんにクッキーを焼き始めます。にじゅっぷんごに焼けます。なんじなんぷんに焼けますか？',
      'The cookies go in the oven at 3:30. They bake for 20 minutes. What time will they be ready?',
      'The cookies go in the oven at three thirty. They bake for twenty minutes. What time will they be ready?'),
    shift('shift12', at(5, 45), -25,
      '5時45分に 絵が できました。かきはじめたのは 25分前です。何時何分に はじめましたか？',
      'ごじよんじゅうごふんに絵ができました。描き始めたのは、にじゅうごふんまえです。なんじなんぷんに始めましたか？',
      'I finished my drawing at 5:45. I started 25 minutes earlier. What time did I start?',
      'I finished my drawing at five forty-five. I started twenty-five minutes earlier. What time did I start?'),
    shift('shift13', at(10, 55), 30,
      '10時55分に 家を 出ます。30分後に いけに つきます。何時何分に つきますか？',
      'じゅうじごじゅうごふんに家を出ます。さんじゅっぷんごに池に着きます。なんじなんぷんに着きますか？',
      'We leave home at 10:55. We reach the pond 30 minutes later. What time do we get there?',
      'We leave home at ten fifty-five. We reach the pond thirty minutes later. What time do we get there?'),
    shift('shift14', at(12), -45,
      '12時に おまつりが はじまります。45分前に お店を ひらきます。何時何分に ひらきますか？',
      'じゅうにじにお祭りが始まります。よんじゅうごふんまえにお店を開きます。なんじなんぷんに開きますか？',
      'The festival starts at 12:00. Our stand opens 45 minutes earlier. When does our stand open?',
      'The festival starts at twelve o’clock. Our stand opens forty-five minutes earlier. When does our stand open?'),
    shift('shift15', at(11, 45), 50,
      '11時45分に 水ぞくかんに 入ります。50分後に ペンギンの おさんぽが はじまります。何時何分ですか？',
      'じゅういちじよんじゅうごふんに水族館に入ります。ごじゅっぷんごに、ペンギンのお散歩が始まります。なんじなんぷんですか？',
      'We enter the aquarium at 11:45. The penguin parade starts 50 minutes later. What time does it start?',
      'We enter the aquarium at eleven forty-five. The penguin parade starts fifty minutes later. What time does it start?'),
    shift('shift16', at(1, 15), -50,
      '1時15分に かくれんぼを やめました。はじめたのは 50分前です。何時何分に はじめましたか？',
      'いちじじゅうごふんに、かくれんぼをやめました。始めたのは、ごじゅっぷんまえです。なんじなんぷんに始めましたか？',
      'We stopped playing hide-and-seek at 1:15. We started 50 minutes earlier. When did we start?',
      'We stopped playing hide-and-seek at one fifteen. We started fifty minutes earlier. When did we start?'),
    shift('shift17', at(9, 25), -80,
      '9時25分に キャンプじょうに つきました。家を 出たのは 1時間20分前です。何時何分に 出ましたか？',
      'くじにじゅうごふんにキャンプ場に着きました。家を出たのは、いちじかんにじゅっぷんまえです。なんじなんぷんに出ましたか？',
      'We got to camp at 9:25. We left home 1 hour and 20 minutes earlier. What time did we leave?',
      'We got to camp at nine twenty-five. We left home one hour and twenty minutes earlier. What time did we leave?'),
    shift('shift18', at(7, 53), 19,
      '今は 7時53分です。あと 19分で アニメが はじまります。何時何分に はじまりますか？',
      'いまは、しちじごじゅうさんぷんです。あと、じゅうきゅうふんでアニメが始まります。なんじなんぷんに始まりますか？',
      'It’s 7:53. My cartoon starts in 19 minutes. What time does it start?',
      'It’s seven fifty-three. My cartoon starts in nineteen minutes. What time does it start?'),
    shift('shift19', at(12, 8), -29,
      '12時8分に 雪が やみました。雪が ふりはじめたのは 29分前です。何時何分に ふりはじめましたか？',
      'じゅうにじはっぷんに雪がやみました。雪が降り始めたのは、にじゅうきゅうふんまえです。なんじなんぷんに降り始めましたか？',
      'It stopped snowing at 12:08. It started 29 minutes earlier. What time did it start snowing?',
      'It stopped snowing at twelve oh eight. It started twenty-nine minutes earlier. What time did it start snowing?'),
    shift('shift20', at(11, 56), 68,
      '11時56分に 出た きゅう行電車は 1時間8分後に つきます。つくのは 何時何分ですか？',
      'じゅういちじごじゅうろっぷんに出た急行電車は、いちじかんはっぷんごに着きます。着くのは、なんじなんぷんですか？',
      'The express train leaves at 11:56. The ride takes 1 hour and 8 minutes. What time does the train arrive?',
      'The express train leaves at eleven fifty-six. The ride takes one hour and eight minutes. What time does the train arrive?'),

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
      'I get to the station at ten fifty-five and wait fifteen minutes for the train. The ride takes forty-five minutes. What time do I get off?'),
    story('story11', at(11), at(11, 15),
      'ライオンの ごはんは 10時、パンダは 11時です。パンダは 15分で 食べおわります。何時何分に 食べおわりますか？',
      'ライオンのご飯は、じゅうじ。パンダは、じゅういちじです。パンダは、じゅうごふんで食べ終わります。なんじなんぷんに食べ終わりますか？',
      'Lions eat at 10:00 and pandas eat at 11:00. The pandas take 15 minutes to eat. When do the pandas finish?',
      'Lions eat at ten o’clock and pandas eat at eleven o’clock. The pandas take fifteen minutes to eat. When do the pandas finish?'),
    story('story12', at(5), at(4, 50),
      '図書かんは 5時に、本屋は 6時に しまります。図書かんが しまる 10分前に なる ベルは 何時何分に なりますか？',
      '図書館は、ごじに、本屋は、ろくじに閉まります。図書館が閉まるじゅっぷんまえに鳴るベルは、なんじなんぷんに鳴りますか？',
      'The library closes at 5:00 and the bookstore at 6:00. A bell rings 10 minutes before the library closes. When does it ring?',
      'The library closes at five o’clock and the bookstore at six o’clock. A bell rings ten minutes before the library closes. When does it ring?'),
    story('story13', at(10, 20), at(11, 5),
      '人形げきは 10時10分と 10時40分からです。10時20分に ついて、つぎの げきを 25分間 見ます。おわるのは 何時何分ですか？',
      '人形劇は、じゅうじじゅっぷんと、じゅうじよんじゅっぷんからです。じゅうじにじゅっぷんに着いて、次の劇をにじゅうごふんかん見ます。終わるのは、なんじなんぷんですか？',
      'Puppet shows start at 10:10 and 10:40. We arrive at 10:20 and watch the next show. It lasts 25 minutes. When does it end?',
      'Puppet shows start at ten ten and ten forty. We arrive at ten twenty and watch the next show. It lasts twenty-five minutes. When does it end?'),
    story('story14', at(3, 5), at(3),
      'うちの 時計は いつも 5分 すすんで います。今、3時5分を さしています。本とうは 何時何分ですか？',
      'うちの時計は、いつも、ごふん進んでいます。いま、さんじごふんを指しています。本当は、なんじなんぷんですか？',
      'Our clock is always 5 minutes fast. It shows 3:05. What time is it really?',
      'Our clock is always five minutes fast. It shows three oh five. What time is it really?'),
    story('story15', at(10), at(10, 40),
      'まほうの たねを 10時に まきます。20分後に めが 出て、その 20分後に 花が さきます。何時何分に さきますか？',
      '魔法の種を、じゅうじにまきます。にじゅっぷんごに芽が出て、その、にじゅっぷんごに花が咲きます。なんじなんぷんに咲きますか？',
      'We plant a magic seed at 10:00. It sprouts 20 minutes later. A flower opens 20 minutes after that. When does it open?',
      'We plant a magic seed at ten o’clock. It sprouts twenty minutes later. A flower opens twenty minutes after that. When does it open?'),
    story('story16', at(4, 45), at(5, 5),
      '4時45分から 先に ぼくが 8分、つぎに いもうとが 12分 ブランコに のります。いもうとが おりるのは 何時何分ですか？',
      'よじよんじゅうごふんから、先に僕が、はっぷん、次に妹が、じゅうにふん、ブランコに乗ります。妹が降りるのは、なんじなんぷんですか？',
      'At 4:45 I take a turn on the swing for 8 minutes. Then my sister swings for 12 minutes. When does she get off?',
      'At four forty-five I take a turn on the swing for eight minutes. Then my sister swings for twelve minutes. When does she get off?'),
    story('story17', at(7, 15), at(7, 45),
      '花火は 7時15分からの よていでした。雨で 10分 おくれて はじまり、20分間 つづきました。おわったのは 何時何分ですか？',
      '花火は、しちじじゅうごふんからの予定でした。雨で、じゅっぷん遅れて始まり、にじゅっぷんかん続きました。終わったのは、なんじなんぷんですか？',
      'The fireworks were set for 7:15. Rain delayed the start by 10 minutes. The show lasted 20 minutes. When did it end?',
      'The fireworks were set for seven fifteen. Rain delayed the start by ten minutes. The show lasted twenty minutes. When did it end?'),
    story('story18', at(11, 50), at(12, 25),
      '11時50分から 15分間 ドッジボールを します。5分 休んで、また 15分間 あそびます。おわるのは 何時何分ですか？',
      'じゅういちじごじゅっぷんから、じゅうごふんかんドッジボールをします。ごふん休んで、また、じゅうごふんかん遊びます。終わるのは、なんじなんぷんですか？',
      'We play dodgeball for 15 minutes starting at 11:50. We rest for 5 minutes, then play for 15 more minutes. When do we finish?',
      'We play dodgeball for fifteen minutes starting at eleven fifty. We rest for five minutes, then play for fifteen more minutes. When do we finish?'),
    story('story19', at(12, 56), at(1, 4),
      'ふしぎな 時計は いつも 8分 おくれて います。時計は 12時56分を さしています。本とうは 何時何分ですか？',
      '不思議な時計は、いつも、はっぷん遅れています。時計は、じゅうにじごじゅうろっぷんを指しています。本当は、なんじなんぷんですか？',
      'A magic clock is always 8 minutes slow. It shows 12:56. What time is it really?',
      'A magic clock is always eight minutes slow. It shows twelve fifty-six. What time is it really?'),
    story('story20', at(1, 10), at(12, 35),
      'パレードは 1時10分に はじまります。10分前に つきたいです。バスで 25分 かかります。何時何分に 出る バスが ぴったりですか？',
      'パレードは、いちじじゅっぷんに始まります。じゅっぷんまえに着きたいです。バスで、にじゅうごふんかかります。なんじなんぷんに出るバスがぴったりですか？',
      'The parade starts at 1:10. We want to arrive 10 minutes early. The bus ride takes 25 minutes. When should our bus leave?',
      'The parade starts at one ten. We want to arrive ten minutes early. The bus ride takes twenty-five minutes. When should our bus leave?')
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
    read11: [
      'はりが かさなって いるよ。長い はりも みじかい はりも どこを さしているかな？',
      '2本の はりが どちらも 12を さすのは、12時ちょうどだね。',
      'The hands are on top of each other. Where are they both pointing?',
      'Both hands point to 12. It’s exactly 12 o’clock.'
    ],
    read12: [
      'みじかい はりは 5と 6の まん中だね。長い はりは 何分かな？',
      '5時から 長い はりが はんしゅう。5時30分だよ。',
      'The short hand is halfway between 5 and 6. How many minutes have passed?',
      'The long hand has made half a turn since 5 o’clock. It’s 5:30.'
    ],
    read13: [
      '長い はりの 4まで、ゆびで 5分ずつ 数えてみよう。',
      '11時から 5、10、15、20分 すすんだね。11時20分だよ。',
      'Point to each number from 1 to 4 as you count by fives.',
      'Count 5, 10, 15, 20 minutes after 11. It’s 11:20.'
    ],
    read14: [
      'みじかい はりは もう 2に ついたかな？ 長い はりの 6は 30分だよ。',
      'まだ 1時台だね。30分から 5分ずつ 2つ すすんで、1時40分だよ。',
      'Has the short hand reached 2 yet? The 6 stands for 30 minutes.',
      'It’s still between 1 and 2. Count 30, 35, 40 minutes. It’s 1:40.'
    ],
    read15: [
      '長い はりは あと 10分で 1しゅう。みじかい はりは どの 数字の 手前かな？',
      '60分−10分＝50分。もうすぐ 8時だから、今は 7時50分だね。',
      'There are 10 minutes left in the hour. What hour is coming next?',
      '60 − 10 = 50. The next hour is 8, so it’s 7:50.'
    ],
    read16: [
      '長い はりは 12を 少し すぎたね。小さい めもりを 1つずつ 数えよう。',
      '10時から 2めもり すすんだよ。1めもりが 1分で、10時2分だね。',
      'The long hand is just past 12. Count each small mark from 12.',
      'Each mark is 1 minute. It’s 2 marks past 10 o’clock, or 10:02.'
    ],
    read17: [
      '長い はりが 3なら 15分。3から 何めもり すすんだかな？',
      '3から 2めもり。15分＋2分＝17分だから、2時17分だね。',
      'The 3 stands for 15 minutes. How many marks past 3 is the long hand?',
      '2 more marks give us 15 + 2 = 17 minutes. It’s 2:17.'
    ],
    read18: [
      '長い はりは 6まで あと 何めもり？ 30分から ひいてみよう。',
      '30分の 1分前は 29分。みじかい はりは 3を すぎて、3時29分だよ。',
      'How many marks to go until 6? Take that many away from 30 minutes.',
      '1 minute before the half hour is 29 minutes past the hour. It’s 3:29.'
    ],
    read19: [
      '長い はりの 8は 40分。そこから 小さい めもりを たどろう。',
      '9時を すぎて、40分の あと 4めもり。9時44分だよ。',
      'The 8 stands for 40 minutes. Count the little marks after 8.',
      '4 marks past 8 means 40 + 4 = 44 minutes. It’s 9:44.'
    ],
    read20: [
      'みじかい はりは 9の 手前。長い はりは 12まで あと 何分かな？',
      '9時まで あと 1分。60分−1分＝59分だから、8時59分だね。',
      'The short hand is just before 9. How many minutes until the long hand reaches 12?',
      '1 minute to go until 9 o’clock. That’s 60 − 1 = 59 minutes past 8, or 8:59.'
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
    elapsed11: [
      '長い はりが 1から 4まで すすむよ。5分ずつ 何回かな？',
      '5分から 20分まで、5分ずつ 3回。15分 あそんだよ。',
      'The long hand goes from 1 to 4. How many 5-minute steps is that?',
      'It takes 3 steps of 5 minutes to get from 10:05 to 10:20. That’s 15 minutes.'
    ],
    elapsed12: [
      '2時30分から 3時30分で 1時間。あと 何時間かな？',
      '3時30分まで 1時間、4時30分まで もう 1時間。あわせて 2時間だね。',
      'It’s 1 hour from 2:30 to 3:30. How much longer until 4:30?',
      '1 hour to 3:30 and 1 more hour to 4:30 make 2 hours.'
    ],
    elapsed13: [
      '5時45分から 6時までの 時間に、20分を たそう。',
      '6時まで 15分。そこから 20分で、15分＋20分＝35分だよ。',
      'Count the minutes up to 6 o’clock, then add 20 minutes.',
      'It’s 15 minutes to 6 and 20 minutes after 6. That’s 35 minutes in all.'
    ],
    elapsed14: [
      '12時の 前と 後で、まった 時間は 同じだよ。何分ずつかな？',
      '12時まで 5分、12時からも 5分。あわせて 10分だよ。',
      'You waited just as long before noon as after it. How long was each part?',
      '5 minutes before noon plus 5 minutes after noon make 10 minutes.'
    ],
    elapsed15: [
      '1時間後は 1時25分だよ。おしろが できるまで あと 何分？',
      '1時25分まで 1時間。あと 5分で 1時30分。あわせて 1時間5分だね。',
      '1 hour later it’s 1:25. How many minutes until the sandcastle is done?',
      '1 hour to 1:25 and 5 more minutes to 1:30 make 1 hour and 5 minutes.'
    ],
    elapsed16: [
      'まず 37分から 40分まで、つぎに 40分から 55分まで 数えよう。',
      '40分まで 3分、55分まで あと 15分。3分＋15分＝18分だね。',
      'Count from 37 to 40, then from 40 to 55.',
      '3 minutes to 8:40 and 15 minutes to 8:55 make 18 minutes.'
    ],
    elapsed17: [
      '6時58分から 7時までの 時間を わすれずに たそう。',
      '7時まで 2分、7時から 11分。あわせて 13分 話したよ。',
      'Include the time between 6:58 and 7 o’clock when you add the minutes.',
      '2 minutes before 7 and 11 minutes after 7 make a 13-minute call.'
    ],
    elapsed18: [
      '9時28分の 1時間後は 何時？ そこから 42分までの 時間を もとめよう。',
      '10時28分まで 1時間。42分−28分＝14分で、あわせて 1時間14分だよ。',
      'Go 1 hour past 9:28, then count the minutes until 10:42.',
      'It’s 1 hour to 10:28, then 42 − 28 = 14 more minutes. That’s 1 hour and 14 minutes.'
    ],
    elapsed19: [
      '12時までの 分と、12時から 1時までの 1時間と、1時の あとの 分を たそう。',
      '12時まで 13分、1時まで 1時間、あと 24分。あわせて 1時間37分だね。',
      'Count up to noon, then from noon to 1, then from 1 to 1:24.',
      '13 minutes to noon, 1 hour to 1 and 24 more minutes make 1 hour and 37 minutes.'
    ],
    elapsed20: [
      '4時まで 何分かな？ 4時から 6時までと、そのあとの 時間も たそう。',
      '4時まで 34分、6時まで 2時間、あと 2分。あわせて 2時間36分だよ。',
      'How long until 4? Then count the hours to 6 and the minutes after that.',
      '34 minutes to 4, 2 hours to 6 and 2 minutes to land make 2 hours and 36 minutes.'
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
    shift11: [
      '長い はりが 6から すすむよ。5分ずつ 4回 数えよう。',
      '30分から 35分、40分、45分、50分。3時50分に やけるよ。',
      'Start the long hand at 6 and move forward in 4 steps of 5 minutes.',
      'Count on from 30 to 35, 40, 45 and 50. The cookies are ready at 3:50.'
    ],
    shift12: [
      'かきはじめは 前の 時こく。45分から 25分 もどそう。',
      '45分−25分＝20分。かきはじめたのは 5時20分だね。',
      'The start was earlier. Count back 25 minutes from 45.',
      '45 − 25 = 20. I started drawing at 5:20.'
    ],
    shift13: [
      '11時まで 5分だね。30分の うち、あと 何分 すすめるかな？',
      '5分で 11時。のこりの 25分を すすめて 11時25分だよ。',
      'It takes 5 minutes to get to 11. How much of the 30 minutes is left?',
      '5 minutes to 11 leaves 25 minutes to go. We get to the pond at 11:25.'
    ],
    shift14: [
      '11時から 12時までは 60分。60分から 45分 もどしてみよう。',
      '60分−45分＝15分。11時から 15分 すすんだ 11時15分だね。',
      'There are 60 minutes from 11 to 12. Take 45 of them away.',
      '60 − 45 = 15. That’s 15 minutes past 11, or 11:15.'
    ],
    shift15: [
      '11時45分から 12時まで すすめて、のこりの 分を たそう。',
      '15分で 12時。50分−15分＝35分だから、12時35分に はじまるよ。',
      'Go from 11:45 to noon first. Then add the minutes you have left.',
      'It takes 15 minutes to reach noon. That leaves 50 − 15 = 35 minutes, so it’s 12:35.'
    ],
    shift16: [
      '1時15分から 1時まで もどそう。1時の 前は 12時台だよ。',
      '15分 もどって 1時。あと 35分 もどると 12時25分だよ。',
      'Go back to 1 o’clock. The hour before 1 is 12.',
      '15 minutes back takes us to 1. Go back 35 more minutes to 12:25.'
    ],
    shift17: [
      'さきに 1時間 もどしてから、20分 もどそう。',
      '9時25分の 1時間前は 8時25分。さらに 20分前は 8時5分だね。',
      'Go back 1 hour first. Then go back 20 minutes.',
      '1 hour before 9:25 is 8:25. Go back 20 more minutes to 8:05.'
    ],
    shift18: [
      '8時までの 分を 19分から ひこう。のこりは 何分かな？',
      '7分で 8時。19分−7分＝12分で、8時12分に はじまるよ。',
      'How long until 8 o’clock? Subtract those minutes from 19.',
      '7 minutes to 8 leaves 19 − 7 = 12 more minutes. The cartoon starts at 8:12.'
    ],
    shift19: [
      '12時まで 8分 もどるよ。あと 何分 もどすかな？',
      '29分−8分＝21分。12時から あと 21分 もどすと 11時39分だね。',
      'Go back 8 minutes to 12 o’clock. How much farther back should you go?',
      '29 − 8 = 21. Count back 21 minutes from noon to get 11:39.'
    ],
    shift20: [
      '1時間後は 12時56分。そのあと 8分 すすむ とちゅうで 1時を とおるよ。',
      '12時56分から 4分で 1時。のこり 4分も すすめると 1時4分だね。',
      'After 1 hour it’s 12:56. You’ll pass 1 o’clock as you add 8 minutes.',
      'From 12:56 it takes 4 minutes to get to 1. Another 4 minutes brings us to 1:04.'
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
    ],
    story11: [
      'きかれているのは パンダの ことだね。パンダが 食べはじめる 時こくを さがそう。',
      'パンダは 11時から 食べるよ。15分後は 11時15分だね。',
      'Which animal is the question about? Find the time when the pandas start eating.',
      'The pandas start at 11 o’clock. They finish 15 minutes later at 11:15.'
    ],
    story12: [
      '図書かんの しまる 時こくを さがして、10分 もどそう。',
      '図書かんは 5時に しまるよ。10分前の 4時50分に ベルが なるね。',
      'Look for the time the library closes. Count back 10 minutes.',
      'The library closes at 5. The bell rings 10 minutes earlier at 4:50.'
    ],
    story13: [
      'ついた 後に はじまる げきは どっち？ はじまりから 25分 すすめよう。',
      '10時40分からの げきだね。20分で 11時、あと 5分で 11時5分だよ。',
      'Which show starts after we arrive? Add 25 minutes to its start time.',
      'The next show starts at 10:40. It’s 20 minutes to 11, then 5 more to 11:05.'
    ],
    story14: [
      '時計の ほうが 先に すすんで いるよ。本とうの 時こくに もどそう。',
      '時計が 5分 先だから、3時5分から 5分 もどした 3時ちょうどが 正しいよ。',
      'A fast clock is ahead of the real time. Which way should you move the hands?',
      'The clock is 5 minutes ahead. Go back 5 minutes from 3:05 to get 3 o’clock.'
    ],
    story15: [
      'めが 出るまでと、花が さくまで。20分を 何回 たすのかな？',
      '10時20分に めが 出るよ。その 20分後の 10時40分に 花が さくね。',
      'First the seed sprouts. Then the flower opens. How many times do you add 20 minutes?',
      'The seed sprouts at 10:20. The flower opens 20 minutes later at 10:40.'
    ],
    story16: [
      'じゅんばんに のるから、2人の のった 時間を たしてみよう。',
      '8分＋12分＝20分。4時45分の 20分後だから 5時5分だね。',
      'They take turns. Add the time each child spends on the swing.',
      '8 + 12 = 20 minutes. 20 minutes after 4:45 is 5:05.'
    ],
    story17: [
      '雨で おくれた 分を たして、花火が 本とうに はじまった 時こくを もとめよう。',
      '10分 おくれて 7時25分に はじまったよ。20分後の 7時45分に おわったね。',
      'Add the delay to the planned time to find when the fireworks really began.',
      'The 10-minute delay means the show began at 7:25. It ended 20 minutes later at 7:45.'
    ],
    story18: [
      'あそぶ 時間は 2回分。あいだの 休みも わすれずに たそう。',
      '15分＋5分＋15分＝35分。11時50分から 35分後は 12時25分だよ。',
      'Count both rounds of play and the break in between.',
      '15 + 5 + 15 = 35 minutes. 35 minutes after 11:50 is 12:25.'
    ],
    story19: [
      '時計が おくれていると、本とうの 時こくは 時計より 先だよ。',
      '8分 すすめよう。12時56分から 4分で 1時、あと 4分で 1時4分だね。',
      'A slow clock is behind. The real time is later than the time you see.',
      'Go forward 8 minutes. It’s 4 minutes to 1 o’clock, then 4 more to 1:04.'
    ],
    story20: [
      'パレードの はじまりから 10分 もどして、さらに バスに のる 分も もどそう。',
      '1時10分の 10分前は 1時。そこから 25分前の 12時35分に 出ると ぴったりだね。',
      'Go back 10 minutes from the start of the parade. Then count back the bus ride.',
      'To arrive at 1 o’clock, take the bus that leaves 25 minutes earlier at 12:35.'
    ]
  };
  for (const q of window.timeQuestions) {
    [q.ja.hint, q.ja.explain, q.en.hint, q.en.explain] = guides[q.id];
  }
})();
