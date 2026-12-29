/* 글로벌 사전: 'ko|en|ja|es|zh|vi|pt'. # 은 숫자 자리예요. */
(function () {
  if (!window.I18N || !window.I18N.table) return;
  /* 빠른 채팅: 보내는 사람은 한국어, 받는 사람은 자기 언어로 보여요 */
  window.I18N.table(`안녕!|Hi!|こんにちは！|¡Hola!|你好！|Xin chào!|Oi!
같이 하자!|Let's play!|一緒にやろう！|¡Juguemos!|一起玩吧！|Chơi cùng nào!|Vamos jogar!
잘했어!|Well done!|よくできた！|¡Bien hecho!|干得好！|Giỏi lắm!|Muito bem!
고마워|Thank you|ありがとう|Gracias|谢谢|Cảm ơn|Obrigado
미안해|Sorry|ごめんね|Lo siento|对不起|Xin lỗi|Desculpa
기다려 줘|Wait for me|待ってて|Espérame|等等我|Đợi mình với|Me espera
도와줘!|Help me!|手伝って！|¡Ayúdame!|帮帮我！|Giúp mình!|Me ajuda!
화이팅!|Go for it!|がんばれ！|¡Ánimo!|加油！|Cố lên!|Força!
다음에 또 하자|Let's play again later|また今度遊ぼう|Juguemos otra vez|下次再玩|Lần sau chơi tiếp|Jogamos de novo depois
📍 여기야!|📍 Over here!|📍 ここだよ！|📍 ¡Aquí!|📍 在这里！|📍 Ở đây!|📍 Aqui!`);
  /* 메인 화면 (영·일·스페인은 i18n.js 에 있어요) */
  window.I18N.table(`로그인||||登录|Đăng nhập|Entrar
로그아웃||||退出登录|Đăng xuất|Sair
회원가입||||注册|Đăng ký|Cadastro
가입하기||||注册|Đăng ký|Cadastrar
아이디||||账号|Tên đăng nhập|ID
비밀번호||||密码|Mật khẩu|Senha
비밀번호 확인||||确认密码|Xác nhận mật khẩu|Confirmar senha
닉네임||||昵称|Biệt danh|Apelido
6자 이상||||至少6个字符|Ít nhất 6 ký tự|Mínimo 6 caracteres
계정이 없으신가요?||||没有账号？|Chưa có tài khoản?|Não tem conta?
이미 계정이 있으신가요?||||已有账号？|Đã có tài khoản?|Já tem conta?
이용약관||||使用条款|Điều khoản|Termos de uso
개인정보 처리방침||||隐私政策|Chính sách riêng tư|Política de privacidade
▶ 플레이||||▶ 开始游戏|▶ Chơi|▶ Jogar
← 로비로||||← 返回大厅|← Về sảnh|← Voltar ao lobby
로비로||||返回大厅|Về sảnh|Ao lobby
게임 검색||||搜索游戏|Tìm trò chơi|Buscar jogos
전체||||全部|Tất cả|Todos
여러 명||||多人|Nhiều người|Multijogador
혼자||||单人|Một người|Solo
모바일||||手机|Di động|Celular
인기||||热门|Phổ biến|Populares
최신||||最新|Mới nhất|Recentes
아바타||||形象|Avatar|Avatar
아바타 꾸미기||||装扮形象|Tùy chỉnh avatar|Personalizar avatar
상점||||商店|Cửa hàng|Loja
친구||||好友|Bạn bè|Amigos
내 친구||||我的好友|Bạn của tôi|Meus amigos
친구 추가||||添加好友|Thêm bạn|Adicionar amigo
받은 요청||||收到的请求|Lời mời đã nhận|Pedidos recebidos
닫기||||关闭|Đóng|Fechar
저장||||保存|Lưu|Salvar
취소||||取消|Hủy|Cancelar
삭제||||删除|Xóa|Excluir
다음||||下一步|Tiếp|Próximo
건너뛰기||||跳过|Bỏ qua|Pular
시작하기!||||开始！|Bắt đầu!|Começar!
보내기||||发送|Gửi|Enviar
초대||||邀请|Mời|Convidar
수락||||接受|Chấp nhận|Aceitar
거절||||拒绝|Từ chối|Recusar
🏆 순위||||🏆 排行榜|🏆 Xếp hạng|🏆 Ranking
🚩 신고||||🚩 举报|🚩 Báo cáo|🚩 Denunciar
🚩 신고하기||||🚩 举报|🚩 Báo cáo|🚩 Denunciar
📲 앱 설치||||📲 安装应用|📲 Cài ứng dụng|📲 Instalar app
❓ 도움말||||❓ 帮助|❓ Trợ giúp|❓ Ajuda
불러오는 중...||||加载中...|Đang tải...|Carregando...
게임 고르기||||选择游戏|Chọn trò chơi|Escolher jogo
친구와 함께||||和好友一起|Chơi cùng bạn|Com amigos
안전하게 놀기||||安全游戏|Chơi an toàn|Jogue com segurança`);
  /* 게임 공통 */
  window.I18N.table(`#초|#s|#秒|# s|#秒|# giây|# s
#분|# min|#分|# min|#分钟|# phút|# min
#개|×#|#個|×#|#个|× #|×#
#점|# pts|#点|# pts|#分|# điểm|# pts
#명|# players|#人|# jugadores|#人|# người|# jogadores
#층|Floor #|#階|Piso #|第#层|Tầng #|Andar #
#일째|Day #|#日目|Día #|第#天|Ngày #|Dia #
#번|# times|#回|# veces|#次|# lần|# vezes
#분 전|# min ago|#分前|hace # min|#分钟前|# phút trước|há # min
#시간 전|# h ago|#時間前|hace # h|#小时前|# giờ trước|há # h
#일 전|# days ago|#日前|hace # días|#天前|# ngày trước|há # dias
#분 남음|# min left|残り#分|quedan # min|剩余#分钟|còn # phút|faltam # min
꺼짐|Off|オフ|Desactivado|关|Tắt|Desligado
켜짐|On|オン|Activado|开|Bật|Ligado
받기|Claim|受け取る|Recibir|领取|Nhận|Receber
받음|Claimed|受取済み|Recibido|已领取|Đã nhận|Recebido
완료|Done|完了|Completado|完成|Hoàn thành|Concluído
확인|OK|確認|Aceptar|确认|Xác nhận|OK
설정|Settings|設定|Ajustes|设置|Cài đặt|Configurações
메뉴|Menu|メニュー|Menú|菜单|Menu|Menu
시작|Start|スタート|Empezar|开始|Bắt đầu|Começar
시작하기|Start|はじめる|Empezar|开始|Bắt đầu|Começar
계속하기|Continue|つづける|Continuar|继续|Tiếp tục|Continuar
다시 하기|Play again|もう一度|Jugar otra vez|再玩一次|Chơi lại|Jogar de novo
다시 도전|Try again|再挑戦|Reintentar|再次挑战|Thử lại|Tentar de novo
다시|Again|もう一度|Otra vez|再来|Lại|De novo
한 번 더|Once more|もう一回|Una vez más|再来一次|Thêm lần nữa|Mais uma vez
플레이|Play|プレイ|Jugar|开始|Chơi|Jogar
일시정지|Paused|一時停止|Pausa|暂停|Tạm dừng|Pausado
뒤로|Back|戻る|Atrás|返回|Quay lại|Voltar
로비|Lobby|ロビー|Lobby|大厅|Sảnh|Lobby
그만|Quit|やめる|Salir|退出|Thoát|Sair
포기|Give up|あきらめる|Rendirse|放弃|Bỏ cuộc|Desistir
열기|Open|開く|Abrir|打开|Mở|Abrir
선택|Select|選ぶ|Elegir|选择|Chọn|Escolher
선택됨|Selected|選択中|Elegido|已选择|Đã chọn|Escolhido
고르기|Choose|選ぶ|Elegir|挑选|Chọn|Escolher
장착|Equip|装備する|Equipar|装备|Trang bị|Equipar
착용|Wear|着る|Usar|穿戴|Mặc|Vestir
착용 중|Wearing|着用中|Puesto|穿戴中|Đang mặc|Vestindo
사용|Use|使う|Usar|使用|Dùng|Usar
사용 중|In use|使用中|En uso|使用中|Đang dùng|Em uso
적용|Apply|適用|Aplicar|应用|Áp dụng|Aplicar
구매|Buy|購入|Comprar|购买|Mua|Comprar
구입|Buy|買う|Comprar|购买|Mua|Comprar
구매 완료|Purchased|購入済み|Comprado|已购买|Đã mua|Comprado
판매|Sell|販売|Vender|出售|Bán|Vender
팔기|Sell|売る|Vender|卖出|Bán|Vender
품절|Sold out|売り切れ|Agotado|售罄|Hết hàng|Esgotado
무료|Free|無料|Gratis|免费|Miễn phí|Grátis
보유|Owned|所持|Tienes|拥有|Đang có|Você tem
잠김|Locked|ロック中|Bloqueado|未解锁|Đã khóa|Bloqueado
준비|Ready|準備|Listo|准备|Sẵn sàng|Pronto
필요|Needed|必要|Necesario|需要|Cần|Necessário
부족|Not enough|不足|Falta|不足|Thiếu|Insuficiente
재료|Materials|材料|Materiales|材料|Nguyên liệu|Materiais
재료가 부족해요|Not enough materials|材料が足りません|Faltan materiales|材料不足|Thiếu nguyên liệu|Faltam materiais
재료가 모자라요|Not enough materials|材料が足りません|Faltan materiales|材料不足|Thiếu nguyên liệu|Faltam materiais
돈이 부족해요|Not enough money|お金が足りません|No tienes dinero|钱不够|Không đủ tiền|Dinheiro insuficiente
루비가 부족해요|Not enough rubies|ルビーが足りません|Faltan rubíes|红宝石不足|Không đủ hồng ngọc|Rubis insuficientes
루비|Rubies|ルビー|Rubíes|红宝石|Hồng ngọc|Rubis
내 루비|My rubies|マイルビー|Mis rubíes|我的红宝石|Hồng ngọc của tôi|Meus rubis
루비 상점|Ruby shop|ルビーショップ|Tienda de rubíes|红宝石商店|Cửa hàng hồng ngọc|Loja de rubis
다이아|Diamonds|ダイヤ|Diamantes|钻石|Kim cương|Diamantes
돈|Money|お金|Dinero|金钱|Tiền|Dinheiro
코인|Coins|コイン|Monedas|金币|Xu|Moedas
동전|Coins|コイン|Monedas|硬币|Đồng xu|Moedas
점수|Score|スコア|Puntos|分数|Điểm|Pontos
최고|Best|ベスト|Mejor|最佳|Cao nhất|Recorde
최고 기록|Best record|最高記録|Récord|最高纪录|Kỷ lục|Recorde
최고 단계|Max level|最高レベル|Nivel máximo|最高级|Cấp cao nhất|Nível máximo
새 기록|New record|新記録|Nuevo récord|新纪录|Kỷ lục mới|Novo recorde
내 기록|My record|自分の記録|Mi récord|我的纪录|Kỷ lục của tôi|Meu recorde
내 최고|My best|自己ベスト|Mi mejor|我的最佳|Tốt nhất của tôi|Meu melhor
내 순위|My rank|自分の順位|Mi puesto|我的排名|Hạng của tôi|Minha posição
기록|Record|記録|Récord|纪录|Kỷ lục|Recorde
아직 기록이 없어요|No records yet|まだ記録がありません|Aún sin récords|还没有纪录|Chưa có kỷ lục|Sem recordes ainda
아직 없어요|Nothing yet|まだありません|Aún no hay nada|暂时没有|Chưa có|Nada ainda
비어 있어요|Empty|空っぽです|Está vacío|是空的|Trống|Vazio
아무것도 없어요|Nothing here|何もありません|No hay nada|什么都没有|Không có gì|Nada aqui
순위|Ranking|ランキング|Clasificación|排名|Xếp hạng|Ranking
보상|Reward|ごほうび|Premio|奖励|Phần thưởng|Recompensa
보상 받기|Claim reward|報酬を受け取る|Recibir premio|领取奖励|Nhận thưởng|Receber recompensa
받을 보상 모두 받기|Claim all rewards|まとめて受け取る|Recibir todo|全部领取|Nhận tất cả|Receber tudo
업적|Achievements|実績|Logros|成就|Thành tích|Conquistas
도전|Challenge|挑戦|Reto|挑战|Thử thách|Desafio
도전 과제|Challenges|チャレンジ|Retos|挑战任务|Thử thách|Desafios
주간 도전|Weekly challenge|週間チャレンジ|Reto semanal|每周挑战|Thử thách tuần|Desafio semanal
오늘의 퀘스트|Today's quests|今日のクエスト|Misiones de hoy|今日任务|Nhiệm vụ hôm nay|Missões de hoje
퀘스트 완료|Quest complete|クエスト完了|Misión cumplida|任务完成|Hoàn thành nhiệm vụ|Missão concluída
의뢰|Request|依頼|Encargo|委托|Yêu cầu|Pedido
의뢰 완료|Request complete|依頼完了|Encargo cumplido|委托完成|Hoàn thành yêu cầu|Pedido concluído
임무|Mission|ミッション|Misión|任务|Nhiệm vụ|Missão
목표|Goal|目標|Objetivo|目标|Mục tiêu|Objetivo
다음 목표|Next goal|次の目標|Siguiente meta|下一个目标|Mục tiêu tiếp|Próxima meta
진행 중|In progress|進行中|En curso|进行中|Đang làm|Em andamento
달성|Achieved|達成|Logrado|达成|Đạt được|Alcançado
출석|Check-in|ログインボーナス|Asistencia|签到|Điểm danh|Presença
이벤트|Event|イベント|Evento|活动|Sự kiện|Evento
결과|Results|結果|Resultados|结果|Kết quả|Resultado
성공|Success|成功|Éxito|成功|Thành công|Sucesso
승리|Victory|勝利|Victoria|胜利|Chiến thắng|Vitória
이겼어요|You won!|勝ちました！|¡Ganaste!|你赢了！|Bạn thắng!|Você venceu!
완주|Finished|完走|Terminado|完赛|Về đích|Concluído
도착|Arrived|ゴール|Llegada|到达|Đến đích|Chegada
탈출 성공|Escaped!|脱出成功|¡Escapaste!|逃脱成功|Thoát thành công|Fuga concluída
난이도|Difficulty|難易度|Dificultad|难度|Độ khó|Dificuldade
쉬움|Easy|かんたん|Fácil|简单|Dễ|Fácil
보통|Normal|ふつう|Normal|普通|Thường|Normal
어려움|Hard|むずかしい|Difícil|困难|Khó|Difícil
악몽|Nightmare|悪夢|Pesadilla|噩梦|Ác mộng|Pesadelo
연습|Practice|練習|Práctica|练习|Luyện tập|Treino
낮음|Low|低|Baja|低|Thấp|Baixo
높음|High|高|Alta|高|Cao|Alto
속도|Speed|スピード|Velocidad|速度|Tốc độ|Velocidade
이동 속도|Move speed|移動速度|Velocidad de movimiento|移动速度|Tốc độ di chuyển|Velocidade
체력|HP|体力|Salud|体力|Máu|Vida
기력|Energy|スタミナ|Energía|精力|Thể lực|Energia
피해|Damage|ダメージ|Daño|伤害|Sát thương|Dano
회복|Heal|回復|Curar|恢复|Hồi phục|Curar
경험치|XP|経験値|Experiencia|经验|Kinh nghiệm|XP
레벨|Level|レベル|Nivel|等级|Cấp|Nível
레벨 #|Level #|レベル#|Nivel #|#级|Cấp #|Nível #
단계|Stage|ステージ|Fase|阶段|Giai đoạn|Fase
등급|Grade|ランク|Rango|品级|Hạng|Grau
일반|Common|ノーマル|Común|普通|Thường|Comum
고급|Uncommon|アンコモン|Poco común|高级|Cao cấp|Incomum
희귀|Rare|レア|Raro|稀有|Hiếm|Raro
전설|Legendary|伝説|Legendario|传说|Huyền thoại|Lendário
신화|Mythic|神話|Mítico|神话|Thần thoại|Mítico
기본|Basic|基本|Básico|基础|Cơ bản|Básico
아이템|Items|アイテム|Objetos|道具|Vật phẩm|Itens
장비|Gear|装備|Equipo|装备|Trang bị|Equipamento
도구|Tools|道具|Herramientas|工具|Công cụ|Ferramentas
가방|Bag|バッグ|Bolsa|背包|Túi|Mochila
도감|Collection|図鑑|Colección|图鉴|Bộ sưu tập|Coleção
칭호|Title|称号|Título|称号|Danh hiệu|Título
이름|Name|名前|Nombre|名字|Tên|Nome
성장|Growth|成長|Crecimiento|成长|Phát triển|Crescimento
강화|Upgrade|強化|Mejorar|强化|Nâng cấp|Melhorar
제작|Craft|作成|Fabricar|制作|Chế tạo|Criar
만들기|Make|作る|Crear|制作|Tạo|Criar
연구|Research|研究|Investigar|研究|Nghiên cứu|Pesquisa
꾸미기|Decorate|かざる|Decorar|装饰|Trang trí|Decorar
시간|Time|時間|Tiempo|时间|Thời gian|Tempo
남음|left|残り|restante|剩余|còn lại|restante
오늘|Today|今日|Hoy|今天|Hôm nay|Hoje
지금|Now|今|Ahora|现在|Bây giờ|Agora
방|Room|部屋|Sala|房间|Phòng|Sala
방 만들기|Create room|部屋を作る|Crear sala|创建房间|Tạo phòng|Criar sala
방 코드|Room code|部屋コード|Código de sala|房间代码|Mã phòng|Código da sala
방 코드 #자리|#-digit room code|#けたの部屋コード|Código de # dígitos|#位房间代码|Mã phòng # số|Código de # dígitos
방 코드 #자리를 입력하세요|Enter the #-digit room code|#けたのコードを入力|Escribe el código de # dígitos|请输入#位房间代码|Nhập mã phòng # số|Digite o código de # dígitos
참가|Join|参加|Unirse|加入|Tham gia|Entrar
참가자|Players|参加者|Participantes|参与者|Người tham gia|Participantes
플레이어|Player|プレイヤー|Jugador|玩家|Người chơi|Jogador
대기실|Waiting room|待機室|Sala de espera|等候室|Phòng chờ|Sala de espera
관전|Spectate|観戦|Observar|观战|Xem|Assistir
팀|Team|チーム|Equipo|队伍|Đội|Time
방장이 나가서 방이 닫혔어요|The host left, so the room closed|ホストが退出して部屋が閉じました|El anfitrión salió y la sala se cerró|房主离开，房间已关闭|Chủ phòng đã rời, phòng đóng|O anfitrião saiu e a sala fechou
응답이 없어요. 다시 시도해 주세요|No response. Please try again|応答がありません。もう一度お試しください|Sin respuesta. Inténtalo de nuevo|无响应，请重试|Không phản hồi. Vui lòng thử lại|Sem resposta. Tente novamente
불러오는 중…|Loading…|読み込み中…|Cargando…|加载中…|Đang tải…|Carregando…
온라인은 플랫폼 안에서 열면 쓸 수 있어요|Online play works when opened inside FloxLand|オンラインはFloxLand内で開くと使えます|El modo en línea funciona dentro de FloxLand|在FloxLand内打开即可联机|Chơi trực tuyến khi mở trong FloxLand|O modo online funciona dentro do FloxLand
점프|Jump|ジャンプ|Saltar|跳跃|Nhảy|Pular
이동|Move|移動|Mover|移动|Di chuyển|Mover
질주|Sprint|ダッシュ|Correr|冲刺|Chạy nhanh|Correr
대시|Dash|ダッシュ|Impulso|冲刺|Lướt|Impulso
가기|Go|行く|Ir|前往|Đi|Ir
출발|Go|出発|Salida|出发|Xuất phát|Largada
체크포인트|Checkpoint|チェックポイント|Punto de control|检查点|Điểm lưu|Ponto de controle
도움말|Help|ヘルプ|Ayuda|帮助|Trợ giúp|Ajuda
안내|Guide|案内|Guía|说明|Hướng dẫn|Guia
소리|Sound|サウンド|Sonido|声音|Âm thanh|Som
효과음|Sound effects|効果音|Efectos|音效|Hiệu ứng âm|Efeitos
그래픽|Graphics|グラフィック|Gráficos|画质|Đồ họa|Gráficos
화면 흔들림|Screen shake|画面の揺れ|Vibración de pantalla|屏幕震动|Rung màn hình|Tremor de tela
시점 민감도|Camera sensitivity|視点の感度|Sensibilidad de cámara|视角灵敏度|Độ nhạy góc nhìn|Sensibilidade da câmera
튜토리얼 다시 보기|Replay tutorial|チュートリアルをもう一度|Ver tutorial otra vez|重看教程|Xem lại hướng dẫn|Rever tutorial
상인|Merchant|商人|Mercader|商人|Thương nhân|Comerciante
떠돌이 상인|Traveling merchant|旅の商人|Mercader ambulante|流浪商人|Thương nhân lang thang|Comerciante viajante
보스|Boss|ボス|Jefe|首领|Trùm|Chefe
몬스터|Monster|モンスター|Monstruo|怪物|Quái vật|Monstro
펫|Pet|ペット|Mascota|宠物|Thú cưng|Pet
먹이|Food|えさ|Comida|饲料|Thức ăn|Comida
낚시|Fishing|釣り|Pesca|钓鱼|Câu cá|Pesca
낚시하기|Go fishing|釣りをする|Pescar|去钓鱼|Đi câu|Pescar
물고기|Fish|魚|Peces|鱼|Cá|Peixes
텃밭|Garden plot|畑|Huerto|菜园|Vườn rau|Horta
심기|Plant|植える|Plantar|种植|Trồng|Plantar
수확|Harvest|収穫|Cosechar|收获|Thu hoạch|Colher
요리|Cooking|料理|Cocina|烹饪|Nấu ăn|Cozinha
식당|Restaurant|食堂|Restaurante|餐厅|Nhà hàng|Restaurante
보물|Treasure|宝物|Tesoro|宝物|Kho báu|Tesouro
보물 상자|Treasure chest|宝箱|Cofre del tesoro|宝箱|Rương báu|Baú do tesouro
행운의 룰렛|Lucky wheel|ラッキールーレット|Ruleta de la suerte|幸运转盘|Vòng quay may mắn|Roleta da sorte
돌리기|Spin|回す|Girar|转动|Quay|Girar
날씨|Weather|天気|Clima|天气|Thời tiết|Clima
맑음|Sunny|晴れ|Soleado|晴|Nắng|Ensolarado
비|Rain|雨|Lluvia|雨|Mưa|Chuva
낮|Day|昼|Día|白天|Ngày|Dia
밤|Night|夜|Noche|夜晚|Đêm|Noite
안녕|Hello|こんにちは|Hola|你好|Xin chào|Olá
좋아요|Great|いいね|Genial|很好|Tuyệt|Legal
발견|Found|発見|Encontrado|发现|Đã tìm thấy|Encontrado
획득|Obtained|ゲット|Obtenido|获得|Nhận được|Obtido
정답|Correct|正解|Correcto|正确|Đúng|Correto
다음 문제|Next question|次の問題|Siguiente pregunta|下一题|Câu tiếp theo|Próxima pergunta`);
  /* 게임 첫 화면 */
  window.I18N.table(`체스|Chess|チェス|Ajedrez|国际象棋|Cờ vua|Xadrez
한 판 시간|Time per game|1局の時間|Tiempo por partida|单局时间|Thời gian mỗi ván|Tempo por partida
방 코드로 들어가기|Join with room code|部屋コードで入る|Entrar con código|用房间代码加入|Vào bằng mã phòng|Entrar com código
입장|Enter|入る|Entrar|进入|Vào|Entrar
방 # / # · 창고|Room # / # · Storage|部屋 #/#・倉庫|Sala # / # · Almacén|房间 # / # · 仓库|Phòng # / # · Nhà kho|Sala # / # · Depósito
기본 조작|Basic controls|基本操作|Controles básicos|基本操作|Điều khiển cơ bản|Controles básicos
• 이동: 조이스틱 / WASD|• Move: joystick / WASD|• 移動：スティック / WASD|• Moverse: joystick / WASD|• 移动：摇杆 / WASD|• Di chuyển: cần điều khiển / WASD|• Mover: joystick / WASD
• 시점: 화면 드래그|• Look: drag the screen|• 視点：画面をドラッグ|• Cámara: arrastra la pantalla|• 视角：拖动屏幕|• Góc nhìn: kéo màn hình|• Câmera: arraste a tela
• 아래 칸: 아이템 사용|• Bottom slots: use items|• 下の枠：アイテムを使う|• Casillas de abajo: usar objetos|• 下方格子：使用道具|• Ô bên dưới: dùng vật phẩm|• Espaços abaixo: usar itens
이전|Previous|前へ|Anterior|上一页|Trước|Anterior
공방|Workshop|工房|Taller|工坊|Xưởng|Oficina
준비 완료!|Ready!|準備完了！|¡Listo!|准备好了！|Sẵn sàng!|Pronto!
관리자|Admin|管理者|Admin|管理员|Quản trị|Admin
주제 고르기|Pick a theme|テーマを選ぶ|Elige un tema|选择主题|Chọn chủ đề|Escolha um tema
패션쇼|Fashion show|ファッションショー|Desfile de moda|时装秀|Trình diễn thời trang|Desfile de moda
런웨이를 걸으면 주제 점수가 나와요.|Walk the runway to get a theme score.|ランウェイを歩くとテーマの点数が出ます。|Desfila para recibir tu puntuación.|走T台即可获得主题分数。|Bước trên sàn diễn để nhận điểm chủ đề.|Desfile para ganhar a nota do tema.
겨울 파티|Winter party|冬のパーティー|Fiesta de invierno|冬日派对|Tiệc mùa đông|Festa de inverno
눈송이처럼 반짝이게!|Sparkle like a snowflake!|雪の結晶のようにキラキラ！|¡Brilla como un copo de nieve!|像雪花一样闪亮！|Lấp lánh như bông tuyết!|Brilhe como um floco de neve!
학교 소풍|School picnic|学校の遠足|Excursión escolar|学校郊游|Dã ngoại trường|Passeio da escola
편하고 발랄하게!|Comfy and cheerful!|楽で元気に！|¡Cómodo y alegre!|舒适又活泼！|Thoải mái và vui tươi!|Confortável e alegre!
우주 여행|Space trip|宇宙旅行|Viaje espacial|太空旅行|Du hành vũ trụ|Viagem espacial
별과 로봇 느낌으로!|Stars and robots!|星とロボット風に！|¡Estrellas y robots!|星星与机器人风格！|Phong cách sao và robot!|Estilo estrelas e robôs!
봄 나들이|Spring outing|春のおでかけ|Paseo de primavera|春游|Du xuân|Passeio de primavera
꽃처럼 산뜻하게!|Fresh like a flower!|花のようにさわやかに！|¡Fresco como una flor!|像花一样清新！|Tươi tắn như hoa!|Leve como uma flor!
왕실 무도회|Royal ball|王室の舞踏会|Baile real|皇家舞会|Dạ hội hoàng gia|Baile real
화려한 황금빛으로!|Shine in gold!|豪華な金色で！|¡Deslumbra en dorado!|华丽的金色！|Vàng rực rỡ!|Brilhe em dourado!
코디 시작|Start styling|コーデ開始|Empezar a vestir|开始搭配|Bắt đầu phối đồ|Começar a vestir
기지|Base|基地|Base|基地|Căn cứ|Base
알|Egg|たまご|Huevo|蛋|Trứng|Ovo
퀘스트|Quests|クエスト|Misiones|任务|Nhiệm vụ|Missões
출석 #일째!|Check-in day #!|ログイン#日目！|¡Día # seguido!|签到第#天！|Điểm danh ngày #!|Presença: dia #!
기술|Skills|わざ|Habilidades|技能|Kỹ năng|Habilidades
운동하기|Train|トレーニング|Entrenar|锻炼|Luyện tập|Treinar
던지기|Throw|投げる|Lanzar|投掷|Ném|Arremessar
동물에게 먹이 던지기!|Throw food to animals!|動物にえさを投げよう！|¡Lanza comida a los animales!|给动物投喂食物！|Ném thức ăn cho thú!|Jogue comida para os animais!
원정|Expedition|遠征|Expedición|远征|Thám hiểm|Expedição
#분 #초|# min # s|#分#秒|# min # s|#分#秒|# phút # giây|# min # s
룰렛|Wheel|ルーレット|Ruleta|转盘|Vòng quay|Roleta
우편 #|Mail #|メール#|Correo #|邮件 #|Thư #|Correio #
대결|Battle|対戦|Duelo|对战|Đối đầu|Duelo
연구소|Lab|研究所|Laboratorio|研究所|Phòng thí nghiệm|Laboratório
모험|Adventure|ぼうけん|Aventura|冒险|Phiêu lưu|Aventura
마을|Village|村|Aldea|村庄|Làng|Vila
초보 낚시꾼|Beginner angler|かけだし釣り人|Pescador novato|新手钓手|Cần thủ mới|Pescador iniciante
첫 물고기를 낚아요|Catch your first fish|最初の魚を釣ろう|Pesca tu primer pez|钓到第一条鱼|Câu con cá đầu tiên|Pesque o primeiro peixe
버튼을 누르고 있다 떼면 던져요|Hold the button, release to cast|ボタンを押して離すと投げます|Mantén y suelta para lanzar|按住按钮后松开抛竿|Giữ nút rồi thả để quăng câu|Segure e solte para lançar
더보기 🔴#|More 🔴#|もっと 🔴#|Más 🔴#|更多 🔴#|Thêm 🔴#|Mais 🔴#
다이빙|Dive|ダイビング|Bucear|潜水|Lặn|Mergulhar
그림자 겨냥|Aim at shadow|影をねらう|Apuntar a la sombra|瞄准鱼影|Nhắm bóng cá|Mirar na sombra
낚시 (누르고 있다 떼기)|Fish (hold and release)|釣る（押して離す）|Pescar (mantén y suelta)|钓鱼（按住后松开）|Câu (giữ rồi thả)|Pescar (segure e solte)
정원 가꾸기|Gardening|ガーデニング|Jardinería|打理花园|Làm vườn|Jardinagem
밭을 탭해서 심고, 다 자라면 탭해서 수확!|Tap soil to plant, tap again to harvest!|畑をタップして植え、育ったら収穫！|¡Toca para plantar y luego cosechar!|点击土地种植，成熟后点击收获！|Chạm đất để trồng, lớn rồi chạm để thu hoạch!|Toque para plantar e depois colher!
상점|Shop|ショップ|Tienda|商店|Cửa hàng|Loja
전부 팔기|Sell all|全部売る|Vender todo|全部出售|Bán tất cả|Vender tudo
여름 · #분 · 🌞 #:#|Summer · # min · 🌞 #:#|夏・#分・🌞 #:#|Verano · # min · 🌞 #:#|夏季 · #分 · 🌞 #:#|Hè · # phút · 🌞 #:#|Verão · # min · 🌞 #:#
#초 뒤 🥵 폭염|Heat wave 🥵 in # s|#秒後に🥵猛暑|Ola de calor 🥵 en # s|#秒后 🥵 酷暑|# giây nữa 🥵 nắng nóng|Onda de calor 🥵 em # s
다음 축제 #분 뒤|Next festival in # min|次のお祭りまで#分|Próximo festival en # min|#分钟后下一场庆典|Lễ hội sau # phút|Próximo festival em # min
씨앗을 심어 보세요|Plant a seed|種を植えてみよう|Planta una semilla|种下一颗种子|Hãy gieo một hạt|Plante uma semente
라운드 #/#|Round #/#|ラウンド #/#|Ronda #/#|回合 #/#|Vòng #/#|Rodada #/#
라운드|Rounds|ラウンド|Rondas|回合|Vòng|Rodadas
라운드 시간|Round time|ラウンド時間|Tiempo por ronda|回合时间|Thời gian vòng|Tempo da rodada
#판|# rounds|#回戦|# rondas|#局|# ván|# rodadas
얼음땡|Ice tag|こおりおに|Pilla hielo|冰冻抓人|Đóng băng rượt đuổi|Pega-gelo
맵|Map|マップ|Mapa|地图|Bản đồ|Mapa
눈 마을|Snow village|雪の村|Aldea nevada|雪村|Làng tuyết|Vila da neve
얼음 숲|Ice forest|氷の森|Bosque helado|冰之森|Rừng băng|Floresta de gelo
크리스털|Crystal|クリスタル|Cristal|水晶|Pha lê|Cristal
얼음 유적|Ice ruins|氷の遺跡|Ruinas heladas|冰之遗迹|Di tích băng|Ruínas de gelo
얼음 호수|Ice lake|氷の湖|Lago helado|冰湖|Hồ băng|Lago de gelo
눈산 정상|Snow summit|雪山の頂上|Cima nevada|雪山之巅|Đỉnh núi tuyết|Pico nevado
얼음 궁전|Ice palace|氷の宮殿|Palacio de hielo|冰宫|Cung điện băng|Palácio de gelo
크리스마스 마을|Christmas town|クリスマス村|Pueblo navideño|圣诞村|Làng Giáng sinh|Vila de Natal
혼자 하기 (컴퓨터 친구 #명)|Play solo (# computer friends)|ひとりで（CPU#人）|Solo (# amigos CPU)|单人（#个电脑伙伴）|Chơi một mình (# bạn máy)|Solo (# amigos do computador)
친구와 같이 하기|Play with friends|友だちと遊ぶ|Jugar con amigos|和好友一起玩|Chơi với bạn bè|Jogar com amigos
방 만들기|Create room|部屋を作る|Crear sala|创建房间|Tạo phòng|Criar sala
숨은 범인 찾기|Find the culprit|かくれた犯人をさがせ|Encuentra al culpable|寻找隐藏的凶手|Tìm thủ phạm|Encontre o culpado
접속 #명|# online|接続#人|# en línea|在线#人|# trực tuyến|# online
새내기 주인|New owner|新米オーナー|Dueño novato|新手主人|Chủ mới|Dono iniciante
강아지 · 아기 (#/#)|Puppy · Baby (#/#)|こいぬ・赤ちゃん (#/#)|Perrito · Bebé (#/#)|小狗 · 幼年 (#/#)|Cún · Bé (#/#)|Cachorro · Bebê (#/#)
펫 타기 월드에 온 걸 환영해요!|Welcome to Pet Ride World!|ペットライドワールドへようこそ！|¡Bienvenido a Pet Ride World!|欢迎来到骑宠世界！|Chào mừng đến Thế giới cưỡi thú!|Bem-vindo ao Mundo Pet Ride!
금간 알도 하나 부화 중이에요 (#초).|A cracked egg is hatching too (# s).|ひびの入った卵もかえり中（#秒）。|Un huevo agrietado está eclosionando (# s).|一颗裂开的蛋正在孵化（#秒）。|Một quả trứng nứt cũng đang nở (# giây).|Um ovo rachado também está chocando (# s).
다 자란 같은 펫 #마리 → ✨ 네온 펫!|# grown same pets → ✨ Neon pet!|同じ大人ペット#匹→✨ネオン！|# mascotas adultas iguales → ✨ ¡Neón!|#只相同成年宠物 → ✨ 霓虹宠物！|# thú trưởng thành giống nhau → ✨ Thú neon!|# pets adultos iguais → ✨ Pet neon!
똥 장사 타이쿤|Poop Tycoon|うんち屋タイクーン|Magnate de la caca|便便大亨|Đại gia phân bón|Magnata do cocô
창고 #/#|Storage #/#|倉庫 #/#|Almacén #/#|仓库 #/#|Kho #/#|Depósito #/#
점유율 #%|Market share #%|シェア #%|Cuota #%|占有率 #%|Thị phần #%|Mercado #%
냄새 #% · 🧾 #:#|Smell #% · 🧾 #:#|におい #%・🧾 #:#|Olor #% · 🧾 #:#|臭味 #% · 🧾 #:#|Mùi #% · 🧾 #:#|Cheiro #% · 🧾 #:#
실시간 퀴즈 대결|Live quiz battle|リアルタイムクイズ対戦|Duelo de preguntas en vivo|实时问答对决|Đấu đố vui trực tiếp|Duelo de quiz ao vivo
방 만들기 (선생님)|Create room (teacher)|部屋を作る（先生）|Crear sala (profesor)|创建房间（老师）|Tạo phòng (giáo viên)|Criar sala (professor)
레이싱 카트|Racing kart|レーシングカート|Karts|赛车卡丁车|Đua xe kart|Corrida de kart
바퀴 수|Laps|周回数|Vueltas|圈数|Số vòng|Voltas
#바퀴|# laps|#周|# vueltas|#圈|# vòng|# voltas
시골 길|Country road|いなか道|Camino rural|乡间小路|Đường quê|Estrada rural
산길|Mountain road|山道|Camino de montaña|山路|Đường núi|Estrada da montanha
사막|Desert|砂漠|Desierto|沙漠|Sa mạc|Deserto
설원|Snowfield|雪原|Campo nevado|雪原|Đồng tuyết|Campo de neve
혼자 달리기 (기록 도전)|Time trial (solo)|タイムアタック|Contrarreloj|单人计时赛|Đua tính giờ|Contra o relógio
방 만들기 (최대 #명)|Create room (up to #)|部屋を作る（最大#人）|Crear sala (máx. #)|创建房间（最多#人）|Tạo phòng (tối đa #)|Criar sala (até #)
WASD / 조이스틱 이동 · 드래그로 시점 회전|Move: WASD / joystick · Drag to look|移動：WASD/スティック・ドラッグで視点|Muévete: WASD / joystick · Arrastra para mirar|WASD/摇杆移动 · 拖动转视角|Di chuyển: WASD / cần · Kéo để xoay|Mova: WASD / joystick · Arraste para olhar
스피드|Speed|スピード|Velocidad|速度|Tốc độ|Velocidade
환생|Rebirth|転生|Renacer|转生|Tái sinh|Renascer
스테이지|Stage|ステージ|Fase|关卡|Màn|Fase
속도 설정|Speed settings|速度設定|Ajustes de velocidad|速度设置|Cài đặt tốc độ|Ajuste de velocidade
코드|Code|コード|Código|兑换码|Mã|Código
왼쪽드래그: 이동|Left drag: move|左ドラッグ：移動|Arrastrar izq.: mover|左侧拖动：移动|Kéo trái: di chuyển|Arraste à esquerda: mover
규칙|Rules|ルール|Reglas|规则|Luật|Regras
전체 서버 TOP#|Server TOP #|全サーバー TOP#|TOP # global|全服前#名|TOP # máy chủ|TOP # geral
플랫폼 로그인 후 표시돼요|Shown after you log in|ログインすると表示されます|Se muestra al iniciar sesión|登录后显示|Hiện sau khi đăng nhập|Aparece após entrar
나의 보물|My treasures|わたしの宝物|Mis tesoros|我的宝物|Kho báu của tôi|Meus tesouros
루비로 시간추가 +#분 · #♦|Add # min with rubies · #♦|ルビーで+#分・#♦|+# min con rubíes · #♦|用红宝石加#分钟 · #♦|Thêm # phút bằng hồng ngọc · #♦|+# min com rubis · #♦
네온|Neon|ネオン|Neón|霓虹|Neon|Neon
무지개|Rainbow|にじ|Arcoíris|彩虹|Cầu vồng|Arco-íris
파스텔|Pastel|パステル|Pastel|粉彩|Pastel|Pastel
되돌리기|Undo|元に戻す|Deshacer|撤销|Hoàn tác|Desfazer
맵 설정|Map settings|マップ設定|Ajustes del mapa|地图设置|Cài đặt bản đồ|Configurar mapa
테스트|Test|テスト|Probar|测试|Thử|Testar
놓기|Place|置く|Colocar|放置|Đặt|Colocar
지우기|Erase|消す|Borrar|删除|Xóa|Apagar
칠하기|Paint|ぬる|Pintar|上色|Tô màu|Pintar
눈금 #|Grid #|目盛り#|Rejilla #|网格 #|Lưới #|Grade #
⬆ 시점|⬆ View|⬆ 視点|⬆ Vista|⬆ 视角|⬆ Góc nhìn|⬆ Vista
⬇ 시점|⬇ View|⬇ 視点|⬇ Vista|⬇ 视角|⬇ Góc nhìn|⬇ Vista
원기둥|Cylinder|円柱|Cilindro|圆柱|Hình trụ|Cilindro
공|Ball|球|Esfera|球|Hình cầu|Esfera
경사로|Ramp|スロープ|Rampa|斜坡|Dốc|Rampa
점프대|Jump pad|ジャンプ台|Plataforma de salto|跳台|Bệ nhảy|Trampolim
가속 발판|Speed pad|加速パネル|Plataforma rápida|加速板|Bệ tăng tốc|Piso de velocidade
움직이는 발판|Moving platform|動く床|Plataforma móvil|移动平台|Bệ di động|Plataforma móvel
사라지는 블록|Vanishing block|消えるブロック|Bloque que desaparece|消失方块|Khối biến mất|Bloco que some
순간이동|Teleport|テレポート|Teletransporte|传送|Dịch chuyển|Teleporte
열쇠|Key|カギ|Llave|钥匙|Chìa khóa|Chave
문|Door|ドア|Puerta|门|Cửa|Porta
안내판|Sign|看板|Cartel|告示牌|Bảng chỉ dẫn|Placa
주민|Villager|住人|Aldeano|居民|Cư dân|Morador
점프 코일|Jump coil|ジャンプコイル|Muelle de salto|弹跳线圈|Lò xo nhảy|Mola de pulo
속도 신발|Speed boots|スピードシューズ|Botas veloces|加速鞋|Giày tốc độ|Botas velozes
손전등|Flashlight|懐中電灯|Linterna|手电筒|Đèn pin|Lanterna
자동차|Car|車|Coche|汽车|Ô tô|Carro
비행 보드|Flying board|空飛ぶボード|Tabla voladora|飞行滑板|Ván bay|Prancha voadora
코딩 버튼|Code button|コードボタン|Botón de código|编程按钮|Nút lập trình|Botão de código
탑|Tower|タワー|Torre|塔|Tháp|Torre
광장|Plaza|広場|Plaza|广场|Quảng trường|Praça
우승 #회|# wins|優勝#回|# victorias|夺冠#次|Thắng # lần|# vitórias
최고 #/#구간|Best section #/#|最高 #/#区間|Mejor tramo #/#|最高 #/# 区段|Cao nhất đoạn #/#|Melhor trecho #/#
최고기록 -|Best time -|最高記録 -|Récord -|最佳纪录 -|Kỷ lục -|Recorde -
추락 #|Falls #|落下 #|Caídas #|坠落 #|Rơi #|Quedas #
도전! (제한시간 #:#)|Challenge! (limit #:#)|挑戦！（制限 #:#）|¡Reto! (límite #:#)|挑战！（限时 #:#）|Thử thách! (giới hạn #:#)|Desafio! (limite #:#)
연습 모드 (구간마다 저장·시간 없음)|Practice (save each section, no timer)|練習（区間ごとに保存・時間なし）|Práctica (guarda por tramo, sin tiempo)|练习模式（分段保存，无时限）|Luyện tập (lưu từng đoạn, không giờ)|Treino (salva por trecho, sem tempo)
용암 추격 최고 #구간|Lava chase best: section #|溶岩チェイス最高 #区間|Huida de lava: tramo #|熔岩追逐最高 #区段|Đuổi dung nham: đoạn #|Fuga da lava: trecho #
입문 탑 꼭대기에 처음 올라 보기|Reach the top of the starter tower|入門タワーの頂上に登ろう|Llega a la cima de la torre inicial|首次登上入门塔顶|Leo lên đỉnh tháp nhập môn|Chegue ao topo da torre inicial
튼튼한 다리 강화할 수 있어요 (🪙#)|You can upgrade Strong Legs (🪙#)|じょうぶな脚を強化できます (🪙#)|Puedes mejorar Piernas fuertes (🪙#)|可以强化强健双腿 (🪙#)|Có thể nâng cấp Chân khỏe (🪙#)|Dá para melhorar Pernas fortes (🪙#)
시작 장비 (#/#)|Starting gear (#/#)|初期装備 (#/#)|Equipo inicial (#/#)|初始装备 (#/#)|Trang bị đầu (#/#)|Equipamento inicial (#/#)
스피드 코일|Speed coil|スピードコイル|Muelle veloz|速度线圈|Lò xo tốc độ|Mola veloz
#초 동안 이동 속도 ×#|Move speed ×# for # s|#秒間 移動速度×#|Velocidad ×# durante # s|#秒内移速×#|Tốc độ ×# trong # giây|Velocidade ×# por # s
중력 코일|Gravity coil|重力コイル|Muelle de gravedad|重力线圈|Lò xo trọng lực|Mola de gravidade
#초 동안 가볍게! 점프가 높아져요|Light for # s! Jump higher|#秒間軽くなり高くジャンプ|¡Ligero # s! Saltas más|#秒内变轻！跳得更高|Nhẹ trong # giây! Nhảy cao hơn|Leve por # s! Pule mais alto
방어막|Shield|バリア|Escudo|护盾|Khiên|Escudo
#초 동안 빨간 블록이 안 아파요|Red blocks can't hurt you for # s|#秒間 赤ブロックが平気|# s sin daño de bloques rojos|#秒内不怕红色方块|# giây không sợ khối đỏ|Blocos vermelhos não machucam por # s
로켓 부스터|Rocket booster|ロケットブースター|Cohete|火箭助推器|Tên lửa đẩy|Foguete
위로 슝! 높이 올라가요|Zoom up high!|上へびゅーん！|¡Sube muy alto!|嗖地飞向高处！|Vút lên cao!|Suba bem alto!
타워 입구로 가세요 ⬆️|Go to the tower entrance ⬆️|タワーの入口へ ⬆️|Ve a la entrada de la torre ⬆️|前往塔的入口 ⬆️|Đến lối vào tháp ⬆️|Vá à entrada da torre ⬆️
일반 모드|Normal mode|ノーマルモード|Modo normal|普通模式|Chế độ thường|Modo normal
처음|Restart|最初へ|Inicio|回到起点|Về đầu|Início
관리자 패널|Admin panel|管理パネル|Panel de admin|管理面板|Bảng quản trị|Painel admin
무적|Invincible|無敵|Invencible|无敌|Bất tử|Invencível
자동 오르기|Auto climb|自動で登る|Subida automática|自动攀爬|Tự leo|Subida automática
📍 Teleport — 층으로 이동|📍 Teleport — go to floor|📍 テレポート — 階へ移動|📍 Teletransporte — ir a piso|📍 传送到楼层|📍 Dịch chuyển đến tầng|📍 Teleporte — ir ao andar
꼭대기|Top|頂上|Cima|塔顶|Đỉnh|Topo
일반 최고 층|Best floor (normal)|ノーマル最高階|Mejor piso (normal)|普通最高层|Tầng cao nhất (thường)|Melhor andar (normal)
하드 최고 층|Best floor (hard)|ハード最高階|Mejor piso (difícil)|困难最高层|Tầng cao nhất (khó)|Melhor andar (difícil)
일반 최고 기록|Best time (normal)|ノーマル最高記録|Récord (normal)|普通最佳纪录|Kỷ lục (thường)|Recorde (normal)
하드 최고 기록|Best time (hard)|ハード最高記録|Récord (difícil)|困难最佳纪录|Kỷ lục (khó)|Recorde (difícil)
일반 모드 시작|Start normal mode|ノーマル開始|Empezar normal|开始普通模式|Bắt đầu chế độ thường|Começar normal
하드 모드 시작|Start hard mode|ハード開始|Empezar difícil|开始困难模式|Bắt đầu chế độ khó|Começar difícil
보물찾기 · ⭐ #|Treasure hunt · ⭐ #|宝さがし・⭐ #|Búsqueda del tesoro · ⭐ #|寻宝 · ⭐ #|Săn kho báu · ⭐ #|Caça ao tesouro · ⭐ #
보물찾기|Treasure hunt|宝さがし|Búsqueda del tesoro|寻宝|Săn kho báu|Caça ao tesouro
혼자 연습|Solo practice|ひとり練習|Práctica en solitario|单人练习|Luyện một mình|Treino solo
최고 #웨이브|Best wave #|最高#ウェーブ|Mejor oleada #|最高第#波|Đợt cao nhất #|Melhor onda #
신병 → 🎗️ #웨이브|Recruit → 🎗️ wave #|新兵 → 🎗️ #ウェーブ|Recluta → 🎗️ oleada #|新兵 → 🎗️ 第#波|Tân binh → 🎗️ đợt #|Recruta → 🎗️ onda #
출전|Deploy|出撃|Al combate|出击|Xuất trận|Entrar em ação
더보기|More|もっと見る|Más|更多|Thêm|Mais
작전|Operations|作戦|Operaciones|行动|Chiến dịch|Operações
🎡 Lucky wheel · 오늘 무료!|🎡 Lucky wheel · Free today!|🎡 ラッキー・今日は無料！|🎡 Ruleta · ¡Gratis hoy!|🎡 幸运转盘 · 今日免费！|🎡 Vòng may mắn · Hôm nay miễn phí!|🎡 Roleta · Grátis hoje!
경기장 고르기|Choose an arena|ステージを選ぶ|Elige la arena|选择场地|Chọn đấu trường|Escolha a arena
폐허 도시|Ruined city|廃墟の街|Ciudad en ruinas|废墟城市|Thành phố đổ nát|Cidade em ruínas
최고 #웨이브 · Reward ×#|Best wave # · Reward ×#|最高#ウェーブ・報酬×#|Mejor oleada # · Premio ×#|最高第#波 · 奖励×#|Đợt cao nhất # · Thưởng ×#|Melhor onda # · Prêmio ×#
군사 기지|Military base|軍事基地|Base militar|军事基地|Căn cứ quân sự|Base militar
#웨이브를 넘으면 열려요|Clear wave # to unlock|#ウェーブ突破で解放|Supera la oleada # para abrir|通过第#波解锁|Vượt đợt # để mở|Passe a onda # para abrir
으스스 묘지|Spooky graveyard|ぶきみな墓地|Cementerio tétrico|阴森墓地|Nghĩa địa rùng rợn|Cemitério sombrio
쇼핑몰|Shopping mall|ショッピングモール|Centro comercial|购物中心|Trung tâm mua sắm|Shopping
화산 섬|Volcano island|火山島|Isla volcánica|火山岛|Đảo núi lửa|Ilha vulcânica
부서진 자동차와 건물 사이에서 싸워요|Fight among wrecked cars and buildings|壊れた車と建物の間で戦う|Lucha entre coches y edificios rotos|在废车和楼宇间战斗|Chiến đấu giữa xe và nhà đổ nát|Lute entre carros e prédios destruídos
모드|Mode|モード|Modo|模式|Chế độ|Modo
웨이브 버티기|Survive the waves|ウェーブ耐久|Resiste las oleadas|坚守波次|Trụ qua các đợt|Sobreviva às ondas
보스 러시|Boss rush|ボスラッシュ|Asalto de jefes|首领连战|Chuỗi trùm|Sequência de chefes
#웨이브 달성|Reach wave #|#ウェーブ到達|Llega a la oleada #|到达第#波|Đạt đợt #|Chegue à onda #
보석 ×#|Gems ×#|宝石×#|Gemas ×#|宝石×#|Ngọc ×#|Gemas ×#
군인|Soldier|兵士|Soldado|士兵|Lính|Soldado
돌격소총|Assault rifle|アサルトライフル|Fusil de asalto|突击步枪|Súng trường tấn công|Fuzil de assalto
권총|Pistol|ピストル|Pistola|手枪|Súng lục|Pistola
야구 방망이|Baseball bat|バット|Bate de béisbol|棒球棒|Gậy bóng chày|Taco de beisebol
이 난이도 다음 목표: #웨이브|Next goal: wave #|次の目標：#ウェーブ|Meta: oleada #|下一目标：第#波|Mục tiêu tiếp: đợt #|Próxima meta: onda #
오늘의 도전|Daily challenge|今日のチャレンジ|Reto del día|今日挑战|Thử thách hôm nay|Desafio do dia
성공하면 💎 # + ♦ #|Win 💎 # + ♦ #|成功で💎#＋♦#|Gana 💎 # + ♦ #|成功获得 💎 # + ♦ #|Thắng nhận 💎 # + ♦ #|Vença: 💎 # + ♦ #
도전하기|Take it on|挑戦する|Aceptar reto|挑战|Thử ngay|Desafiar
연습장 (무기 시험하기)|Practice range (try weapons)|練習場（武器を試す）|Campo de práctica (probar armas)|练习场（试用武器）|Bãi tập (thử vũ khí)|Campo de treino (testar armas)
오늘의 변형 규칙|Today's twist rule|今日の特別ルール|Regla especial de hoy|今日特殊规则|Luật đặc biệt hôm nay|Regra especial de hoje
나도 좀비도 #% 빨라요|You and zombies are #% faster|自分もゾンビも#%速い|Tú y los zombis #% más rápidos|你和僵尸都快#%|Bạn và zombie nhanh hơn #%|Você e os zumbis #% mais rápidos
켜면 보석 +#%|Turn on for +#% gems|オンで宝石+#%|Actívalo: +#% gemas|开启后宝石+#%|Bật để nhận +#% ngọc|Ative: +#% gemas
출석 #일째! 💎 +#|Check-in day #! 💎 +#|ログイン#日目！💎+#|¡Día #! 💎 +#|签到第#天！💎 +#|Điểm danh ngày #! 💎 +#|Dia #! 💎 +#`);
  if (window.I18N.refresh) window.I18N.refresh();
})();
