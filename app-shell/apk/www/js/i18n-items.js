/* 아바타 아이템·색 이름 번역 (ko|en|ja|es|zh|vi|pt). '색 이름 + 아이템 이름'은 나눠서 번역해요 */
(function () {
  if (!window.I18N || !window.I18N.table) return;
  const text = `빨강|Red|赤|Rojo|红色|Đỏ|Vermelho
주황|Orange|オレンジ|Naranja|橙色|Cam|Laranja
노랑|Yellow|黄|Amarillo|黄色|Vàng|Amarelo
연두|Light green|黄緑|Verde claro|嫩绿|Xanh nõn|Verde-claro
초록|Green|緑|Verde|绿色|Xanh lá|Verde
청록|Teal|青緑|Turquesa|青绿|Xanh ngọc|Turquesa
하늘|Sky blue|空色|Celeste|天蓝|Xanh da trời|Azul-céu
파랑|Blue|青|Azul|蓝色|Xanh dương|Azul
남색|Navy|紺|Azul marino|藏青|Xanh navy|Azul-marinho
보라|Purple|紫|Morado|紫色|Tím|Roxo
분홍|Pink|ピンク|Rosa|粉色|Hồng|Rosa
자주|Magenta|赤紫|Magenta|紫红|Tím đỏ|Magenta
갈색|Brown|茶色|Marrón|棕色|Nâu|Marrom
검정|Black|黒|Negro|黑色|Đen|Preto
회색|Gray|灰色|Gris|灰色|Xám|Cinza
흰색|White|白|Blanco|白色|Trắng|Branco
금색|Gold|金色|Dorado|金色|Vàng kim|Dourado
금발|Blonde|金髪|Rubio|金发色|Vàng hoe|Loiro
은색|Silver|銀色|Plateado|银色|Bạc|Prateado
야구모자|Baseball cap|野球帽|Gorra|棒球帽|Mũ lưỡi trai|Boné
비니|Beanie|ニット帽|Gorro|针织帽|Mũ len|Gorro
탑햇|Top hat|シルクハット|Sombrero de copa|礼帽|Mũ chóp cao|Cartola
왕관|Crown|王冠|Corona|王冠|Vương miện|Coroa
카우보이모자|Cowboy hat|カウボーイハット|Sombrero vaquero|牛仔帽|Mũ cao bồi|Chapéu de cowboy
마법사모자|Wizard hat|魔法使いの帽子|Sombrero de mago|巫师帽|Mũ phù thủy|Chapéu de mago
파티모자|Party hat|パーティー帽|Gorro de fiesta|派对帽|Mũ tiệc|Chapéu de festa
요리사모자|Chef hat|コック帽|Gorro de chef|厨师帽|Mũ đầu bếp|Chapéu de chef
안전모|Hard hat|ヘルメット|Casco de obra|安全帽|Mũ bảo hộ|Capacete de obra
해적모자|Pirate hat|海賊帽|Sombrero pirata|海盗帽|Mũ cướp biển|Chapéu de pirata
머리띠|Headband|ヘアバンド|Diadema|发带|Băng đô|Tiara
토끼귀|Bunny ears|うさ耳|Orejas de conejo|兔耳朵|Tai thỏ|Orelhas de coelho
고양이귀|Cat ears|ねこ耳|Orejas de gato|猫耳朵|Tai mèo|Orelhas de gato
악마뿔|Devil horns|悪魔の角|Cuernos de diablo|恶魔角|Sừng ác quỷ|Chifres de diabo
천사링|Halo|天使の輪|Aureola|天使光环|Vòng thiên thần|Auréola
프로펠러캡|Propeller cap|プロペラ帽|Gorra con hélice|螺旋桨帽|Mũ chong chóng|Boné com hélice
로봇안테나|Robot antenna|ロボットアンテナ|Antena de robot|机器人天线|Ăng-ten robot|Antena de robô
꽃화관|Flower crown|花かんむり|Corona de flores|花环|Vòng hoa đội đầu|Coroa de flores
바이킹투구|Viking helmet|バイキングの兜|Casco vikingo|维京头盔|Mũ Viking|Capacete viking
산타모자|Santa hat|サンタ帽|Gorro de Santa|圣诞帽|Mũ ông già Noel|Gorro de Noel
밀짚모자|Straw hat|麦わら帽子|Sombrero de paja|草帽|Mũ rơm|Chapéu de palha
베레모|Beret|ベレー帽|Boina|贝雷帽|Mũ nồi|Boina
경찰모|Police cap|警察帽|Gorra de policía|警帽|Mũ cảnh sát|Quepe de polícia
우주헬멧|Space helmet|宇宙ヘルメット|Casco espacial|太空头盔|Mũ phi hành gia|Capacete espacial
방울|Pom-pom|ぼんぼん|Pompón|绒球|Quả bông|Pompom
깃털|Feather|羽根|Pluma|羽毛|Lông vũ|Pena
별|Star|星|Estrella|星星|Ngôi sao|Estrela
꽃|Flower|花|Flor|花|Hoa|Flor
띠|Band|帯|Cinta|条带|Dải băng|Faixa
짧은머리|Short hair|ショートヘア|Pelo corto|短发|Tóc ngắn|Cabelo curto
긴머리|Long hair|ロングヘア|Pelo largo|长发|Tóc dài|Cabelo longo
포니테일|Ponytail|ポニーテール|Coleta|马尾|Tóc đuôi ngựa|Rabo de cavalo
양갈래|Pigtails|ツインテール|Dos coletas|双马尾|Tóc hai bên|Maria-chiquinha
똥머리|Bun|お団子ヘア|Moño|丸子头|Tóc búi|Coque
모히칸|Mohawk|モヒカン|Cresta|莫西干头|Tóc Mohawk|Moicano
아프로|Afro|アフロ|Afro|爆炸头|Tóc xù Afro|Black power
단발|Bob|ボブ|Melena corta|齐耳短发|Tóc bob|Chanel
스파이크|Spikes|ツンツンヘア|Pelo en punta|刺猬头|Tóc dựng|Espetado
곱슬머리|Curly hair|くせ毛|Pelo rizado|卷发|Tóc xoăn|Cabelo cacheado
땋은머리|Braids|三つ編み|Trenzas|辫子|Tóc tết|Tranças
앞머리|Bangs|前髪|Flequillo|刘海|Tóc mái|Franja
투블럭|Undercut|ツーブロック|Rapado lateral|两侧铲短|Tóc two block|Undercut
리젠트|Pompadour|リーゼント|Tupé|飞机头|Tóc vuốt phồng|Topete
옆으로 넘김|Side part|横流し|Peinado de lado|侧分|Tóc rẽ ngôi|Penteado de lado
민머리|Bald|坊主|Calvo|光头|Đầu trọc|Careca
레게머리|Dreadlocks|ドレッド|Rastas|脏辫|Tóc dreadlock|Dreads
단발+핀|Bob with pin|ボブ＋ヘアピン|Melena con horquilla|短发加发夹|Tóc bob kẹp ghim|Chanel com presilha
웨이브 롱|Long wavy|ロングウェーブ|Largo ondulado|长波浪|Tóc dài gợn sóng|Longo ondulado
숏컷 웨이브|Short wavy|ショートウェーブ|Corto ondulado|短波浪|Tóc ngắn gợn sóng|Curto ondulado
둥근안경|Round glasses|丸メガネ|Gafas redondas|圆框眼镜|Kính tròn|Óculos redondos
사각안경|Square glasses|四角メガネ|Gafas cuadradas|方框眼镜|Kính vuông|Óculos quadrados
선글라스|Sunglasses|サングラス|Gafas de sol|太阳镜|Kính râm|Óculos de sol
외알안경|Monocle|片眼鏡|Monóculo|单片眼镜|Kính một mắt|Monóculo
3D안경|3D glasses|3Dメガネ|Gafas 3D|3D眼镜|Kính 3D|Óculos 3D
수경|Goggles|ゴーグル|Gafas de buceo|泳镜|Kính bơi|Óculos de natação
VR헤드셋|VR headset|VRゴーグル|Visor VR|VR头盔|Kính VR|Óculos VR
안대|Eye patch|眼帯|Parche|眼罩|Miếng che mắt|Tapa-olho
수술마스크|Surgical mask|医療用マスク|Mascarilla|医用口罩|Khẩu trang y tế|Máscara cirúrgica
닌자복면|Ninja mask|忍者の覆面|Máscara ninja|忍者面罩|Mặt nạ ninja|Máscara ninja
콧수염|Mustache|口ひげ|Bigote|八字胡|Ria mép|Bigode
턱수염|Beard|あごひげ|Barba|络腮胡|Râu cằm|Barba
광대코|Clown nose|ピエロの鼻|Nariz de payaso|小丑鼻|Mũi hề|Nariz de palhaço
고양이수염|Cat whiskers|ねこのひげ|Bigotes de gato|猫胡须|Ria mèo|Bigodes de gato
큰뿔테안경|Big thick-rimmed glasses|大きな黒ぶちメガネ|Gafas de pasta grandes|大黑框眼镜|Kính gọng to|Óculos de aro grosso
볼터치|Blush|チーク|Rubor|腮红|Má hồng|Blush
번개페인트|Lightning paint|稲妻ペイント|Pintura de rayo|闪电彩绘|Hình vẽ tia chớp|Pintura de raio
별볼|Star cheeks|星のほっぺ|Estrellas en las mejillas|星星脸颊|Má ngôi sao|Estrelas nas bochechas
주근깨|Freckles|そばかす|Pecas|雀斑|Tàn nhang|Sardas
호랑이줄무늬|Tiger stripes|トラ模様|Rayas de tigre|虎纹|Vằn hổ|Listras de tigre
아이블랙|Eye black|アイブラック|Pintura bajo los ojos|眼下黑彩|Vệt đen dưới mắt|Tinta sob os olhos
하트볼|Heart cheeks|ハートのほっぺ|Corazones en las mejillas|爱心脸颊|Má trái tim|Corações nas bochechas
눈물방울|Teardrop|涙のしずく|Lágrima|泪滴|Giọt nước mắt|Lágrima
전사줄|War paint|戦士のライン|Pintura de guerra|战士纹|Vạch chiến binh|Pintura de guerra
티셔츠|T-shirt|Tシャツ|Camiseta|T恤|Áo thun|Camiseta
긴팔티|Long sleeve tee|長袖Tシャツ|Camiseta de manga larga|长袖T恤|Áo thun dài tay|Camiseta manga longa
민소매|Tank top|タンクトップ|Camiseta sin mangas|无袖上衣|Áo ba lỗ|Regata
줄무늬 티|Striped tee|ボーダーTシャツ|Camiseta a rayas|条纹T恤|Áo thun sọc|Camiseta listrada
줄무늬 긴팔|Striped long sleeve|ボーダー長袖|Manga larga a rayas|条纹长袖|Áo dài tay sọc|Manga longa listrada
세로줄 셔츠|Pinstripe shirt|縦じまシャツ|Camisa de rayas verticales|竖条纹衬衫|Sơ mi sọc dọc|Camisa de listras verticais
체크 셔츠|Plaid shirt|チェックシャツ|Camisa de cuadros|格子衬衫|Sơ mi ca rô|Camisa xadrez
물방울 티|Polka dot tee|水玉Tシャツ|Camiseta de lunares|波点T恤|Áo chấm bi|Camiseta de bolinhas
별무늬 티|Star tee|星柄Tシャツ|Camiseta de estrellas|星星T恤|Áo in sao|Camiseta de estrelas
하트무늬 티|Heart tee|ハート柄Tシャツ|Camiseta de corazones|爱心T恤|Áo in tim|Camiseta de corações
카모 셔츠|Camo shirt|迷彩シャツ|Camisa de camuflaje|迷彩衬衫|Áo rằn ri|Camisa camuflada
후드티|Hoodie|パーカー|Sudadera con capucha|连帽衫|Áo hoodie|Moletom com capuz
점퍼|Jacket|ジャンパー|Chaqueta|夹克|Áo khoác|Jaqueta
멜빵바지 상의|Overalls top|オーバーオール（上）|Peto (parte superior)|背带裤上衣|Áo yếm|Macacão (parte de cima)
교복 재킷|School blazer|制服ブレザー|Americana escolar|校服外套|Áo khoác đồng phục|Blazer escolar
갑옷|Armor|よろい|Armadura|盔甲|Áo giáp|Armadura
기사 튜닉|Knight tunic|騎士のチュニック|Túnica de caballero|骑士长袍|Áo hiệp sĩ|Túnica de cavaleiro
우주복|Space suit|宇宙服|Traje espacial|宇航服|Đồ phi hành gia|Traje espacial
해적 줄무늬|Pirate stripes|海賊ボーダー|Rayas piratas|海盗条纹|Sọc cướp biển|Listras de pirata
잠수복|Wetsuit|ウェットスーツ|Traje de buzo|潜水服|Đồ lặn|Roupa de mergulho
한복 저고리|Hanbok jacket|韓服のチョゴリ|Chaqueta hanbok|韩服上衣|Áo hanbok|Casaco hanbok
유니폼 7번|Jersey No. 7|ユニフォーム7番|Camiseta n.º 7|7号球衣|Áo đấu số 7|Uniforme nº 7
번개 티셔츠|Lightning tee|稲妻Tシャツ|Camiseta de rayo|闪电T恤|Áo in tia chớp|Camiseta de raio
타이다이|Tie-dye|タイダイ|Teñido anudado|扎染|Áo loang màu|Tie-dye
그라데이션 티|Gradient tee|グラデーションTシャツ|Camiseta degradada|渐变T恤|Áo chuyển màu|Camiseta degradê
조끼 셔츠|Vest shirt|ベスト付きシャツ|Camisa con chaleco|马甲衬衫|Sơ mi gi-lê|Camisa com colete
해골 티셔츠|Skull tee|ドクロTシャツ|Camiseta de calavera|骷髅T恤|Áo in đầu lâu|Camiseta de caveira
의사 가운|Doctor coat|白衣|Bata de médico|医生白袍|Áo blouse|Jaleco
긴바지|Long pants|長ズボン|Pantalón largo|长裤|Quần dài|Calça comprida
반바지|Shorts|半ズボン|Pantalón corto|短裤|Quần đùi|Shorts
7부바지|Cropped pants|七分丈パンツ|Pantalón pirata|七分裤|Quần lửng|Calça cropped
청바지|Jeans|ジーンズ|Vaqueros|牛仔裤|Quần jean|Jeans
카고바지|Cargo pants|カーゴパンツ|Pantalón cargo|工装裤|Quần túi hộp|Calça cargo
체크바지|Plaid pants|チェックパンツ|Pantalón de cuadros|格子裤|Quần ca rô|Calça xadrez
줄무늬바지|Striped pants|しま模様パンツ|Pantalón a rayas|条纹裤|Quần sọc|Calça listrada
카모바지|Camo pants|迷彩パンツ|Pantalón de camuflaje|迷彩裤|Quần rằn ri|Calça camuflada
트레이닝바지|Track pants|ジャージパンツ|Pantalón de chándal|运动裤|Quần thể thao|Calça de treino
줄무늬반바지|Striped shorts|しま模様の短パン|Pantalón corto a rayas|条纹短裤|Quần đùi sọc|Shorts listrado
호피바지|Leopard pants|ヒョウ柄パンツ|Pantalón de leopardo|豹纹裤|Quần da báo|Calça de oncinha
패딩바지|Padded pants|中綿パンツ|Pantalón acolchado|棉裤|Quần phao|Calça acolchoada
갑옷바지|Armor pants|よろいパンツ|Pantalón de armadura|护甲裤|Quần giáp|Calça de armadura
우주복바지|Space pants|宇宙服パンツ|Pantalón espacial|太空裤|Quần phi hành gia|Calça espacial
짧은치마|Short skirt|ミニスカート|Falda corta|短裙|Váy ngắn|Saia curta
긴치마|Long skirt|ロングスカート|Falda larga|长裙|Váy dài|Saia longa
운동화|Sneakers|スニーカー|Zapatillas|运动鞋|Giày thể thao|Tênis
부츠|Boots|ブーツ|Botas|靴子|Ủng|Botas
샌들|Sandals|サンダル|Sandalias|凉鞋|Dép xăng-đan|Sandálias
맨발|Barefoot|はだし|Descalzo|赤脚|Chân trần|Descalço
하이탑|High-tops|ハイカット|Zapatillas altas|高帮鞋|Giày cổ cao|Tênis cano alto
장화|Rain boots|長靴|Botas de agua|雨靴|Ủng đi mưa|Galochas
로퍼|Loafers|ローファー|Mocasines|乐福鞋|Giày lười|Mocassins
로켓부츠|Rocket boots|ロケットブーツ|Botas cohete|火箭靴|Giày tên lửa|Botas foguete
슬리퍼|Slippers|スリッパ|Pantuflas|拖鞋|Dép lê|Chinelos
스케이트|Skates|スケート靴|Patines|溜冰鞋|Giày trượt|Patins
우주부츠|Space boots|宇宙ブーツ|Botas espaciales|太空靴|Ủng phi hành gia|Botas espaciais
갑옷부츠|Armor boots|よろいブーツ|Botas de armadura|护甲靴|Ủng giáp|Botas de armadura
배낭|Backpack|リュック|Mochila|背包|Ba lô|Mochila
망토|Cape|マント|Capa|披风|Áo choàng|Capa
천사 날개|Angel wings|天使の羽|Alas de ángel|天使翅膀|Cánh thiên thần|Asas de anjo
악마 날개|Devil wings|悪魔の羽|Alas de diablo|恶魔翅膀|Cánh ác quỷ|Asas de diabo
나비 날개|Butterfly wings|ちょうの羽|Alas de mariposa|蝴蝶翅膀|Cánh bướm|Asas de borboleta
용 날개|Dragon wings|ドラゴンの翼|Alas de dragón|龙翅膀|Cánh rồng|Asas de dragão
제트팩|Jetpack|ジェットパック|Mochila cohete|喷气背包|Ba lô phản lực|Mochila a jato
거북이 등딱지|Turtle shell|カメの甲羅|Caparazón de tortuga|龟壳|Mai rùa|Casco de tartaruga
화살통|Quiver|矢筒|Carcaj|箭袋|Ống tên|Aljava
등 방패|Back shield|背中の盾|Escudo en la espalda|背盾|Khiên đeo lưng|Escudo nas costas
여우 꼬리|Fox tail|キツネのしっぽ|Cola de zorro|狐狸尾巴|Đuôi cáo|Cauda de raposa
풍선 세 개|Three balloons|風船3つ|Tres globos|三个气球|Ba quả bóng bay|Três balões
연|Kite|凧|Cometa|风筝|Diều|Pipa
요정 날개|Fairy wings|妖精の羽|Alas de hada|精灵翅膀|Cánh tiên|Asas de fada
배터리팩|Battery pack|バッテリーパック|Batería portátil|电池包|Bộ pin|Bateria
검|Sword|剣|Espada|剑|Kiếm|Espada
마법 지팡이|Magic wand|魔法の杖|Varita mágica|魔法杖|Đũa phép|Varinha mágica
풍선|Balloon|風船|Globo|气球|Bóng bay|Balão
깃발|Flag|旗|Bandera|旗帜|Lá cờ|Bandeira
랜턴|Lantern|ランタン|Farol|提灯|Đèn lồng|Lanterna
횃불|Torch|たいまつ|Antorcha|火把|Đuốc|Tocha
우산|Umbrella|かさ|Paraguas|雨伞|Ô|Guarda-chuva
아이스크림|Ice cream|アイスクリーム|Helado|冰淇淋|Kem|Sorvete
트로피|Trophy|トロフィー|Trofeo|奖杯|Cúp|Troféu
곡괭이|Pickaxe|つるはし|Pico|镐|Cuốc chim|Picareta
삽|Shovel|シャベル|Pala|铲子|Xẻng|Pá
꽃다발|Bouquet|花束|Ramo de flores|花束|Bó hoa|Buquê
막대사탕|Lollipop|ペロペロキャンディ|Piruleta|棒棒糖|Kẹo mút|Pirulito
머그컵|Mug|マグカップ|Taza|马克杯|Cốc|Caneca
책|Book|本|Libro|书|Sách|Livro
방패|Shield|盾|Escudo|盾牌|Khiên|Escudo
머플러|Muffler|マフラー|Bufanda|围脖|Khăn ống|Cachecol
넥타이|Necktie|ネクタイ|Corbata|领带|Cà vạt|Gravata
나비넥타이|Bow tie|蝶ネクタイ|Pajarita|领结|Nơ cổ|Gravata-borboleta
목걸이|Necklace|ネックレス|Collar|项链|Dây chuyền|Colar
메달|Medal|メダル|Medalla|奖牌|Huy chương|Medalha
헤드폰|Headphones|ヘッドホン|Auriculares|耳机|Tai nghe|Fones de ouvido
방울 목줄|Bell collar|鈴の首輪|Collar con cascabel|铃铛项圈|Vòng cổ chuông|Coleira com guizo
삼각 스카프|Triangle scarf|三角スカーフ|Pañuelo triangular|三角巾|Khăn tam giác|Lenço triangular
하와이 레이|Hawaiian lei|ハワイのレイ|Collar hawaiano|夏威夷花环|Vòng hoa Hawaii|Colar havaiano
반다나|Bandana|バンダナ|Bandana|头巾|Khăn bandana|Bandana
금체인|Gold chain|金のチェーン|Cadena de oro|金链子|Dây chuyền vàng|Corrente de ouro
긴 목도리|Long scarf|ロングマフラー|Bufanda larga|长围巾|Khăn quàng dài|Cachecol longo
황금|Golden|黄金|Oro|黄金|Hoàng kim|Ouro
은빛|Silvery|銀色の輝き|Plata|银光|Ánh bạc|Prata
로즈골드|Rose gold|ローズゴールド|Oro rosa|玫瑰金|Vàng hồng|Ouro rosé
흑철|Black iron|黒鉄|Hierro negro|黑铁|Sắt đen|Ferro negro
청동|Bronze|青銅|Bronce|青铜|Đồng thau|Bronze
주황 불꽃|Orange flame|オレンジの炎|Llama naranja|橙色火焰|Lửa cam|Chama laranja
푸른 불꽃|Blue flame|青い炎|Llama azul|蓝色火焰|Lửa xanh dương|Chama azul
보라 불꽃|Purple flame|紫の炎|Llama morada|紫色火焰|Lửa tím|Chama roxa
초록 불꽃|Green flame|緑の炎|Llama verde|绿色火焰|Lửa xanh lá|Chama verde
분홍 불꽃|Pink flame|ピンクの炎|Llama rosa|粉色火焰|Lửa hồng|Chama rosa
얼음|Ice|氷|Hielo|冰|Băng|Gelo
심해|Deep sea|深海|Abismo marino|深海|Biển sâu|Mar profundo
오로라|Aurora|オーロラ|Aurora|极光|Cực quang|Aurora
달빛|Moonlight|月光|Luz de luna|月光|Ánh trăng|Luar
핑크 네온|Pink neon|ピンクネオン|Neón rosa|粉色霓虹|Neon hồng|Neon rosa
시안 네온|Cyan neon|シアンネオン|Neón cian|青色霓虹|Neon lục lam|Neon ciano
라임 네온|Lime neon|ライムネオン|Neón lima|青柠霓虹|Neon chanh|Neon lima
퍼플 네온|Purple neon|パープルネオン|Neón morado|紫色霓虹|Neon tím|Neon roxo
오렌지 네온|Orange neon|オレンジネオン|Neón naranja|橙色霓虹|Neon cam|Neon laranja
로열 레드|Royal red|ロイヤルレッド|Rojo real|皇家红|Đỏ hoàng gia|Vermelho real
로열 블루|Royal blue|ロイヤルブルー|Azul real|皇家蓝|Xanh hoàng gia|Azul real
에메랄드|Emerald|エメラルド|Esmeralda|祖母绿|Ngọc lục bảo|Esmeralda
로열 퍼플|Royal purple|ロイヤルパープル|Púrpura real|皇家紫|Tím hoàng gia|Roxo real
블랙|Black|ブラック|Negro|黑|Đen|Preto
순백|Pure white|純白|Blanco puro|纯白|Trắng tinh|Branco puro
황금빛|Golden glow|黄金色|Dorado brillante|金光色|Vàng óng|Dourado brilhante
하늘빛|Sky tint|空の色|Tono celeste|天蓝色调|Sắc trời|Tom de céu
분홍빛|Pink tint|ピンク色|Tono rosado|粉色调|Sắc hồng|Tom rosado
노란 별|Yellow star|黄色の星|Estrella amarilla|黄色星星|Sao vàng|Estrela amarela
하늘 별|Sky blue star|水色の星|Estrella celeste|天蓝星星|Sao xanh da trời|Estrela azul-céu
분홍 별|Pink star|ピンクの星|Estrella rosa|粉色星星|Sao hồng|Estrela rosa
보라 별|Purple star|紫の星|Estrella morada|紫色星星|Sao tím|Estrela roxa
초록 별|Green star|緑の星|Estrella verde|绿色星星|Sao xanh lá|Estrela verde
하양|White|白|Blanco|白|Trắng|Branco
진홍|Crimson|深紅|Carmesí|深红|Đỏ thẫm|Carmesim
은하 보라|Galaxy purple|銀河パープル|Morado galaxia|银河紫|Tím ngân hà|Roxo galáxia
은하 파랑|Galaxy blue|銀河ブルー|Azul galaxia|银河蓝|Xanh ngân hà|Azul galáxia
은하 핑크|Galaxy pink|銀河ピンク|Rosa galaxia|银河粉|Hồng ngân hà|Rosa galáxia
레인보우|Rainbow|レインボー|Arcoíris|彩虹|Cầu vồng|Arco-íris
바다|Ocean|海|Océano|海洋|Đại dương|Oceano
산호|Coral|サンゴ|Coral|珊瑚|San hô|Coral
진주|Pearl|真珠|Perla|珍珠|Ngọc trai|Pérola
핑크|Pink|ピンク|Rosa|粉|Hồng|Rosa
밤색|Chestnut|栗色|Castaño|栗色|Hạt dẻ|Castanho
라벤더|Lavender|ラベンダー|Lavanda|薰衣草紫|Oải hương|Lavanda
붉은 눈|Red eyes|赤い目|Ojos rojos|红眼睛|Mắt đỏ|Olhos vermelhos
푸른 눈|Blue eyes|青い目|Ojos azules|蓝眼睛|Mắt xanh dương|Olhos azuis
금빛 눈|Golden eyes|金の目|Ojos dorados|金眼睛|Mắt vàng|Olhos dourados
보라 눈|Purple eyes|紫の目|Ojos morados|紫眼睛|Mắt tím|Olhos roxos
녹색 눈|Green eyes|緑の目|Ojos verdes|绿眼睛|Mắt xanh lá|Olhos verdes
적룡|Red dragon|赤竜|Dragón rojo|红龙|Rồng đỏ|Dragão vermelho
청룡|Blue dragon|青竜|Dragón azul|青龙|Rồng xanh|Dragão azul
녹룡|Green dragon|緑竜|Dragón verde|绿龙|Rồng lục|Dragão verde
금룡|Gold dragon|金竜|Dragón dorado|金龙|Rồng vàng|Dragão dourado
흑룡|Black dragon|黒竜|Dragón negro|黑龙|Rồng đen|Dragão negro
심야|Midnight|真夜中|Medianoche|午夜|Nửa đêm|Meia-noite
숲|Forest|森|Bosque|森林|Rừng|Floresta
황금 갑옷|Golden armor|黄金のよろい|Armadura dorada|黄金盔甲|Giáp vàng|Armadura dourada
사이버 재킷|Cyber jacket|サイバージャケット|Chaqueta cibernética|赛博夹克|Áo khoác cyber|Jaqueta cibernética
우주 전사복|Space warrior suit|宇宙戦士スーツ|Traje de guerrero espacial|太空战士服|Đồ chiến binh vũ trụ|Traje de guerreiro espacial
스타 블루|Star blue|スターブルー|Azul estelar|星光蓝|Xanh ánh sao|Azul estelar
스타 레드|Star red|スターレッド|Rojo estelar|星光红|Đỏ ánh sao|Vermelho estelar
스타 그린|Star green|スターグリーン|Verde estelar|星光绿|Lục ánh sao|Verde estelar
스타 골드|Star gold|スターゴールド|Oro estelar|星光金|Vàng ánh sao|Ouro estelar
스타 퍼플|Star purple|スターパープル|Morado estelar|星光紫|Tím ánh sao|Roxo estelar
은하 후드|Galaxy hoodie|銀河パーカー|Sudadera galaxia|银河连帽衫|Hoodie ngân hà|Moletom galáxia
로열 코트|Royal coat|ロイヤルコート|Abrigo real|皇家大衣|Áo choàng hoàng gia|Casaco real
닌자복|Ninja outfit|忍者装束|Traje ninja|忍者服|Đồ ninja|Traje ninja
불꽃 재킷|Flame jacket|炎のジャケット|Chaqueta de fuego|火焰夹克|Áo khoác lửa|Jaqueta de chamas
용비늘 갑옷|Dragon scale armor|竜うろこのよろい|Armadura de escamas de dragón|龙鳞甲|Giáp vảy rồng|Armadura de escamas
천사 로브|Angel robe|天使のローブ|Túnica de ángel|天使长袍|Áo choàng thiên thần|Manto de anjo
황금 레깅 갑옷|Golden leg armor|黄金のすね当て|Perneras doradas|黄金腿甲|Giáp chân vàng|Perneiras douradas
네온 라인 팬츠|Neon line pants|ネオンラインパンツ|Pantalón con líneas neón|霓虹线条裤|Quần viền neon|Calça com linhas neon
용비늘 바지|Dragon scale pants|竜うろこのズボン|Pantalón de escamas de dragón|龙鳞裤|Quần vảy rồng|Calça de escamas
로열 바지|Royal pants|ロイヤルパンツ|Pantalón real|皇家长裤|Quần hoàng gia|Calça real
은하 레깅스|Galaxy leggings|銀河レギンス|Mallas galaxia|银河紧身裤|Quần legging ngân hà|Legging galáxia
닌자 바지|Ninja pants|忍者ズボン|Pantalón ninja|忍者裤|Quần ninja|Calça ninja
플레임 팬츠|Flame pants|フレイムパンツ|Pantalón de llamas|火焰裤|Quần lửa|Calça de chamas
불꽃 부츠|Flame boots|炎のブーツ|Botas de fuego|火焰靴|Ủng lửa|Botas de chamas
황금 부츠|Golden boots|黄金のブーツ|Botas doradas|黄金靴|Ủng vàng|Botas douradas
네온 스니커즈|Neon sneakers|ネオンスニーカー|Zapatillas neón|霓虹运动鞋|Giày neon|Tênis neon
천사 샌들|Angel sandals|天使のサンダル|Sandalias de ángel|天使凉鞋|Xăng-đan thiên thần|Sandálias de anjo
용 발톱 부츠|Dragon claw boots|竜の爪ブーツ|Botas garra de dragón|龙爪靴|Ủng vuốt rồng|Botas garra de dragão
흑자|Black violet|黒紫|Violeta oscuro|黑紫|Tím đen|Violeta escuro
암청|Dark blue|暗い青|Azul oscuro|暗蓝|Xanh đậm|Azul-escuro
사파이어|Sapphire|サファイア|Zafiro|蓝宝石|Lam ngọc|Safira
전기 파랑|Electric blue|エレキブルー|Azul eléctrico|电光蓝|Xanh điện|Azul elétrico
전기 노랑|Electric yellow|エレキイエロー|Amarillo eléctrico|电光黄|Vàng điện|Amarelo elétrico
전기 보라|Electric purple|エレキパープル|Morado eléctrico|电光紫|Tím điện|Roxo elétrico
암적|Dark red|暗い赤|Rojo oscuro|暗红|Đỏ sẫm|Vermelho-escuro
심청|Deep blue|深い青|Azul profundo|深蓝|Xanh thẫm|Azul profundo
산타 레드|Santa red|サンタレッド|Rojo navideño|圣诞红|Đỏ Noel|Vermelho natalino
초록 요정|Green elf|緑の妖精|Duende verde|绿精灵|Tiên xanh|Duende verde
눈 파랑|Snow blue|雪の青|Azul nieve|雪蓝|Xanh tuyết|Azul neve
금방울|Gold bell|金の鈴|Cascabel dorado|金铃铛|Chuông vàng|Guizo dourado
은방울|Silver bell|銀の鈴|Cascabel plateado|银铃铛|Chuông bạc|Guizo prateado
빨간 방울|Red bell|赤い鈴|Cascabel rojo|红铃铛|Chuông đỏ|Guizo vermelho
고양이|Cat|ねこ|Gato|猫|Mèo|Gato
토끼|Bunny|うさぎ|Conejo|兔子|Thỏ|Coelho
병아리|Chick|ひよこ|Pollito|小鸡|Gà con|Pintinho
아기 용|Baby dragon|子ドラゴン|Dragoncito|小龙|Rồng con|Filhote de dragão
로봇|Robot|ロボット|Robot|机器人|Rô-bốt|Robô
눈 흰색|Snow white|雪の白|Blanco nieve|雪白|Trắng tuyết|Branco neve
얼음 하늘|Ice sky|氷の水色|Celeste hielo|冰天蓝|Xanh băng|Azul gelo
서리 은|Frost silver|霜の銀|Plata escarcha|霜银|Bạc sương giá|Prata glacial
벚꽃 분홍|Cherry blossom pink|桜ピンク|Rosa sakura|樱花粉|Hồng anh đào|Rosa cerejeira
연분홍|Pale pink|薄ピンク|Rosa pálido|浅粉|Hồng nhạt|Rosa-claro
벚꽃 흰|Blossom white|桜ホワイト|Blanco sakura|樱花白|Trắng anh đào|Branco cerejeira
먹색|Ink black|墨色|Negro tinta|墨色|Màu mực|Preto nanquim
금빛|Gold tone|金の色|Tono dorado|金色调|Sắc vàng|Tom dourado
눈물 파랑|Tear blue|涙の青|Azul lágrima|泪水蓝|Xanh giọt lệ|Azul lágrima
눈물 하늘|Tear sky|涙の水色|Celeste lágrima|泪水天蓝|Xanh lệ nhạt|Celeste lágrima
혀 분홍|Tongue pink|舌のピンク|Rosa lengua|舌头粉|Hồng lưỡi|Rosa língua
혀 빨강|Tongue red|舌の赤|Rojo lengua|舌头红|Đỏ lưỡi|Vermelho língua
에픽|Epic|エピック|Épico|史诗|Sử thi|Épico
불꽃 머리|Flame hair|炎ヘア|Pelo de fuego|火焰发型|Tóc lửa|Cabelo de chamas
메롱|Tongue out|あっかんべー|Sacar la lengua|吐舌头|Lè lưỡi|Língua de fora
화남|Angry|おこり顔|Enfadado|生气|Tức giận|Bravo
울음|Crying|泣き顔|Llorando|哭泣|Khóc|Chorando
황금 왕관|Golden crown|黄金の王冠|Corona dorada|黄金王冠|Vương miện vàng|Coroa dourada
별밤|Starry night|星空|Noche estrellada|星夜|Đêm sao|Noite estrelada
닌자|Ninja|忍者|Ninja|忍者|Ninja|Ninja
레어|Rare|レア|Raro|稀有|Hiếm|Raro
황금 트로피|Golden trophy|黄金トロフィー|Trofeo dorado|黄金奖杯|Cúp vàng|Troféu dourado`;
  window.I18N.table(text);
  window.I18N.items(text.split('\n').map(l => l.split('|')[0]));
})();
