// 나라별 '밖에서' 활동. 이름·설명은 그 나라 말로, 비용은 원화 글자(화면에서 현지 통화로 바뀜).
// 항목: [이름, 설명, 비용, 가능한 시간대(m오전 a오후 n밤 i실내), 표시]
// 표시: B 큰 이벤트, L 두 칸, M 몸 많이 씀, S 반 칸(두 개 한 칸), N 밤 칸 제외
export const CACT = {
  JP: { out: {
    calm: {
      rich: [
        ["ホテルラウンジでアフタヌーンティー", "窓辺の席でスイーツと紅茶をゆっくり楽しみます。", "2인 8~12만원", "ai", ""],
        ["美術館の企画展＋音声ガイド", "展示をゆっくり回って、気に入った一枚を言い合います。", "2인 4~6만원", "mai", "N"],
        ["和菓子づくり体験", "練り切りを一緒につくって、お茶といただきます。", "2인 6~8만원", "mai", "BN"],
        ["歌舞伎・能の観賞", "日本の伝統芸能を一緒に体験します。", "2인 10만원~", "ani", ""],
        ["ルーフトップバーで夜景", "夜景を見ながらカクテルで乾杯。", "2인 5~8만원", "n", "S"],
        ["茶室で抹茶体験", "静かな茶室で点前を味わいます。", "2인 5~7만원", "mai", "N"],
        ["プレミアムシートで映画", "ゆったり座れる席で好きな映画を。", "2인 6~8만원", "mani", ""],
        ["日帰り温泉・カップルスパ", "温かいお湯で疲れをほぐします。", "2인 15만원~", "ani", ""]
      ],
      poor: [
        ["公園でお弁当ピクニック", "レジャーシートを広げてのんびり。", "2인 1만원 안팎", "ma", "S"],
        ["ブックカフェでそれぞれ読書", "隣に座って各自好きな本を。", "2인 1~2만원", "mai", "S"],
        ["無料の展示・ギャラリー巡り", "入場無料の展示をふらりと見て回ります。", "무료", "mai", "SN"],
        ["神社・お寺をのんびり散策", "境内を歩いて、おみくじを引いてみます。", "2인 1만원 이하", "ma", "S"],
        ["街の喫茶店を2軒はしご", "それぞれ違う雰囲気のお店でひと休み。", "2인 2만원 안팎", "mani", ""],
        ["テーマを決めて写真さんぽ", "「青いもの」など決めて撮り歩きます。", "무료", "ma", "S"],
        ["夕焼けスポットで夕日を見る", "空の色が変わる時間に合わせて出かけます。", "무료", "a", "S"],
        ["商店街ぶらり＋食べ歩き", "コロッケや団子をつまみながら歩きます。", "2인 1~2만원", "ma", "SN"],
        ["川沿いの夜さんぽ", "静かな水辺をおしゃべりしながら歩きます。", "2인 1만원 이하", "n", "S"],
        ["屋台のおでん＋夜の散歩", "温かいおでんで体を温めてから歩きます。", "2인 1만원 안팎", "n", "S"]
      ]
    },
    active: {
      rich: [
        ["室内クライミング体験", "レッスンを受けて、お互い応援しながら壁を登ります。", "2인 8~10만원", "mani", "BN"],
        ["SUP・カヤック体験", "水の上でゆったり漕ぎます。天気のいい日に。", "2인 10만원~", "ma", "BN"],
        ["乗馬体験", "基本のレッスンのあと、短いコースを散歩。", "2인 15만원~", "ma", "BN"],
        ["ボウリング＋ビリヤード＋ダーツ", "ゲームを3つ続けて勝負します。", "2인 5~7만원", "ani", "B"],
        ["ロープウェイで行く近郊ドライブ", "景色のいい山道を走って、ロープウェイへ。", "2인 5~10만원", "ma", "BLN"],
        ["遊園地フリーパス", "乗り物をはしごして一日遊びます。", "2인 10~14만원", "ma", "BLN"],
        ["ゴーカート", "コースでタイムを競います。", "2인 6~10만원", "ma", "BN"],
        ["インドアゴルフのレッスン", "基本を教わって打ちっぱなしで対決。", "2인 6~10만원", "mani", "BN"]
      ],
      poor: [
        ["河川敷サイクリング", "川沿いの道を風を感じながら走ります。", "2인 1만원 이하", "man", "BN"],
        ["近所の低山ハイキング", "軽いハイキングで頂上を目指します。", "2인 1만원 이하", "m", "BLN"],
        ["公園でバドミントン・キャッチボール", "道具ひとつあればすぐ始められます。", "무료", "ma", "M"],
        ["カラオケ対決", "点数で勝負して、負けた人が一品おごり。", "2인 1만원 이하", "ani", "S"],
        ["ゲームセンター対決", "クレーンゲームや対戦ゲームで勝負。", "2인 1~2만원", "ani", "S"],
        ["城跡・遊歩道ウォーク", "歴史のある道をゆっくり歩きます。", "무료", "ma", "S"],
        ["卓球を1時間", "汗をかきながら気軽に対決。", "2인 1만원 안팎", "ani", "M"],
        ["ジョギングデート5km", "同じペースで走って、あとでアイスを。", "무료", "man", "M"]
      ]
    },
    special: {
      rich: [
        ["カップル香水づくり", "お互いをイメージした香りをブレンドします。", "2인 10~16만원", "mai", "BN"],
        ["ペアリングづくり工房", "二人で指輪やブレスレットをつくります。", "2인 10~20만원", "mai", "BN"],
        ["屋形船・クルーズ", "水の上で夜景や景色を眺めます。", "2인 10만원~", "an", "BLN"],
        ["パラグライダー", "空から景色を見下ろす特別な体験。", "2인 20만원~", "ma", "BLN"],
        ["カップルフォト撮影", "プロに撮ってもらう二人の記念写真。", "2인 15만원~", "ma", "BN"],
        ["料理教室", "二人で一品ずつ分担して仕上げます。", "2인 10~14만원", "mai", "BN"],
        ["ホテルのデイユース", "昼間だけお部屋でのんびり過ごします。", "2인 15만원~", "mai", "BLN"],
        ["脱出ゲーム＋ボードゲームのフルコース", "謎解きのあと、ボードゲームカフェへ。", "2인 5~7만원", "ani", "B"],
        ["ジャズバーでライブ", "生演奏を聴きながら一杯。", "2인 5~8만원", "ni", ""]
      ],
      poor: [
        ["行き先おまかせ電車旅", "来た電車に乗って、気になる駅で降ります。", "교통비만", "ma", "BLN"],
        ["千円プレゼントミッション", "お互いへの贈り物を1,000円以内で選びます。", "2인 2만원", "mani", "S"],
        ["小物を使ってインスタント写真", "変な小物で思い出の一枚を。", "2인 1만원 이하", "mani", "S"],
        ["コイン投げさんぽ", "表なら右、裏なら左。運に任せて歩きます。", "무료", "man", "S"],
        ["陶芸の絵付け体験", "お皿やマグカップに二人で絵を描きます。", "2인 3~5만원", "mai", "BN"],
        ["お互いのプランを入れ替えデート", "相手が考えた計画で動いてみます。", "상황 따라", "man", ""],
        ["夜市・縁日めぐり", "屋台をはしごして遊びます。", "2인 1~3만원", "n", ""],
        ["プラネタリウムで星空", "寝転んで星の解説を聞きます。", "2인 1만원 안팎", "n", ""]
      ]
    }
  } },
  US: { out: {
    calm: {
      rich: [
        ["Afternoon tea at a hotel lounge", "Sweets and a pot of tea by the window.", "2인 8~12만원", "ai", ""],
        ["Art museum exhibit + audio guide", "Wander the galleries and pick a favorite each.", "2인 4~6만원", "mai", "N"],
        ["Floral arrangement workshop", "Make a bouquet together and take it home.", "2인 10~14만원", "mai", "BN"],
        ["Symphony or opera night", "Dress up and enjoy a live performance.", "2인 10만원~", "ani", ""],
        ["Rooftop bar with skyline views", "Cocktails with the city lights.", "2인 5~8만원", "n", "S"],
        ["Winery or tasting room visit", "Taste a flight and chat on the patio.", "2인 5~7만원", "ai", "N"],
        ["Premium recliner movie theater", "Big reclining seats and a good film.", "2인 6~8만원", "mani", ""],
        ["Couples spa and massage", "Unwind with a side-by-side massage.", "2인 15만원~", "ani", ""]
      ],
      poor: [
        ["Picnic in the park", "Lay out a blanket and take it slow.", "2인 1만원 안팎", "ma", "S"],
        ["Bookstore café reading date", "Sit side by side with your own books.", "2인 1~2만원", "mai", "S"],
        ["Free museum or gallery walk", "Drop into a free exhibit and look around.", "무료", "mai", "SN"],
        ["Stroll through a garden or park", "Walk without a plan and sit on a bench.", "2인 1만원 이하", "ma", "S"],
        ["Coffee shop crawl, two stops", "Compare two very different cafés.", "2인 2만원 안팎", "mani", ""],
        ["Photo walk with a theme", "Pick a theme like “blue things” and shoot.", "무료", "ma", "S"],
        ["Sunset at a scenic overlook", "Time it for the golden hour.", "무료", "a", "S"],
        ["Farmers market + snack grazing", "Sample your way through the stalls.", "2인 1~2만원", "ma", "SN"],
        ["Waterfront evening stroll", "Walk by the water and talk.", "2인 1만원 이하", "n", "S"],
        ["Food truck dessert + night walk", "Grab something sweet, then wander.", "2인 1만원 안팎", "n", "S"]
      ]
    },
    active: {
      rich: [
        ["Indoor rock climbing class", "Learn the basics and cheer each other up the wall.", "2인 8~10만원", "mani", "BN"],
        ["Kayak or paddleboard rental", "Paddle out on calm water.", "2인 10만원~", "ma", "BN"],
        ["Horseback riding", "A short lesson, then an easy trail ride.", "2인 15만원~", "ma", "BN"],
        ["Bowling + pool + darts", "Three games, one winner.", "2인 5~7만원", "ani", "B"],
        ["Scenic drive + gondola ride", "Wind through the mountains and ride up for the view.", "2인 5~10만원", "ma", "BLN"],
        ["Theme park day pass", "Ride, snack, repeat all day.", "2인 10~14만원", "ma", "BLN"],
        ["Go-kart racing", "Race for the best lap time.", "2인 6~10만원", "ma", "BN"],
        ["Driving range golf lesson", "Get the basics, then a friendly match.", "2인 6~10만원", "mani", "BN"]
      ],
      poor: [
        ["Bike ride on a trail", "Roll along a greenway at an easy pace.", "2인 1만원 이하", "man", "BN"],
        ["Local hike", "An easy trail with a view at the top.", "2인 1만원 이하", "m", "BLN"],
        ["Frisbee or catch in the park", "All you need is one thing to throw.", "무료", "ma", "M"],
        ["Karaoke battle", "Score battle, loser buys the next round.", "2인 1만원 이하", "ani", "S"],
        ["Arcade showdown", "Skee-ball, racing, and claw machines.", "2인 1~2만원", "ani", "S"],
        ["Waterfront or greenway walk", "A long walk with a coffee in hand.", "무료", "ma", "S"],
        ["Table tennis for an hour", "A casual match that gets you sweating.", "2인 1만원 안팎", "ani", "M"],
        ["Running date, 5K", "Same pace, then ice cream after.", "무료", "man", "M"]
      ]
    },
    special: {
      rich: [
        ["Couples perfume workshop", "Blend a scent that reminds you of each other.", "2인 10~16만원", "mai", "BN"],
        ["Ring or bracelet making studio", "Make matching jewelry together.", "2인 10~20만원", "mai", "BN"],
        ["Sunset harbor cruise", "See the skyline from the water.", "2인 10만원~", "an", "BLN"],
        ["Hot air balloon ride", "Float over the landscape at sunrise.", "2인 20만원~", "ma", "BLN"],
        ["Couple photo shoot", "A pro photographer and a day to remember.", "2인 15만원~", "ma", "BN"],
        ["Cooking class", "Split a menu and cook it together.", "2인 10~14만원", "mai", "BN"],
        ["Hotel day pass", "Use a room and pool just for the daytime.", "2인 15만원~", "mai", "BLN"],
        ["Escape room + board game café", "Puzzles first, then a long game.", "2인 5~7만원", "ani", "B"],
        ["Live jazz club night", "A drink and live music.", "2인 5~8만원", "ni", ""]
      ],
      poor: [
        ["Random bus ride", "Hop on a bus and get off somewhere interesting.", "교통비만", "ma", "BLN"],
        ["$10 gift challenge", "Pick a gift for each other under ten dollars.", "2인 2만원", "mani", "S"],
        ["Photo booth with props", "Silly props, memorable strips.", "2인 1만원 이하", "mani", "S"],
        ["Coin-flip walk", "Heads left, tails right. Let luck lead.", "무료", "man", "S"],
        ["Pottery painting", "Paint a mug or plate together.", "2인 3~5만원", "mai", "BN"],
        ["Plan swap date", "Follow the plan your partner made.", "상황 따라", "man", ""],
        ["Night market or street fair", "Stall-hop and play the games.", "2인 1~3만원", "n", ""],
        ["Planetarium or public observatory night", "Look up and learn a few constellations.", "2인 1만원 안팎", "n", ""]
      ]
    }
  } }
};
