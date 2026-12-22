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
  } },
  GB: { out: {
      calm: {
        rich: [
          ["Afternoon tea at a classic hotel", "Scones, sandwiches and a proper pot of tea.", "2인 8~12만원", "ai", ""],
          ["Special exhibition at a major gallery", "Take your time and pick a favorite each.", "2인 4~6만원", "mai", "N"],
          ["Flower arranging workshop", "Make a bouquet together and take it home.", "2인 10~14만원", "mai", "BN"],
          ["West End show or live theatre", "Dress up and catch a performance.", "2인 10만원~", "ani", ""],
          ["Rooftop bar over the skyline", "Cocktails with the city lights below.", "2인 5~8만원", "n", "S"],
          ["Whisky or gin tasting", "Sample a flight and learn what you like.", "2인 5~7만원", "ai", "N"],
          ["Cinema with premium seats", "Big reclining seats and a good film.", "2인 6~8만원", "mani", ""],
          ["Couples spa afternoon", "Unwind with a side-by-side massage.", "2인 15만원~", "ani", ""]
        ],
        poor: [
          ["Picnic in the park", "Lay out a blanket and take it slow.", "2인 1만원 안팎", "ma", "S"],
          ["Bookshop café reading date", "Sit side by side with your own books.", "2인 1~2만원", "mai", "S"],
          ["Free museum hopping", "Drop into a free museum and wander.", "무료", "mai", "SN"],
          ["Stroll through a royal park", "Walk with no plan and feed the ducks.", "2인 1만원 이하", "ma", "S"],
          ["Coffee shop crawl, two stops", "Compare two very different cafés.", "2인 2만원 안팎", "mani", ""],
          ["Photo walk with a theme", "Pick a theme like “red doors” and shoot.", "무료", "ma", "S"],
          ["Sunset from a hill or heath", "Time it for the golden hour.", "무료", "a", "S"],
          ["Market stalls + street food", "Graze your way through a busy market.", "2인 1~2만원", "ma", "SN"],
          ["Canal or riverside evening walk", "Walk beside the water and talk.", "2인 1만원 이하", "n", "S"],
          ["Chippy supper + night stroll", "Fish and chips, then a slow walk.", "2인 1만원 안팎", "n", "S"]
        ]
      },
      active: {
        rich: [
          ["Indoor climbing session", "Learn the basics and cheer each other on.", "2인 8~10만원", "mani", "BN"],
          ["Kayak or paddleboard on the river", "Paddle out on calm water.", "2인 10만원~", "ma", "BN"],
          ["Horse riding in the countryside", "A short lesson, then an easy trail.", "2인 15만원~", "ma", "BN"],
          ["Bowling + pool + darts", "Three games, one winner.", "2인 5~7만원", "ani", "B"],
          ["Countryside drive + cable car", "Wind through the hills and ride up for the view.", "2인 5~10만원", "ma", "BLN"],
          ["Theme park day", "Rides, snacks, repeat.", "2인 10~14만원", "ma", "BLN"],
          ["Go-karting", "Race for the best lap time.", "2인 6~10만원", "ma", "BN"],
          ["Golf driving range lesson", "Learn the basics, then a friendly match.", "2인 6~10만원", "mani", "BN"]
        ],
        poor: [
          ["Bike ride on a canal path", "Roll along at an easy pace.", "2인 1만원 이하", "man", "BN"],
          ["Hill walk", "An easy climb with a view at the top.", "2인 1만원 이하", "m", "BLN"],
          ["Frisbee or catch in the park", "One thing to throw is all you need.", "무료", "ma", "M"],
          ["Karaoke night", "Score battle, loser buys the next round.", "2인 1만원 이하", "ani", "S"],
          ["Arcade showdown", "Racing games, claw machines and air hockey.", "2인 1~2만원", "ani", "S"],
          ["Coastal or canal path walk", "A long walk with a coffee in hand.", "무료", "ma", "S"],
          ["Table tennis at a ping-pong bar", "A casual match that gets you sweating.", "2인 1만원 안팎", "ani", "M"],
          ["Running date, 5K", "Same pace, then a treat afterwards.", "무료", "man", "M"]
        ]
      },
      special: {
        rich: [
          ["Perfume making workshop", "Blend a scent that reminds you of each other.", "2인 10~16만원", "mai", "BN"],
          ["Silver ring making class", "Make matching rings together.", "2인 10~20만원", "mai", "BN"],
          ["River boat trip at sunset", "See the city from the water.", "2인 10만원~", "an", "BLN"],
          ["Hot air balloon flight", "Float over the countryside at sunrise.", "2인 20만원~", "ma", "BLN"],
          ["Couple photo shoot", "A pro photographer and a day to remember.", "2인 15만원~", "ma", "BN"],
          ["Cooking class", "Split a menu and cook it together.", "2인 10~14만원", "mai", "BN"],
          ["Hotel spa day pass", "Use the pool and spa for the day.", "2인 15만원~", "mai", "BLN"],
          ["Escape room + board game café", "Puzzles first, then a long game.", "2인 5~7만원", "ani", "B"],
          ["Live jazz club night", "A drink and live music.", "2인 5~8만원", "ni", ""]
        ],
        poor: [
          ["Random bus ride", "Hop on and get off somewhere interesting.", "교통비만", "ma", "BLN"],
          ["£10 gift challenge", "Pick a gift for each other under ten pounds.", "2인 2만원", "mani", "S"],
          ["Photo booth strips", "Silly props, memorable strips.", "2인 1만원 이하", "mani", "S"],
          ["Coin-flip walk", "Heads left, tails right. Let luck lead.", "무료", "man", "S"],
          ["Pottery painting", "Paint a mug or plate together.", "2인 3~5만원", "mai", "BN"],
          ["Plan swap date", "Follow the plan your partner made.", "상황 따라", "man", ""],
          ["Night market or street fair", "Stall-hop and try the snacks.", "2인 1~3만원", "n", ""],
          ["Planetarium or stargazing night", "Look up and learn a few constellations.", "2인 1만원 안팎", "n", ""]
        ]
      }
  } },
  AU: { out: {
      calm: {
        rich: [
          ["High tea at a grand hotel", "Finger sandwiches and sweets with a view.", "2인 8~12만원", "ai", ""],
          ["Gallery exhibition + audio guide", "Wander the rooms and pick a favorite each.", "2인 4~6만원", "mai", "N"],
          ["Floral workshop", "Make a bouquet together and take it home.", "2인 10~14만원", "mai", "BN"],
          ["Live theatre or concert night", "Dress up and enjoy a live show.", "2인 10만원~", "ani", ""],
          ["Rooftop bar with harbour or city views", "Cocktails as the lights come on.", "2인 5~8만원", "n", "S"],
          ["Winery tasting", "Taste a flight in the vines.", "2인 5~7만원", "ai", "N"],
          ["Gold-class cinema", "Recliners, a meal and a good film.", "2인 6~8만원", "mani", ""],
          ["Couples spa and massage", "Unwind side by side.", "2인 15만원~", "ani", ""]
        ],
        poor: [
          ["Beach picnic", "Towels, snacks and nothing planned.", "2인 1만원 안팎", "ma", "S"],
          ["Bookshop café reading date", "Sit side by side with your own books.", "2인 1~2만원", "mai", "S"],
          ["Free gallery or museum walk", "Drop into a free exhibit and look around.", "무료", "mai", "SN"],
          ["Botanic garden stroll", "Walk with no plan and find a quiet spot.", "2인 1만원 이하", "ma", "S"],
          ["Café crawl, two stops", "Compare two very different flat whites.", "2인 2만원 안팎", "mani", ""],
          ["Photo walk with a theme", "Pick a theme like “blue things” and shoot.", "무료", "ma", "S"],
          ["Sunset at the beach", "Time it for the golden hour.", "무료", "a", "S"],
          ["Farmers market + snack grazing", "Sample your way through the stalls.", "2인 1~2만원", "ma", "SN"],
          ["Harbour or beach night walk", "Walk by the water and talk.", "2인 1만원 이하", "n", "S"],
          ["Fish and chips by the water + stroll", "Eat outside, then wander.", "2인 1만원 안팎", "n", "S"]
        ]
      },
      active: {
        rich: [
          ["Indoor rock climbing class", "Learn the basics and cheer each other up the wall.", "2인 8~10만원", "mani", "BN"],
          ["Surf or stand-up paddle lesson", "A lesson on gentle waves.", "2인 10만원~", "ma", "BN"],
          ["Horse riding", "A short lesson, then an easy trail ride.", "2인 15만원~", "ma", "BN"],
          ["Bowling + pool + darts", "Three games, one winner.", "2인 5~7만원", "ani", "B"],
          ["Coastal drive + scenic cable car", "Take the scenic road and ride up for the view.", "2인 5~10만원", "ma", "BLN"],
          ["Theme park day", "Rides, snacks, repeat.", "2인 10~14만원", "ma", "BLN"],
          ["Go-kart racing", "Race for the best lap time.", "2인 6~10만원", "ma", "BN"],
          ["Golf driving range lesson", "Learn the basics, then a friendly match.", "2인 6~10만원", "mani", "BN"]
        ],
        poor: [
          ["Coastal bike ride", "Roll along the water at an easy pace.", "2인 1만원 이하", "man", "BN"],
          ["Bush walk", "An easy track with a view at the end.", "2인 1만원 이하", "m", "BLN"],
          ["Beach cricket or frisbee", "All you need is something to throw.", "무료", "ma", "M"],
          ["Karaoke battle", "Score battle, loser buys the next round.", "2인 1만원 이하", "ani", "S"],
          ["Arcade showdown", "Racing games, claw machines and air hockey.", "2인 1~2만원", "ani", "S"],
          ["Coastal path walk", "A long walk with a coffee in hand.", "무료", "ma", "S"],
          ["Table tennis for an hour", "A casual match that gets you sweating.", "2인 1만원 안팎", "ani", "M"],
          ["Beach run, 5K", "Same pace, then a swim or an ice cream.", "무료", "man", "M"]
        ]
      },
      special: {
        rich: [
          ["Couples perfume workshop", "Blend a scent that reminds you of each other.", "2인 10~16만원", "mai", "BN"],
          ["Ring making studio", "Make matching rings together.", "2인 10~20만원", "mai", "BN"],
          ["Sunset harbour cruise", "See the coastline from the water.", "2인 10만원~", "an", "BLN"],
          ["Hot air balloon flight", "Float over the landscape at sunrise.", "2인 20만원~", "ma", "BLN"],
          ["Couple photo shoot", "A pro photographer and a day to remember.", "2인 15만원~", "ma", "BN"],
          ["Cooking class", "Split a menu and cook it together.", "2인 10~14만원", "mai", "BN"],
          ["Resort day pass", "Use a pool and spa just for the day.", "2인 15만원~", "mai", "BLN"],
          ["Escape room + board game café", "Puzzles first, then a long game.", "2인 5~7만원", "ani", "B"],
          ["Live jazz bar night", "A drink and live music.", "2인 5~8만원", "ni", ""]
        ],
        poor: [
          ["Ferry hopping", "Hop on a ferry and step off somewhere new.", "교통비만", "ma", "BLN"],
          ["$10 gift challenge", "Pick a gift for each other under ten dollars.", "2인 2만원", "mani", "S"],
          ["Photo booth strips", "Silly props, memorable strips.", "2인 1만원 이하", "mani", "S"],
          ["Coin-flip walk", "Heads left, tails right. Let luck lead.", "무료", "man", "S"],
          ["Pottery painting", "Paint a mug or plate together.", "2인 3~5만원", "mai", "BN"],
          ["Plan swap date", "Follow the plan your partner made.", "상황 따라", "man", ""],
          ["Night market or twilight market", "Stall-hop and try the snacks.", "2인 1~3만원", "n", ""],
          ["Stargazing at an observatory", "Look up and learn a few constellations.", "2인 1만원 안팎", "n", ""]
        ]
      }
  } },
  CA: { out: {
      calm: {
        rich: [
          ["Afternoon tea at a historic hotel", "Sweets and a pot of tea by the window.", "2인 8~12만원", "ai", ""],
          ["Art gallery exhibit + audio guide", "Wander the rooms and pick a favorite each.", "2인 4~6만원", "mai", "N"],
          ["Floral arrangement workshop", "Make a bouquet together and take it home.", "2인 10~14만원", "mai", "BN"],
          ["Symphony or theatre night", "Dress up and enjoy a live performance.", "2인 10만원~", "ani", ""],
          ["Rooftop bar with city views", "Cocktails with the skyline.", "2인 5~8만원", "n", "S"],
          ["Ice wine or craft beer tasting", "Sample a flight and chat.", "2인 5~7만원", "ai", "N"],
          ["Premium recliner cinema", "Big reclining seats and a good film.", "2인 6~8만원", "mani", ""],
          ["Nordic spa day", "Hot and cold baths side by side.", "2인 15만원~", "ani", ""]
        ],
        poor: [
          ["Picnic in the park", "Lay out a blanket and take it slow.", "2인 1만원 안팎", "ma", "S"],
          ["Bookstore café reading date", "Sit side by side with your own books.", "2인 1~2만원", "mai", "S"],
          ["Free museum or gallery walk", "Drop into a free exhibit and look around.", "무료", "mai", "SN"],
          ["Botanical garden stroll", "Walk with no plan and find a bench.", "2인 1만원 이하", "ma", "S"],
          ["Coffee shop crawl, two stops", "Compare two very different cafés.", "2인 2만원 안팎", "mani", ""],
          ["Photo walk with a theme", "Pick a theme like “red doors” and shoot.", "무료", "ma", "S"],
          ["Sunset lookout", "Time it for the golden hour.", "무료", "a", "S"],
          ["Farmers market + maple treats", "Sample your way through the stalls.", "2인 1~2만원", "ma", "SN"],
          ["Waterfront evening stroll", "Walk by the water and talk.", "2인 1만원 이하", "n", "S"],
          ["Poutine or hot chocolate + night walk", "Warm up, then wander.", "2인 1만원 안팎", "n", "S"]
        ]
      },
      active: {
        rich: [
          ["Indoor rock climbing class", "Learn the basics and cheer each other up the wall.", "2인 8~10만원", "mani", "BN"],
          ["Canoe or kayak outing", "Paddle out on calm water.", "2인 10만원~", "ma", "BN"],
          ["Horseback riding", "A short lesson, then an easy trail ride.", "2인 15만원~", "ma", "BN"],
          ["Bowling + pool + darts", "Three games, one winner.", "2인 5~7만원", "ani", "B"],
          ["Scenic drive + gondola ride", "Wind through the mountains and ride up for the view.", "2인 5~10만원", "ma", "BLN"],
          ["Theme park day", "Rides, snacks, repeat.", "2인 10~14만원", "ma", "BLN"],
          ["Go-kart racing", "Race for the best lap time.", "2인 6~10만원", "ma", "BN"],
          ["Indoor golf simulator session", "Learn the basics, then a friendly match.", "2인 6~10만원", "mani", "BN"]
        ],
        poor: [
          ["Bike path ride", "Roll along a trail at an easy pace.", "2인 1만원 이하", "man", "BN"],
          ["Local trail hike", "An easy trail with a view at the top.", "2인 1만원 이하", "m", "BLN"],
          ["Frisbee or catch in the park", "All you need is something to throw.", "무료", "ma", "M"],
          ["Karaoke battle", "Score battle, loser buys the next round.", "2인 1만원 이하", "ani", "S"],
          ["Arcade showdown", "Racing games, claw machines and air hockey.", "2인 1~2만원", "ani", "S"],
          ["Waterfront trail walk", "A long walk with a coffee in hand.", "무료", "ma", "S"],
          ["Table tennis for an hour", "A casual match that gets you sweating.", "2인 1만원 안팎", "ani", "M"],
          ["Running date, 5K", "Same pace, then a treat afterwards.", "무료", "man", "M"]
        ]
      },
      special: {
        rich: [
          ["Couples perfume workshop", "Blend a scent that reminds you of each other.", "2인 10~16만원", "mai", "BN"],
          ["Silver ring making class", "Make matching rings together.", "2인 10~20만원", "mai", "BN"],
          ["Harbour sunset cruise", "See the skyline from the water.", "2인 10만원~", "an", "BLN"],
          ["Dogsledding or snowshoe adventure", "A snowy day you won't forget.", "2인 20만원~", "ma", "BLN"],
          ["Couple photo shoot", "A pro photographer and a day to remember.", "2인 15만원~", "ma", "BN"],
          ["Cooking class", "Split a menu and cook it together.", "2인 10~14만원", "mai", "BN"],
          ["Spa hotel day pass", "Use a pool and spa just for the day.", "2인 15만원~", "mai", "BLN"],
          ["Escape room + board game café", "Puzzles first, then a long game.", "2인 5~7만원", "ani", "B"],
          ["Live jazz club night", "A drink and live music.", "2인 5~8만원", "ni", ""]
        ],
        poor: [
          ["Random transit ride", "Hop on and get off somewhere interesting.", "교통비만", "ma", "BLN"],
          ["$10 gift challenge", "Pick a gift for each other under ten dollars.", "2인 2만원", "mani", "S"],
          ["Photo booth strips", "Silly props, memorable strips.", "2인 1만원 이하", "mani", "S"],
          ["Coin-flip walk", "Heads left, tails right. Let luck lead.", "무료", "man", "S"],
          ["Pottery painting", "Paint a mug or plate together.", "2인 3~5만원", "mai", "BN"],
          ["Plan swap date", "Follow the plan your partner made.", "상황 따라", "man", ""],
          ["Night market or winter festival", "Stall-hop and warm up with something hot.", "2인 1~3만원", "n", ""],
          ["Dark-sky stargazing", "Look up and learn a few constellations.", "2인 1만원 안팎", "n", ""]
        ]
      }
  } },
  CN: { out: {
      calm: {
        rich: [
          ["酒店下午茶", "靠窗坐下，慢慢吃点心喝茶。", "2인 8~12만원", "ai", ""],
          ["美术馆特展＋语音导览", "慢慢逛，各选一幅最喜欢的。", "2인 4~6만원", "mai", "N"],
          ["花艺体验课", "一起插一束花带回家。", "2인 10~14만원", "mai", "BN"],
          ["话剧或音乐会", "穿得正式一点，欣赏一场现场演出。", "2인 10만원~", "ani", ""],
          ["屋顶酒吧看夜景", "看着城市灯火碰一杯。", "2인 5~8만원", "n", "S"],
          ["茶馆品茶体验", "在安静的茶馆里品几种茶。", "2인 5~7만원", "ai", "N"],
          ["高级影厅看电影", "坐进舒服的大座椅看好电影。", "2인 6~8만원", "mani", ""],
          ["情侣SPA按摩", "并排躺着放松一下。", "2인 15만원~", "ani", ""]
        ],
        poor: [
          ["公园野餐", "铺块垫子，慢悠悠地待着。", "2인 1만원 안팎", "ma", "S"],
          ["书店咖啡馆各读各的书", "并排坐着，各看各的书。", "2인 1~2만원", "mai", "S"],
          ["免费展览、画廊逛逛", "进去随便看看免费展览。", "무료", "mai", "SN"],
          ["公园或古建筑散步", "没有计划地走一走。", "2인 1만원 이하", "ma", "S"],
          ["逛两家街边咖啡馆", "对比两家完全不同的氛围。", "2인 2만원 안팎", "mani", ""],
          ["定主题拍照散步", "定个“蓝色的东西”之类的主题拍照。", "무료", "ma", "S"],
          ["找个地方看日落", "算好时间去看天空变色。", "무료", "a", "S"],
          ["菜市场、小吃街逛吃", "边走边吃，每样尝一点。", "2인 1~2만원", "ma", "SN"],
          ["江边夜景散步", "沿着水边聊着天走。", "2인 1만원 이하", "n", "S"],
          ["烧烤摊或糖水铺＋夜散步", "吃点热乎的再慢慢走。", "2인 1만원 안팎", "n", "S"]
        ]
      },
      active: {
        rich: [
          ["室内攀岩体验", "学基础动作，互相加油爬墙。", "2인 8~10만원", "mani", "BN"],
          ["桨板、皮划艇体验", "在平静的水面划一划。", "2인 10만원~", "ma", "BN"],
          ["骑马体验", "先上一节基础课，再走一小段。", "2인 15만원~", "ma", "BN"],
          ["保龄球＋台球＋飞镖", "连着玩三种，决出胜负。", "2인 5~7만원", "ani", "B"],
          ["近郊自驾＋缆车", "沿山路开车，坐缆车看风景。", "2인 5~10만원", "ma", "BLN"],
          ["游乐园一日票", "玩项目、吃零食，玩一整天。", "2인 10~14만원", "ma", "BLN"],
          ["卡丁车", "比一比谁的圈速快。", "2인 6~10만원", "ma", "BN"],
          ["室内高尔夫课", "学基础，再来一场友谊赛。", "2인 6~10만원", "mani", "BN"]
        ],
        poor: [
          ["江边骑行", "沿着江边慢慢骑。", "2인 1만원 이하", "man", "BN"],
          ["附近小山徒步", "轻松爬到山顶看风景。", "2인 1만원 이하", "m", "BLN"],
          ["公园羽毛球、接球", "有个能扔的东西就能玩。", "무료", "ma", "M"],
          ["KTV对决", "比分数，输的人请下一轮。", "2인 1만원 이하", "ani", "S"],
          ["电玩城对决", "赛车、抓娃娃、冰球轮着来。", "2인 1~2만원", "ani", "S"],
          ["古城墙、绿道漫步", "走一段有历史的路。", "무료", "ma", "S"],
          ["乒乓球一小时", "轻松对打，出点汗。", "2인 1만원 안팎", "ani", "M"],
          ["跑步约会5公里", "同样的配速，跑完吃点甜的。", "무료", "man", "M"]
        ]
      },
      special: {
        rich: [
          ["情侣香水制作", "调出让你们想起彼此的味道。", "2인 10~16만원", "mai", "BN"],
          ["戒指、手链手作", "一起做一对情侣饰品。", "2인 10~20만원", "mai", "BN"],
          ["游船夜游", "从水上看城市夜景。", "2인 10만원~", "an", "BLN"],
          ["热气球", "清晨飘在半空看风景。", "2인 20만원~", "ma", "BLN"],
          ["情侣写真拍摄", "请摄影师拍一组纪念照。", "2인 15만원~", "ma", "BN"],
          ["烹饪课", "分工做一桌菜。", "2인 10~14만원", "mai", "BN"],
          ["酒店日间房", "白天用房间和泳池放松。", "2인 15만원~", "mai", "BLN"],
          ["密室逃脱＋桌游全套", "先解谜，再去桌游店。", "2인 5~7만원", "ani", "B"],
          ["爵士酒吧现场演出", "一杯酒加现场音乐。", "2인 5~8만원", "ni", ""]
        ],
        poor: [
          ["坐公交随机旅行", "上车，在感兴趣的站下车。", "교통비만", "ma", "BLN"],
          ["百元礼物挑战", "在一百元内给对方挑一份礼物。", "2인 2만원", "mani", "S"],
          ["道具拍立得", "拿搞怪道具拍一张纪念照。", "2인 1만원 이하", "mani", "S"],
          ["抛硬币散步", "正面向右，反面向左，交给运气。", "무료", "man", "S"],
          ["陶艺彩绘", "一起给杯子或盘子上色。", "2인 3~5만원", "mai", "BN"],
          ["互换计划约会", "按对方安排的计划来一次。", "상황 따라", "man", ""],
          ["逛夜市", "一个摊接一个摊地逛。", "2인 1~3만원", "n", ""],
          ["天文馆看星空", "躺着听星座讲解。", "2인 1만원 안팎", "n", ""]
        ]
      }
  } },
  TW: { out: {
      calm: {
        rich: [
          ["飯店下午茶", "靠窗坐下，慢慢吃點心喝茶。", "2인 8~12만원", "ai", ""],
          ["美術館特展＋語音導覽", "慢慢逛，各選一幅最喜歡的。", "2인 4~6만원", "mai", "N"],
          ["花藝體驗課", "一起插一束花帶回家。", "2인 10~14만원", "mai", "BN"],
          ["音樂會或舞台劇", "穿得正式一點，欣賞一場現場演出。", "2인 10만원~", "ani", ""],
          ["頂樓酒吧看夜景", "看著城市燈火碰一杯。", "2인 5~8만원", "n", "S"],
          ["茶館品茗體驗", "在安靜的茶館裡品幾種茶。", "2인 5~7만원", "ai", "N"],
          ["高級影廳看電影", "坐進舒服的大座椅看好電影。", "2인 6~8만원", "mani", ""],
          ["情侶SPA按摩", "並排躺著放鬆一下。", "2인 15만원~", "ani", ""]
        ],
        poor: [
          ["公園野餐", "鋪塊墊子，慢悠悠地待著。", "2인 1만원 안팎", "ma", "S"],
          ["書店咖啡廳各看各的書", "並排坐著，各看各的書。", "2인 1~2만원", "mai", "S"],
          ["免費展覽逛逛", "進去隨便看看免費展覽。", "무료", "mai", "SN"],
          ["公園或老街散步", "沒有計畫地走一走。", "2인 1만원 이하", "ma", "S"],
          ["逛兩間巷弄咖啡廳", "比較兩間完全不同的氣氛。", "2인 2만원 안팎", "mani", ""],
          ["訂主題拍照散步", "訂個「藍色的東西」之類的主題拍照。", "무료", "ma", "S"],
          ["找個地方看夕陽", "算好時間去看天空變色。", "무료", "a", "S"],
          ["傳統市場逛吃", "邊走邊吃，每樣嚐一點。", "2인 1~2만원", "ma", "SN"],
          ["河濱夜景散步", "沿著水邊聊著天走。", "2인 1만원 이하", "n", "S"],
          ["宵夜小吃＋夜晚散步", "吃點熱呼呼的再慢慢走。", "2인 1만원 안팎", "n", "S"]
        ]
      },
      active: {
        rich: [
          ["室內攀岩體驗", "學基本動作，互相加油爬牆。", "2인 8~10만원", "mani", "BN"],
          ["直立板、獨木舟體驗", "在平靜的水面划一划。", "2인 10만원~", "ma", "BN"],
          ["騎馬體驗", "先上一堂基礎課，再走一小段。", "2인 15만원~", "ma", "BN"],
          ["保齡球＋撞球＋飛鏢", "連著玩三種，決出勝負。", "2인 5~7만원", "ani", "B"],
          ["近郊自駕＋纜車", "沿山路開車，坐纜車看風景。", "2인 5~10만원", "ma", "BLN"],
          ["遊樂園一日券", "玩設施、吃零食，玩一整天。", "2인 10~14만원", "ma", "BLN"],
          ["卡丁車", "比一比誰的圈速快。", "2인 6~10만원", "ma", "BN"],
          ["室內高爾夫課", "學基礎，再來一場友誼賽。", "2인 6~10만원", "mani", "BN"]
        ],
        poor: [
          ["河濱單車", "沿著河濱慢慢騎。", "2인 1만원 이하", "man", "BN"],
          ["附近郊山健行", "輕鬆爬到山頂看風景。", "2인 1만원 이하", "m", "BLN"],
          ["公園羽毛球、丟接球", "有個能丟的東西就能玩。", "무료", "ma", "M"],
          ["KTV對決", "比分數，輸的人請下一輪。", "2인 1만원 이하", "ani", "S"],
          ["電玩店對決", "賽車、夾娃娃、桌上曲棍球輪著來。", "2인 1~2만원", "ani", "S"],
          ["步道漫步", "走一段安靜的步道。", "무료", "ma", "S"],
          ["桌球一小時", "輕鬆對打，流點汗。", "2인 1만원 안팎", "ani", "M"],
          ["跑步約會5公里", "同樣的配速，跑完吃點甜的。", "무료", "man", "M"]
        ]
      },
      special: {
        rich: [
          ["情侶香水製作", "調出讓你們想起彼此的味道。", "2인 10~16만원", "mai", "BN"],
          ["戒指、手鍊手作", "一起做一對情侶飾品。", "2인 10~20만원", "mai", "BN"],
          ["遊船夜遊", "從水上看城市夜景。", "2인 10만원~", "an", "BLN"],
          ["熱氣球", "清晨飄在半空看風景。", "2인 20만원~", "ma", "BLN"],
          ["情侶寫真拍攝", "請攝影師拍一組紀念照。", "2인 15만원~", "ma", "BN"],
          ["烹飪課", "分工做一桌菜。", "2인 10~14만원", "mai", "BN"],
          ["飯店休息時段住房", "白天用房間和泳池放鬆。", "2인 15만원~", "mai", "BLN"],
          ["密室逃脫＋桌遊全套", "先解謎，再去桌遊店。", "2인 5~7만원", "ani", "B"],
          ["爵士酒吧現場演出", "一杯酒加現場音樂。", "2인 5~8만원", "ni", ""]
        ],
        poor: [
          ["搭公車隨機旅行", "上車，在感興趣的站下車。", "교통비만", "ma", "BLN"],
          ["三百元禮物挑戰", "在三百元內幫對方挑一份禮物。", "2인 2만원", "mani", "S"],
          ["道具拍貼機", "拿搞怪道具拍一組大頭貼。", "2인 1만원 이하", "mani", "S"],
          ["擲硬幣散步", "正面向右，反面向左，交給運氣。", "무료", "man", "S"],
          ["陶藝彩繪", "一起幫杯子或盤子上色。", "2인 3~5만원", "mai", "BN"],
          ["互換計畫約會", "照對方安排的計畫來一次。", "상황 따라", "man", ""],
          ["逛夜市", "一個攤接一個攤地逛。", "2인 1~3만원", "n", ""],
          ["天文館看星空", "躺著聽星座解說。", "2인 1만원 안팎", "n", ""]
        ]
      }
  } },
  HK: { out: {
      calm: {
        rich: [
          ["酒店下午茶", "靠窗坐下，慢慢食點心飲茶。", "2인 8~12만원", "ai", ""],
          ["藝術館特展＋語音導賞", "慢慢逛，各揀一幅最鍾意的。", "2인 4~6만원", "mai", "N"],
          ["花藝體驗班", "一起插一束花帶回家。", "2인 10~14만원", "mai", "BN"],
          ["音樂會或舞台劇", "穿得正式一點，欣賞一場現場演出。", "2인 10만원~", "ani", ""],
          ["天台酒吧看夜景", "望住城市燈火碰一杯。", "2인 5~8만원", "n", "S"],
          ["茶樓飲茶", "點幾籠點心，慢慢傾。", "2인 5~7만원", "ai", "N"],
          ["高級影院睇戲", "坐進舒服的大座椅睇好戲。", "2인 6~8만원", "mani", ""],
          ["情侶SPA按摩", "並排躺著放鬆一下。", "2인 15만원~", "ani", ""]
        ],
        poor: [
          ["公園野餐", "鋪塊墊子，慢悠悠地待著。", "2인 1만원 안팎", "ma", "S"],
          ["書店咖啡店各自看書", "並排坐著，各看各的書。", "2인 1~2만원", "mai", "S"],
          ["免費展覽逛逛", "進去隨便看看免費展覽。", "무료", "mai", "SN"],
          ["郊野公園或海濱散步", "沒有計劃地走一走。", "2인 1만원 이하", "ma", "S"],
          ["逛兩間茶餐廳或咖啡店", "比較兩間完全不同的氣氛。", "2인 2만원 안팎", "mani", ""],
          ["訂主題拍照散步", "訂個「藍色的東西」之類的主題拍照。", "무료", "ma", "S"],
          ["山頂或海邊睇日落", "算好時間去看天空變色。", "무료", "a", "S"],
          ["街市小食逛吃", "邊走邊吃，每樣嚐一點。", "2인 1~2만원", "ma", "SN"],
          ["維港海濱夜景散步", "沿著海旁聊著天走。", "2인 1만원 이하", "n", "S"],
          ["夜宵小食＋夜晚散步", "吃點熱辣辣的再慢慢走。", "2인 1만원 안팎", "n", "S"]
        ]
      },
      active: {
        rich: [
          ["室內攀石體驗", "學基本動作，互相加油爬牆。", "2인 8~10만원", "mani", "BN"],
          ["直立板、獨木舟體驗", "在平靜的水面划一划。", "2인 10만원~", "ma", "BN"],
          ["騎馬體驗", "先上一堂基礎課，再走一小段。", "2인 15만원~", "ma", "BN"],
          ["保齡球＋桌球＋飛鏢", "連著玩三種，決出勝負。", "2인 5~7만원", "ani", "B"],
          ["近郊自駕＋纜車", "沿山路開車，坐纜車看風景。", "2인 5~10만원", "ma", "BLN"],
          ["主題樂園一日票", "玩設施、吃零食，玩一整天。", "2인 10~14만원", "ma", "BLN"],
          ["卡丁車", "比一比誰的圈速快。", "2인 6~10만원", "ma", "BN"],
          ["室內高爾夫課", "學基礎，再來一場友誼賽。", "2인 6~10만원", "mani", "BN"]
        ],
        poor: [
          ["單車徑踩單車", "沿著海旁慢慢踩。", "2인 1만원 이하", "man", "BN"],
          ["郊野徑行山", "輕鬆行到山頂看風景。", "2인 1만원 이하", "m", "BLN"],
          ["公園羽毛球、拋接球", "有個能拋的東西就能玩。", "무료", "ma", "M"],
          ["K房對決", "比分數，輸的人請下一輪。", "2인 1만원 이하", "ani", "S"],
          ["遊戲機中心對決", "賽車、夾公仔、桌上曲棍球輪著來。", "2인 1~2만원", "ani", "S"],
          ["海濱長廊漫步", "走一段海邊的長廊。", "무료", "ma", "S"],
          ["乒乓球一小時", "輕鬆對打，流點汗。", "2인 1만원 안팎", "ani", "M"],
          ["跑步約會5公里", "同樣的配速，跑完吃點甜的。", "무료", "man", "M"]
        ]
      },
      special: {
        rich: [
          ["情侶香水製作", "調出讓你們想起彼此的味道。", "2인 10~16만원", "mai", "BN"],
          ["戒指、手鍊手作", "一起做一對情侶飾品。", "2인 10~20만원", "mai", "BN"],
          ["維港遊船", "從水上看城市夜景。", "2인 10만원~", "an", "BLN"],
          ["直升機觀光", "從空中俯瞰維港與群山。", "2인 20만원~", "ma", "BLN"],
          ["情侶寫真拍攝", "請攝影師拍一組紀念照。", "2인 15만원~", "ma", "BN"],
          ["烹飪班", "分工做一桌菜。", "2인 10~14만원", "mai", "BN"],
          ["酒店日間房", "白天用房間和泳池放鬆。", "2인 15만원~", "mai", "BLN"],
          ["密室逃脫＋桌遊全套", "先解謎，再去桌遊店。", "2인 5~7만원", "ani", "B"],
          ["爵士酒吧現場演出", "一杯酒加現場音樂。", "2인 5~8만원", "ni", ""]
        ],
        poor: [
          ["隨機搭巴士或渡輪", "上車，在有興趣的站下車。", "교통비만", "ma", "BLN"],
          ["百元禮物挑戰", "在一百元內幫對方揀一份禮物。", "2인 2만원", "mani", "S"],
          ["道具大頭貼", "拿搞怪道具影一組大頭貼。", "2인 1만원 이하", "mani", "S"],
          ["擲硬幣散步", "正面向右，反面向左，交給運氣。", "무료", "man", "S"],
          ["陶藝彩繪", "一起幫杯子或碟子上色。", "2인 3~5만원", "mai", "BN"],
          ["互換計劃約會", "照對方安排的計劃來一次。", "상황 따라", "man", ""],
          ["逛廟街夜市", "一個攤接一個攤地逛。", "2인 1~3만원", "n", ""],
          ["太空館看星空", "躺著聽星座講解。", "2인 1만원 안팎", "n", ""]
        ]
      }
  } }
};
