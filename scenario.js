/*
  物語のデータ。台詞や分岐は、このファイルだけで直せます。

  1行の書き方
    { text: "地の文" }
    { who: "凪", face: "smile", text: "台詞" }     face は下の characters にある表情名
    { bg: "laundry" }                             背景を変える
    { show: "normal" } / { hide: true }           立ち絵を出す / 消す
    { se: "pop" }                                 効果音（bell / cup / paper / pop / buzz）
    { bgm: false } / { bgm: true }                BGMを止める / また流す
    { live: 12 } / { live: false }                配信画面を出す（数字は視聴者数） / 閉じる
    { chat: ["名前", "コメント"] }                 コメント欄に1行流す
    { choice: [ { text: "選択肢", love: 1, go: "場面名" } ] }
        comment: "文" を足すと、選んだときに自分のコメントとして流れる
    { go: "場面名" }                              別の場面へ進む
    { ifLove: 4, go: "場面A", else: "場面B" }     親しさが4以上なら場面A、違えば場面B
    { end: "morning" }                            下の endings にある結末へ
*/
window.STORY = {
  id: "yonaga",
  title: "午前一時のヨナガ",
  subtitle: "眠れない夜の、恋の話",
  // 話の一覧。第二話は scenario2.js で足している
  episodes: [{ title: "第一話", name: "麦茶さんと、十二人の夜", start: "stream1", bg: "stream", love: 0 }],
  titleBg: "stream",
  myName: "麦茶", // コメント欄での主人公の名前
  maxLove: 5,
  credit: "立ち絵：わたおきば　背景：みんちりえ、ゲームまてりあるず　音楽：omfgdude、甘茶の音楽工房（いずれも加工して使用）", // 素材の作者名。タイトル画面に出る（消さないでください）

  // 素材の差し替えは、ここのファイル名を書き換えるだけです（png / webp / jpg も可）
  characters: {
    live_normal: "assets/characters/wata11_live_normal.webp",
    live_smile: "assets/characters/wata11_live_smile.webp",
    live_shy: "assets/characters/wata11_live_shy.webp",
    live_sad: "assets/characters/wata11_live_sad.webp",
    live_laugh: "assets/characters/wata11_live_laugh.webp",
    live_surprise: "assets/characters/wata11_live_surprise.webp",
    normal: "assets/characters/wata11_normal.webp",
    smile: "assets/characters/wata11_smile.webp",
    shy: "assets/characters/wata11_shy.webp",
    sad: "assets/characters/wata11_sad.webp",
    laugh: "assets/characters/wata11_laugh.webp",
    surprise: "assets/characters/wata11_surprise.webp",
  },
  // rain は雨の範囲（null なら降らない）、volume は環境音の大きさ（0〜1）、bgm はその場面で流れる曲
  backgrounds: {
    stream: { src: "assets/backgrounds/room_night.webp", rain: null, volume: 0, bgm: "assets/audio/bgm_stream.mp3" },
    laundry: { src: "assets/backgrounds/laundry_night.webp", rain: null, volume: 0.45, bgm: "assets/audio/bgm_laundry.mp3" },
    dawn: { src: "assets/backgrounds/river_dawn.webp", rain: null, volume: 0.12, bgm: "assets/audio/bgm_dawn.mp3" },
  },
  bgmVolume: 0.8, // BGM全体の大きさ（0〜1）

  endings: {
    morning: { name: "おはようの相手", note: "おやすみは、みんなのもの。おはようは、ひとりのもの。" },
    listener: { name: "十三人目の夜", note: "名前のない距離のまま、同じ声で眠る。" },
    name: { name: "呼んではいけない名前", note: "大切に預けてくれたものを、いちばん人の多い場所で落とした。" },
  },

  scenes: {
    /* ---------- いつもの配信 ---------- */
    stream1: [
      { bg: "stream" },
      { hide: true },
      { text: "午前一時。眠れない夜は、いつも同じ配信を開く。" },
      { live: 12 },
      { show: "live_normal" },
      { se: "pop" },
      { chat: ["ねこぜ", "きた"] },
      { chat: ["夜勤の人", "休憩中です"] },
      { who: "ヨナガ", face: "live_smile", text: "こんばんは、夜更かしのみなさん。ヨナガです。今夜も、眠くなるまでお付き合いします。" },
      { text: "視聴者は十二人。人気の配信とは、たぶん言えない。" },
      { text: "それでも半年近く、ほとんど毎晩この声を聴いている。コメント欄での名前は「麦茶」。最初の夜に、飲んでいたから。" },
      { who: "ヨナガ", face: "live_normal", text: "今日のお題です。「最近、ちょっとだけ救われたこと」。……小さいのでいいですよ。小さいのが、いいです。" },
      { chat: ["ねこぜ", "猫が膝にのった"] },
      { chat: ["夜勤の人", "自販機であたりが出た"] },
      { se: "pop" },
      {
        choice: [
          { text: "この声のおかげで眠れています", comment: "この声のおかげで眠れています", love: 1, go: "c_voice" },
          { text: "最後の肉まんが買えました", comment: "最後の肉まんが買えました", love: 1, go: "c_bun" },
          { text: "書かずに、聴いている", love: 0, go: "c_none" },
        ],
      },
    ],
    c_voice: [
      { who: "ヨナガ", face: "live_shy", text: "麦茶さん。「この声のおかげで」……えっと。待ってください。それ、わたしが救われるやつです。" },
      { chat: ["ねこぜ", "照れてる"] },
      { go: "stream1_end" },
    ],
    c_bun: [
      { who: "ヨナガ", face: "live_laugh", text: "麦茶さん、「最後の肉まん」。ふふ。いいなあ。それ、今日いちばんの大ニュースです。" },
      { chat: ["夜勤の人", "肉まん食べたくなった"] },
      { go: "stream1_end" },
    ],
    c_none: [
      { who: "ヨナガ", face: "live_normal", text: "麦茶さんは、今日は静かですね。……いるだけでも、ちゃんと数に入ってますからね。" },
      { text: "十二、という数字を見る。そのうちの一は、確かに自分だった。" },
      { go: "stream1_end" },
    ],
    stream1_end: [
      { who: "ヨナガ", face: "live_normal", text: "来週で、配信を始めて半年です。記念に何かしようかな。……まあ、考えておきます。" },
      { text: "最後の一言だけ、少し声が低かった。" },
      { who: "ヨナガ", face: "live_smile", text: "それじゃあ、おやすみなさい。いい夜を。" },
      { live: false },
      { hide: true },
      { go: "laundry" },
    ],

    /* ---------- 画面の外 ---------- */
    laundry: [
      { bg: "laundry" },
      { text: "翌日の夜。洗濯機が動かなくなって、近所のコインランドリーへ行った。" },
      { text: "乾燥機がひとつ、低い音で回っている。客は自分のほかに、ひとりだけ。" },
      { show: "normal" },
      { who: "先客", face: "normal", text: "あの、すみません。百円玉、余っていませんか。両替機が止まっているみたいで。" },
      { text: "手が止まった。" },
      { text: "少しかすれた語尾。息を吸ってから話し出す癖。毎晩聴いている声が、イヤホンなしで届いている。" },
      {
        choice: [
          { text: "「ヨナガさん……ですよね？」", love: 0, go: "l_call" },
          { text: "黙って百円玉を三枚、手渡す", love: 1, go: "l_coin" },
        ],
      },
    ],
    l_call: [
      { who: "先客", face: "surprise", text: "……っ。" },
      { text: "一歩、下がられた。当たり前だ。知らない人間に、画面の中の名前で呼ばれたのだから。" },
      { text: "「すみません。偶然です。追いかけたとかでは、絶対に」" },
      { who: "先客", face: "normal", text: "……両手に洗濯かごを持って追いかけてくる人は、いないと思います。信じます。" },
      { go: "l_wait" },
    ],
    l_coin: [
      { who: "先客", face: "smile", text: "助かります。……あ、二枚でよかったのに。じゃあ、これ。お釣りの代わりです。" },
      { text: "渡されたのは、のど飴だった。何も聞かずにいようと思った。ここは、配信の外だ。" },
      { go: "l_wait" },
    ],
    l_wait: [
      { text: "乾燥が終わるまで、あと二十分。同じベンチの端と端に座った。" },
      { who: "先客", face: "normal", text: "夜にひとりで、話をしているんです。画面に向かって。聴いてくれる人は、いるんですけど。" },
      { who: "先客", face: "sad", text: "顔は見えないので。ときどき、壁に向かって話している気がして。" },
      { who: "先客", face: "sad", text: "来週で半年なんです。区切りもいいし、そこで終わりにしようかな、って。" },
      {
        choice: [
          { text: "「聴いています。……麦茶、です」", love: 3, go: "l_tell" },
          { text: "「聴いている人は、きっといますよ」", love: 1, go: "l_soft" },
          { text: "「つらいなら、やめてもいいと思います」", love: 0, go: "l_quit" },
        ],
      },
    ],
    l_tell: [
      { text: "乾燥機の音が、やけに大きく聞こえた。" },
      { who: "先客", face: "shy", text: "……麦茶さん。いつも最初に「おつかれさま」って書いてくれる、あの麦茶さん？" },
      { text: "うなずくと、その人は両手で顔を覆って、指のすき間からこちらを見た。" },
      { who: "先客", face: "laugh", text: "壁じゃなかった。……どうしよう、配信よりずっと緊張しています。" },
      { go: "l_name" },
    ],
    l_soft: [
      { who: "先客", face: "smile", text: "……そうですね。いますね、きっと。" },
      { text: "ここにいます、とは言えなかった。" },
      { go: "l_name" },
    ],
    l_quit: [
      { who: "先客", face: "normal", text: "そう、ですよね。……誰かにそう言ってほしかったのかも。" },
      { text: "ほっとしたようにも、がっかりしたようにも見えた。" },
      { go: "l_name" },
    ],
    l_name: [
      { se: "buzz" },
      { text: "乾燥の終わりを知らせるブザーが鳴った。" },
      { who: "先客", face: "normal", text: "百円玉のお礼に、名前くらいは言わないと。凪です。……画面の中では使っていないほうの、名前です。" },
      { who: "凪", face: "shy", text: "だから、ここだけの話にしてください。" },
      { hide: true },
      { text: "温かい洗濯物を抱えて帰った。教えてもらった名前は、誰にも言わなかった。" },
      { go: "stream2" },
    ],

    /* ---------- 半年記念の配信 ---------- */
    stream2: [
      { bg: "stream" },
      { text: "一週間後、午前一時。いつもの配信を開いて、目を疑った。" },
      { live: 1384 },
      { show: "live_normal" },
      { se: "pop" },
      { chat: ["初見です", "切り抜きから来ました"] },
      { chat: ["るる", "声めっちゃいい"] },
      { chat: ["ねこぜ", "人が多い！？"] },
      { who: "ヨナガ", face: "live_surprise", text: "え、えっと。こんばんは、ヨナガです。千……え、千人？　わたし、部屋着なのに。" },
      { text: "先週のお題の回が、どこかで広まったらしい。コメントは、もう目で追える速さではなかった。" },
      { chat: ["とおりすがり", "本名なに？"] },
      { chat: ["るる", "顔出しして"] },
      { chat: ["夜勤の人", "ゆっくりで大丈夫ですよ"] },
      { who: "ヨナガ", face: "live_normal", text: "今日で半年です。……実は、続けるかどうか、ここで決めようと思っていました。" },
      { who: "ヨナガ", face: "live_sad", text: "いつもの人たち、まだ、いますか。" },
      { text: "カーソルが、入力欄で点滅している。" },
      {
        choice: [
          { text: "おつかれさま", comment: "おつかれさま", love: 0, go: "s_usual" },
          { text: "凪さん、やめないで", comment: "凪さん、やめないで", love: 0, go: "s_name" },
          { text: "書かずに、最後まで聴く", love: 0, go: "s_silent" },
        ],
      },
    ],

    s_usual: [
      { chat: ["とおりすがり", "おつって何が？"] },
      { text: "一行はすぐに流れて、見えなくなった。" },
      { who: "ヨナガ", face: "live_shy", text: "……あ。" },
      { who: "ヨナガ", face: "live_laugh", text: "いました。麦茶さん、おつかれさま。" },
      { who: "ヨナガ", face: "live_smile", text: "決めました。続けます。千人でも、十二人でも、同じ話をします。" },
      { chat: ["夜勤の人", "よかった"] },
      { chat: ["ねこぜ", "泣いた"] },
      { ifLove: 4, go: "dawn", else: "listener" },
    ],
    dawn: [
      { live: false },
      { hide: true },
      { text: "配信が終わっても、眠れなかった。空が白みはじめたころ、川沿いの道へ出た。" },
      { bg: "dawn" },
      { text: "遊歩道の入り口に、見覚えのある背中があった。" },
      { show: "normal" },
      { who: "凪", face: "shy", text: "……麦茶さん。洗濯物、持ってないんですね。" },
      { text: "「凪さんこそ」" },
      { who: "凪", face: "smile", text: "眠れなくて。あんなにたくさんの人がいたのに、探していたのは一行だけでした。" },
      { text: "川の向こうから、朝の光が届いた。" },
      { who: "凪", face: "normal", text: "「おやすみ」は、ヨナガとして、みんなに言います。これからも、同じように。" },
      { who: "凪", face: "shy", text: "でも、「おはよう」は、まだ誰にも言ったことがなくて。" },
      { who: "凪", face: "smile", text: "おはようございます。……よかったら、麦茶じゃないほうの名前を、教えてください。" },
      { end: "morning" },
    ],

    s_silent: [
      { chat: ["ねこぜ", "いるよ"] },
      { chat: ["夜勤の人", "います。休憩中です"] },
      { who: "ヨナガ", face: "live_smile", text: "……いた。よかった。じゃあ、もう少しだけ、続けてみます。" },
      { text: "書きかけの一行を消した。自分がいたことを、あの人は知らないままだ。" },
      { go: "listener" },
    ],
    listener: [
      { live: false },
      { hide: true },
      { text: "配信は、それからも続いた。千人の夜もあれば、十三人の夜もある。" },
      { bg: "laundry" },
      { text: "コインランドリーで顔を合わせれば、天気の話をする。配信の話は、どちらからもしない。" },
      { show: "smile" },
      { who: "凪", face: "laugh", text: "今日は、よく乾きそうですね。" },
      { text: "それだけの会話を、午前一時まで覚えている。" },
      { end: "listener" },
    ],

    s_name: [
      { chat: ["とおりすがり", "ナギ？"] },
      { chat: ["るる", "え、本名？"] },
      { chat: ["初見です", "名前バレてて草"] },
      { live: 1902 },
      { bgm: false },
      { who: "ヨナガ", face: "live_sad", text: "…………。" },
      { text: "消そうとした。けれど、流れていった文字は、もう自分の手の届くところになかった。" },
      { who: "ヨナガ", face: "live_sad", text: "すみません。今日は、ここまでにします。" },
      { live: false },
      { hide: true },
      { text: "「配信は終了しました」。黒い画面に、自分の顔だけが映っている。" },
      { bg: "laundry" },
      { text: "次の週も、その次の週も、乾燥機の前のベンチは空いたままだった。" },
      { text: "ここだけの話にしてください。あのとき確かに、うなずいたのに。" },
      { end: "name" },
    ],
  },
};
