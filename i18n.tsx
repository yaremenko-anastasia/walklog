import {useState,createContext,useContext} from 'react'
import {Globe2} from 'lucide-react'
const langs=['en','uk','vi','zh-Hans','ja']
const labels=['English','Українська','Tiếng Việt','简体中文','日本語']
const table:Record<string,string[]>={
streakDays:['Day streak','Днів поспіль','Ngày liên tiếp','连续天数','連続日数'],
navHome:['Home','Головна','Trang chủ','首页','ホーム'],
navHistory:['History','Історія','Lịch sử','记录','履歴'],
navStats:['Stats','Статистика','Thống kê','统计','統計'],
navRewards:['Rewards','Нагороди','Phần thưởng','奖励','ごほうび'],
navCommands:['Commands','Команди','Lệnh','口令','合図'],
navProfile:['Profile','Профіль','Hồ sơ','个人','プロフィール'],
themeName:['Appearance','Оформлення','Giao diện','外观','外観'],
theme0:['Auto','Авто','Tự động','自动','自動'],
theme1:['Light','Світла','Sáng','浅色','ライト'],
theme2:['Dark','Темна','Tối','深色','ダーク'],
allWalks:['All walks','Усі прогулянки','Tất cả','全部散步','すべての散歩'],
moreList:['Show more','Показати ще','Xem thêm','显示更多','もっと見る'],
emptyLog:['No walks yet','Прогулянок ще немає','Chưa đi dạo','暂无散步','散歩はまだありません'],
dogPrizes:["Walk rewards", "Нагороди за прогулянки", "Phần thưởng", "散步奖励", "散歩のごほうび"],
dogLevel:["Level", "Рівень", "Cấp", "等级", "レベル"],
earnedItems:["Accessories unlocked", "Відкрито аксесуарів", "Phụ kiện đã mở", "已解锁配饰", "獲得した小物"],
xpRule:["Each completed walk earns 10 XP. Every 100 XP gains a level. Shared walks count once.", "Кожна завершена прогулянка дає 10 XP. Кожні 100 XP відкривають новий рівень. Спільна прогулянка рахується один раз.", "Mỗi lần đi dạo được 10 XP. 100 XP lên một cấp. Đi cùng nhau chỉ tính một lần.", "每次散步获得10 XP，每100 XP升一级。共同散步只计一次。", "散歩1回で10 XP。100 XPでレベルアップ。一緒の散歩は1回分です。"],
sunBow:["Star bow", "Бантик із зіркою", "Nơ ngôi sao", "星星蝴蝶结", "星のリボン"],
leafWreath:["Laurel wreath", "Лавровий вінок", "Vòng nguyệt quế", "月桂花冠", "月桂冠"],
heartBow:["Heart bow", "Бантик із серцем", "Nơ trái tim", "爱心蝴蝶结", "ハートのリボン"],
goldCrown:["Golden crown", "Золота корона", "Vương miện vàng", "金王冠", "金の王冠"],
thirtyWalks:["30 walks", "30 прогулянок", "30 lần đi dạo", "散步30次", "散歩30回"],
wear:["Wear", "Надіти", "Đeo", "佩戴", "つける"],
earned:["Unlocked", "Відкрито", "Đã mở", "已解锁", "獲得済み"],
openWardrobe:["Try on rewards", "Приміряти нагороди", "Thử phần thưởng", "试戴奖励", "試着する"],
routeMap:["Walk route", "Маршрут прогулянки", "Lộ trình", "散步路线", "散歩ルート"],
allRoutes:["My routes", "Мої маршрути", "Lộ trình của tôi", "我的路线", "マイルート"],
gpsStart:["Record GPS route", "Записати GPS-маршрут", "Ghi GPS", "记录路线", "GPS記録"],
gpsAllow:["Start GPS", "Увімкнути GPS", "Bật GPS", "开启GPS", "GPS開始"],
gpsStop:["Pause GPS", "Призупинити GPS", "Tạm dừng GPS", "暂停GPS", "GPS一時停止"],
gpsResume:["Resume GPS", "Продовжити запис", "Tiếp tục", "继续记录", "再開"],
gpsClear:["Discard route", "Відкинути маршрут", "Bỏ lộ trình", "放弃路线", "ルートを破棄"],
gpsWait:["Waiting for GPS…", "Шукаємо сигнал GPS…", "Đang tìm GPS…", "正在定位…", "GPS測位中…"],
gpsDenied:["Allow location access in Settings.", "Дозволь доступ до геолокації в налаштуваннях телефона.", "Cho phép vị trí trong cài đặt.", "请在设置中允许定位。", "設定で位置情報を許可してください。"],
gpsWeak:["Waiting for better accuracy…", "Чекаємо точнішого сигналу…", "Đợi tín hiệu tốt hơn…", "等待更精确的定位…", "精度の改善を待っています…"],
gpsOn:["Recording route", "Записуємо маршрут", "Đang ghi", "正在记录", "記録中"],
gpsScreen:["Keep WalkLog open and your screen unlocked.", "Залиш WalkLog відкритим, а екран розблокованим.", "Giữ ứng dụng mở và màn hình bật.", "请保持应用打开并解锁屏幕。", "画面をロックせず開いたままにしてください。"],
gpsGap:["Partial route. Gaps are excluded.", "Маршрут неповний. Пропущені ділянки не враховано.", "Không tính đoạn bị thiếu.", "未计入缺失路段。", "欠落区間は除外しました。"],
gpsMax:["Point limit reached. Finish to save.", "Досягнуто ліміту точок. Заверши прогулянку для збереження.", "Đã đủ điểm. Kết thúc để lưu.", "已达上限，请结束保存。", "上限です。終了して保存してください。"],
noTiles:["Map unavailable. Showing the path only.", "Карта недоступна. Видно лише лінію маршруту.", "Không có bản đồ.", "地图不可用。", "地図を読み込めません。"],
gpsShort:["Too few GPS points to save a route.", "Замало точок GPS для збереження маршруту.", "Không đủ điểm GPS.", "定位点不足。", "GPS地点が足りません。"],
noRoutes:["Start a walk, then tap Record GPS route.", "Почни прогулянку й натисни «Записати GPS-маршрут».", "Bắt đầu đi dạo rồi ghi GPS.", "开始散步后点击记录路线。", "散歩を開始してGPS記録を押してください。"],
gpsDelete:["Remove route only", "Видалити лише маршрут", "Chỉ xóa lộ trình", "仅删除路线", "ルートのみ削除"],
gpsConfirm:["Delete this route?", "Видалити цей маршрут?", "Xóa lộ trình này?", "删除路线？", "ルートを削除しますか？"],
gpsStorage:["Walk saved, but the route did not fit on this device.", "Прогулянку збережено, але для маршруту забракло пам’яті.", "Không đủ chỗ cho lộ trình.", "路线存储空间不足。", "容量不足でルートは保存できませんでした。"],
gpsInfo:["Record only while WalkLog is visible. Save on this phone only. OpenStreetMap receives map area requests when viewing.", "Запис лише у відкритому WalkLog. Маршрут зберігається тільки на цьому телефоні. Під час перегляду OpenStreetMap отримує запити на ділянки карти.", "Chỉ ghi khi mở WalkLog. Chỉ lưu trên máy này. OpenStreetMap nhận yêu cầu bản đồ.", "仅在前台记录，路线仅存本机。查看时向 OpenStreetMap 请求地图。", "表示中のみ記録し、この端末だけに保存。地図表示時はOpenStreetMapに地図をリクエストします。"],
gpsPref:["Location access", "Доступ до геолокації", "Quyền vị trí", "定位权限", "位置情報"],
gpsWhen:["While WalkLog is open", "Коли WalkLog відкритий", "Khi mở WalkLog", "使用期间", "使用中のみ"],
gpsNever:["Never", "Ніколи", "Không bao giờ", "永不", "許可しない"],
gpsWhy:["GPS starts only when you tap Record. Locking the screen pauses tracking. Background access is unavailable.", "GPS вмикається лише за твоєю командою. Якщо заблокувати екран або згорнути WalkLog, запис може перерватися. Фоновий доступ недоступний.", "Chỉ ghi khi bạn bấm. Khóa màn hình có thể tạm dừng ghi. Không hỗ trợ chạy nền.", "点击后才记录。锁屏可能暂停记录，不支持后台定位。", "操作時のみ記録。ロックで中断することがあります。バックグラウンド非対応です。"],
importGPS:["Import GPX", "Імпортувати GPX", "Nhập GPX", "导入 GPX", "GPXを読み込む"],
badGPS:["Choose a GPX track up to 6 MB.", "Вибери GPX із треком до 6 МБ.", "Chọn tệp GPX tối đa 6 MB.", "选择不超过6MB的GPX轨迹。", "6MB以下のGPXトラックを選択してください。"],
gpsLocal:["Routes are saved on this phone only. Clearing site data deletes them.", "Маршрути зберігаються лише на цьому телефоні. Очищення даних сайту видалить їх.", "Chỉ lưu trên máy này. Xóa dữ liệu sẽ mất lộ trình.", "路线仅存本机，清除数据会删除路线。", "この端末のみに保存。サイトデータを消すと削除されます。"],
parkSky:["Park weather", "Погода в парку", "Thời tiết công viên", "公园天气", "公園の天気"],
cityTip:["Choose a city on this phone. City search and weather by", "Вибери місто для цього телефона. Пошук міста й погоду надає", "Chọn thành phố trên máy này. Tìm kiếm và thời tiết từ", "在此设备选择城市。搜索与天气来自", "この端末で都市を選択。検索・天気の提供元"],
cityName:["City", "Місто", "Thành phố", "城市", "都市"],
findCity:["Find city", "Знайти місто", "Tìm thành phố", "搜索城市", "都市を検索"],
skyOff:["Turn off weather", "Вимкнути погоду", "Tắt thời tiết", "关闭天气", "天気をオフ"],
noCity:["Try another spelling", "Спробуй інше написання", "Thử tên khác", "请尝试其他拼写", "別の表記をお試しください"],
noSky:["Weather unavailable", "Погода недоступна", "Chưa có thời tiết", "天气不可用", "天気を取得できません"],
monthView:["Monthly stats & awards", "Статистика й нагороди", "Thống kê và huy hiệu", "统计和奖励", "統計とバッジ"],
prevMonth:["Previous month", "Попередній місяць", "Tháng trước", "上个月", "前月"],
nextMonth:["Next month", "Наступний місяць", "Tháng sau", "下个月", "翌月"],
averageTrip:["Average walk", "У середньому", "Trung bình", "平均时长", "平均時間"],
longestTrip:["Longest walk", "Найдовша прогулянка", "Lâu nhất", "最长散步", "最長の散歩"],
allAwards:["All-time awards", "Нагороди за весь час", "Tất cả huy hiệu", "全部奖励", "これまでのバッジ"],
dailyChain:["Current streak in days", "Зараз днів поспіль", "Số ngày liên tiếp", "连续天数", "連続日数"],
firstTrip:["First walk", "Перша прогулянка", "Lần đầu đi dạo", "首次散步", "初めての散歩"],
sevenRow:["7 days in a row", "7 днів поспіль", "7 ngày liên tiếp", "连续7天", "7日連続"],
togetherTen:["10 walks together", "10 спільних прогулянок", "10 lần đi cùng nhau", "共同散步10次", "一緒に10回"],
hundredTrip:["100 walks", "100 прогулянок", "100 lần đi dạo", "散步100次", "散歩100回"],
smartNote:["No alerts during a walk or for an hour after it ends.", "Під час прогулянки й годину після неї нагадувань не буде.", "Không nhắc khi đang đi dạo và trong một giờ sau đó.", "散步期间及结束后一小时内不提醒。", "散歩中と終了後1時間は通知しません。"],
autoPose:['Automatic pose','Автоматична поза','Tư thế tự động','自动姿势','自動ポーズ'],
poseRule:['Runs on walks, rests for an hour, stands at walk time and sits otherwise. Tap a pose to fix it.','На прогулянці біжить, потім годину відпочиває. За розкладом встає, решту часу сидить. Торкнися пози, щоб її зафіксувати.','Chạy khi đi dạo, nghỉ một giờ, đứng khi đến lịch và ngồi lúc khác. Chạm để cố định.','散步时跑，之后休息一小时，到点站起，平时坐着。轻点可固定姿势。','散歩中は走り、散歩後は1時間休み、予定時刻に立ち、普段は座ります。タップで固定。'],
fixedPose:['This pose stays until you change it.','Обрана поза залишатиметься постійною.','Giữ tư thế đã chọn.','保持所选姿势。','選んだポーズで固定します。'],
poseTab:['Pose','Поза','Dáng','姿势','ポーズ'],
poseSit:['Sitting','Сидить','Ngồi','坐着','おすわり'],
poseStand:['Standing','Стоїть','Đứng','站立','立つ'],
poseDown:['Lying down','Лежить','Nằm','趴着','ふせ'],
poseRun:['Running','Біжить','Chạy','奔跑','走る'],
studio:["Edit avatar", "Редагувати аватар", "Sửa ảnh đại diện", "编辑形象", "アバター編集"],
makeAvatar:["Create avatar", "Створити аватар", "Tạo ảnh đại diện", "创建形象", "アバター作成"],
goBack:["Back", "Назад", "Trở lại", "返回", "戻る"],
dogType:["Breed", "Порода", "Giống", "犬种", "犬種"],
faceTab:["Face", "Мордочка", "Mặt", "脸型", "顔"],
outfit:["Clothes", "Одяг", "Áo", "衣服", "服"],
extrasTab:["Extras", "Аксесуари", "Phụ kiện", "配饰", "小物"],
eyes:["Eyes", "Очі", "Mắt", "眼睛", "目"],
brownEye:["Brown", "Карі", "Nâu", "棕色", "茶色"],
blueEye:["Blue", "Блакитні", "Xanh", "蓝色", "青"],
bigEye:["Big", "Великі", "To", "大眼", "大きめ"],
happyEye:["Happy", "Усміхнені", "Cười", "笑眼", "にっこり"],
muzzle:["Muzzle", "Форма мордочки", "Mõm", "口鼻", "マズル"],
autoBreed:["By breed", "За породою", "Theo giống", "按犬种", "犬種に合わせる"],
regular:["Round", "Кругла", "Tròn", "圆形", "丸い"],
shortFace:["Short", "Коротка", "Ngắn", "短形", "短い"],
longFace:["Long", "Витягнута", "Dài", "长形", "長い"],
noItem:["None", "Без", "Không", "无", "なし"],
bandana:["Bandana", "Бандана", "Khăn", "方巾", "バンダナ"],
jumper:["Sweater", "Светр", "Áo len", "毛衣", "セーター"],
bowTie:["Bow tie", "Метелик", "Nơ", "领结", "蝶ネクタイ"],
glasses:["Glasses", "Окуляри", "Kính", "眼镜", "メガネ"],
roundLens:["Round", "Круглі", "Tròn", "圆框", "丸メガネ"],
sunLens:["Sunglasses", "Сонцезахисні", "Kính râm", "墨镜", "サングラス"],
hat:["Headwear", "На голову", "Mũ", "头饰", "帽子"],
capDog:["Cap", "Кепка", "Mũ lưỡi trai", "鸭舌帽", "キャップ"],
beanie:["Beanie", "Шапочка", "Mũ len", "毛线帽", "ニット帽"],
flowerDog:["Daisy", "Ромашка", "Hoa cúc", "雏菊", "デイジー"],
accentColor:["Outfit color", "Колір одягу й аксесуарів", "Màu trang phục", "服饰颜色", "服と小物の色"],
breedGuess:['Possible breed','Ймовірна порода','Giống dự đoán','可能的犬种','推定犬種'],
mixedDog:['Mixed or unknown','Метис або невідомо','Chó lai hoặc chưa rõ','混种或未知','ミックス・不明'],
detectDog:['Estimate breed again','Визначити породу з фото','Nhận diện giống','识别犬种','犬種を推定'],
coat:['Coat','Шерсть','Lông','毛色','毛色'],
ears:['Ears','Вушка','Tai','耳朵','耳'],
bib:['Chest','Грудка','Ngực','胸口','胸'],
fluffy:['Fluffy','Пухнаста шерсть','Lông xù','蓬松','ふわふわ'],
drop:['Floppy ears','Висячі вушка','Tai cụp','垂耳','垂れ耳'],
blaze:['Face stripe','Смужка на мордочці','Sọc trên mặt','脸部条纹','顔の模様'],
drawDog:['Illustrate','Намалювати песика','Vẽ chó','绘制狗狗','イラストにする'],
saveArt:['Save illustration','Зберегти малюнок','Lưu hình vẽ','保存插画','イラストを保存'],
showOriginal:['Show photo','Показати фото','Xem ảnh','查看照片','写真を表示'],
spitz:['Draw Daisy','Намалювати Дейзі','Vẽ Daisy','绘制黛西','デイジーを描く'],
portrait:["Portrait", "Портрет", "Chân dung", "肖像", "ポートレート"],
inPark:["In the park", "У парку", "Trong công viên", "公园里", "公園で"],
tapDog:["Tap your dog to remove the background on this device. A full-body photo works best.", "Торкнися песика, щоб прибрати фон на цьому пристрої. Найкраще підійде фото на повний зріст.", "Chạm vào chó để xóa nền trên thiết bị. Nên dùng ảnh toàn thân.", "轻点狗狗，在本机移除背景。建议使用全身照。", "犬をタップすると端末上で背景を削除します。全身写真がおすすめです。"],
processing:["Cutting out your dog… The first download may take a moment.", "Виділяємо песика… Перше завантаження може зайняти трохи часу.", "Đang tách ảnh… Lần đầu có thể mất một lúc.", "正在抠图，首次加载可能需要一点时间。", "切り抜き中です。初回は少し時間がかかります。"],
maskError:["Could not isolate your dog. Check your connection or try another photo.", "Не вдалося виділити песика. Перевір інтернет або спробуй інше фото.", "Không thể tách ảnh. Kiểm tra mạng hoặc thử ảnh khác.", "无法抠图，请检查网络或换张照片。", "切り抜けませんでした。通信を確認するか別の写真をお試しください。"],
again:["Select again", "Виділити ще раз", "Chọn lại", "重新选择", "選び直す"],
reminders:["Walk reminders", "Нагадування про прогулянки", "Nhắc đi dạo", "散步提醒", "散歩の通知"],
howMany:["How many walks a day?", "Скільки разів на день ви гуляєте?", "Mỗi ngày đi dạo mấy lần?", "每天散步几次？", "一日に何回散歩しますか？"],
walkWhen:["Usual walk times", "Коли ви зазвичай гуляєте?", "Giờ đi dạo thường ngày", "通常散步时间", "いつもの散歩時間"],
notify:["Remind me at these times every day", "Нагадувати мені щодня в цей час", "Nhắc tôi mỗi ngày vào các giờ này", "每天在这些时间提醒我", "毎日この時間に通知する"],
personalSchedule:["Only your schedule changes. Notifications go to the last device you enable.", "Зміниться лише твій розклад. Нагадування надходитимуть на останній пристрій, де ти їх увімкнеш.", "Chỉ thay đổi lịch của bạn. Thông báo gửi tới thiết bị được bật gần nhất.", "只更改你的安排。提醒将发送到最后启用的设备。", "自分の予定だけが変わります。最後に有効にした端末に通知します。"],
enablePlan:["Save and enable reminders", "Зберегти й увімкнути нагадування", "Lưu và bật nhắc nhở", "保存并开启提醒", "保存して通知を有効にする"],
savePlan:["Save without reminders", "Зберегти без нагадувань", "Lưu không nhắc", "保存并关闭提醒", "通知なしで保存"],
planError:["Could not sync. Reopen and try again.", "Не вдалося синхронізувати. Відкрий ще раз і повтори.", "Không thể đồng bộ. Mở lại và thử lại.", "同步失败，请重新打开再试。", "同期できません。開き直してください。"],
deviceHelp:["Open WalkLog from your Home Screen and allow notifications in Settings (iOS 16.4+).", "Відкрий WalkLog з початкового екрана й дозволь сповіщення в Параметрах (iOS 16.4+).", "Mở WalkLog từ màn hình chính và cho phép thông báo (iOS 16.4+).", "请从主屏幕打开并在设置中允许通知（iOS 16.4+）。", "ホーム画面から開き、設定で通知を許可してください（iOS 16.4以降）。"],
differentTimes:["Choose a different time for each walk.", "Вкажи різний час для кожної прогулянки.", "Chọn giờ khác nhau cho mỗi lần.", "每次散步请选择不同时间。", "それぞれ異なる時間を選んでください。"],
later:["Later", "Пізніше", "Để sau", "稍后", "あとで"],
planOn:["Reminders on", "Нагадування увімкнено", "Đã bật nhắc nhở", "提醒已开启", "通知オン"],
planOff:["Reminders off", "Нагадування вимкнено", "Đã tắt nhắc nhở", "提醒已关闭", "通知オフ"],

 "photo": [
  "Dog photo",
  "Фото песика",
  "Ảnh của cún",
  "狗狗照片",
  "愛犬の写真"
 ],
 "addPhoto": [
  "Add photo",
  "Додати фото",
  "Thêm ảnh",
  "添加照片",
  "写真を追加"
 ],
 "editPhoto": [
  "Edit photo",
  "Змінити фото",
  "Đổi ảnh",
  "更换照片",
  "写真を変更"
 ],
 "photoShared": [
  "Both walkers can see and change this photo. Only the cropped copy is saved.",
  "Обидва учасники можуть бачити й змінювати фото. Зберігається лише обрізана копія.",
  "Cả hai có thể xem và đổi ảnh. Chỉ bản đã cắt được lưu.",
  "两位成员均可查看和更改照片。仅保存裁剪后的副本。",
  "2人とも写真の閲覧と変更ができます。切り抜いた画像のみ保存されます。"
 ],
 "photoLocal": [
  "This photo stays in this browser.",
  "Це фото залишиться лише в цьому браузері.",
  "Ảnh chỉ lưu trong trình duyệt này.",
  "照片仅保存在此浏览器中。",
  "写真はこのブラウザにのみ保存されます。"
 ],
 "pickPhoto": [
  "Choose photo",
  "Вибрати фото",
  "Chọn ảnh",
  "选择照片",
  "写真を選ぶ"
 ],
 "loadingPhoto": [
  "Loading…",
  "Завантаження…",
  "Đang tải…",
  "加载中…",
  "読み込み中…"
 ],
 "replacePhoto": [
  "Choose another photo",
  "Вибрати інше фото",
  "Chọn ảnh khác",
  "选择其他照片",
  "別の写真を選ぶ"
 ],
 "savePhoto": [
  "Save photo",
  "Зберегти фото",
  "Lưu ảnh",
  "保存照片",
  "写真を保存"
 ],
 "removePhoto": [
  "Remove photo",
  "Прибрати фото",
  "Gỡ ảnh",
  "移除照片",
  "写真を削除"
 ],
 "removePrompt": [
  "Remove the photo from this log and bring back the illustration?",
  "Прибрати фото з цього журналу й повернути ілюстрацію?",
  "Gỡ ảnh khỏi nhật ký và khôi phục hình minh họa?",
  "移除照片并恢复插图吗？",
  "写真を削除してイラストに戻しますか？"
 ],
 "zoom": [
  "Zoom",
  "Масштаб",
  "Thu phóng",
  "缩放",
  "ズーム"
 ],
 "horizontal": [
  "Horizontal",
  "По горизонталі",
  "Chiều ngang",
  "水平位置",
  "横位置"
 ],
 "vertical": [
  "Vertical",
  "По вертикалі",
  "Chiều dọc",
  "垂直位置",
  "縦位置"
 ],
 "format": [
  "Try a JPEG, PNG or WebP photo up to 20 MB.",
  "Вибери фото JPEG, PNG або WebP до 20 МБ.",
  "Chọn ảnh JPEG, PNG hoặc WebP tối đa 20 MB.",
  "请选择不超过 20 MB 的 JPEG、PNG 或 WebP 照片。",
  "20 MB 以下の JPEG、PNG、WebP 画像を選んでください。"
 ],
 "photoFull": [
  "This log has too little space for a new photo.",
  "У журналі замало місця для нового фото.",
  "Nhật ký không đủ chỗ cho ảnh mới.",
  "日志空间不足。",
  "新しい写真を保存する容量が足りません。"
 ]
,
 "Today": [
  "Today",
  "Сьогодні",
  "Hôm nay",
  "今天",
  "今日"
 ],
 "Yesterday": [
  "Yesterday",
  "Учора",
  "Hôm qua",
  "昨天",
  "昨日"
 ],
 "min": [
  "min",
  "хв",
  "phút",
  "分钟",
  "分"
 ],
 "h": [
  "h",
  "год",
  "giờ",
  "小时",
  "時間"
 ],
 "Your household": [
  "Your household",
  "Наша родина",
  "Gia đình",
  "家庭设置",
  "家族の設定"
 ],
 "Who’s walking?": [
  "Who’s walking?",
  "Хто гуляє?",
  "Ai đi dạo?",
  "谁去遛狗？",
  "誰が散歩しますか？"
 ],
 "How was the walk?": [
  "How was the walk?",
  "Як пройшла прогулянка?",
  "Buổi đi dạo thế nào?",
  "遛狗感觉怎么样？",
  "散歩はどうでしたか？"
 ],
 "Edit walk": [
  "Edit walk",
  "Редагувати прогулянку",
  "Sửa buổi đi dạo",
  "编辑遛狗记录",
  "散歩の記録を編集"
 ],
 "Log a past walk": [
  "Log a past walk",
  "Додати минулу прогулянку",
  "Ghi lại lần đi dạo trước",
  "补记遛狗记录",
  "過去の散歩を記録"
 ],
 "Cancel this walk?": [
  "Cancel this walk?",
  "Скасувати прогулянку?",
  "Hủy lần đi dạo này?",
  "取消本次遛狗？",
  "散歩をキャンセルしますか？"
 ],
 "Delete this walk?": [
  "Delete this walk?",
  "Видалити прогулянку?",
  "Xóa lần đi dạo này?",
  "删除这条记录？",
  "この記録を削除しますか？"
 ],
 "Household settings": [
  "Household settings",
  "Налаштування родини",
  "Cài đặt gia đình",
  "家庭设置",
  "家族の設定"
 ],
 "Shared · Updates every 5 seconds": [
  "Shared · Updates every 5 seconds",
  "Спільний журнал · Оновлення кожні 5 с",
  "Nhật ký chung · Cập nhật mỗi 5 giây",
  "共享日志 · 每 5 秒更新",
  "共有記録 · 5秒ごとに更新"
 ],
 "Demo · Sample walks": [
  "Demo · Sample walks",
  "Демо · Приклади",
  "Bản mẫu",
  "示例记录",
  "デモ記録"
 ],
 "My walks": [
  "My walks",
  "Мої прогулянки",
  "Nhật ký riêng",
  "我的记录",
  "自分の散歩"
 ],
 "This browser only": [
  "This browser only",
  "Лише в цьому браузері",
  "Chỉ trên trình duyệt này",
  "仅限此浏览器",
  "このブラウザのみ"
 ],
 "Use my own log": [
  "Use my own log",
  "Мій журнал",
  "Nhật ký của tôi",
  "我的日志",
  "自分の記録"
 ],
 "View demo": [
  "View demo",
  "Демо",
  "Xem bản mẫu",
  "查看示例",
  "デモを見る"
 ],
 "Open shared log": [
  "Open shared log",
  "Відкрити спільний журнал",
  "Mở nhật ký chung",
  "打开共享日志",
  "共有記録を開く"
 ],
 "Out for a walk": [
  "Out for a walk",
  "На прогулянці",
  "Đang đi dạo",
  "外出散步中",
  "散歩中"
 ],
 "At home": [
  "At home",
  "Удома",
  "Ở nhà",
  "在家",
  "おうち"
 ],
 "#’s walks": [
  "#’s walks",
  "Прогулянки #",
  "Đi dạo cùng #",
  "#的散步日记",
  "#の散歩記録"
 ],
 "# is out": [
  "# is out",
  "# гуляє",
  "# đang đi dạo",
  "#在散步",
  "#は散歩中"
 ],
 "Last walk": [
  "Last walk",
  "Остання прогулянка",
  "Lần đi dạo gần nhất",
  "上次散步",
  "前回の散歩"
 ],
 "No walks yet. Ready to go?": [
  "No walks yet. Ready to go?",
  "Ще не гуляли. Вирушаємо?",
  "Chưa có lần đi dạo nào. Đi nhé?",
  "还没有记录。出发吗？",
  "まだ記録がありません。出かけますか？"
 ],
 "Finish walk": [
  "Finish walk",
  "Завершити",
  "Kết thúc",
  "结束散步",
  "散歩を終了"
 ],
 "Cancel": [
  "Cancel",
  "Скасувати",
  "Hủy",
  "取消",
  "キャンセル"
 ],
 "Start walk": [
  "Start walk",
  "Почати прогулянку",
  "Bắt đầu đi dạo",
  "开始散步",
  "散歩を開始"
 ],
 "Recent walks": [
  "Recent walks",
  "Останні прогулянки",
  "Gần đây",
  "最近的散步",
  "最近の散歩"
 ],
 "Log walk": [
  "Log walk",
  "Додати",
  "Thêm",
  "添加",
  "追加"
 ],
 "Show all seven days": [
  "Show all seven days",
  "Показати всі сім днів",
  "Xem cả 7 ngày",
  "显示全部七天",
  "7日間を表示"
 ],
 "No walks this week": [
  "No walks this week",
  "За останні сім днів записів немає",
  "Chưa có lượt đi dạo trong 7 ngày qua",
  "近七天没有记录",
  "過去7日間の記録はありません"
 ],
 "No walks this day": [
  "No walks this day",
  "Цього дня записів немає",
  "Không có lượt đi dạo ngày này",
  "当天没有记录",
  "この日の記録はありません"
 ],
 "Last 7 days": [
  "Last 7 days",
  "Останні 7 днів",
  "7 ngày qua",
  "最近七天",
  "過去7日間"
 ],
 "Walks": [
  "Walks",
  "Прогулянок",
  "Lượt đi dạo",
  "散步次数",
  "散歩回数"
 ],
 "Time outside": [
  "Time outside",
  "Час надворі",
  "Thời gian ngoài trời",
  "户外时间",
  "外出時間"
 ],
 "Minutes per day · Tap a day to filter": [
  "Minutes per day · Tap a day to filter",
  "Хвилин за день · Вибери день для перегляду",
  "Số phút mỗi ngày · Chạm để lọc",
  "每天的分钟数 · 点按日期筛选",
  "1日あたりの分数 · 日付をタップして絞り込み"
 ],
 "Close": [
  "Close",
  "Закрити",
  "Đóng",
  "关闭",
  "閉じる"
 ],
 "Walk together · Counts as one walk": [
  "Walk together · Counts as one walk",
  "Разом · Рахується як одна прогулянка",
  "Đi cùng nhau · Tính là một lượt",
  "一起散步 · 只计一次",
  "一緒に散歩 · 1回として記録"
 ],
 "The current timer will stop without saving.": [
  "The current timer will stop without saving.",
  "Таймер зупиниться без збереження запису.",
  "Bộ đếm sẽ dừng mà không lưu.",
  "计时将停止且不会保存。",
  "記録を保存せずにタイマーを停止します。"
 ],
 "This entry will be removed from the log.": [
  "This entry will be removed from the log.",
  "Запис буде видалено з журналу.",
  "Mục này sẽ bị xóa khỏi nhật ký.",
  "此记录将被删除。",
  "この記録は削除されます。"
 ],
 "Discard walk": [
  "Discard walk",
  "Не зберігати",
  "Bỏ qua",
  "放弃记录",
  "保存せず終了"
 ],
 "Delete permanently": [
  "Delete permanently",
  "Видалити назавжди",
  "Xóa vĩnh viễn",
  "永久删除",
  "完全に削除"
 ],
 "Names apply to all walks in this log. Both profiles share this browser.": [
  "Names apply to all walks in this log. Both profiles share this browser.",
  "Імена діють для всього журналу. Нові імена відображатимуться однаково всіма мовами.",
  "Tên áp dụng cho mọi lượt đi dạo. Tên mới sẽ giống nhau ở mọi ngôn ngữ.",
  "姓名适用于全部记录。新名字在所有语言中保持一致。",
  "名前は全記録に反映されます。新しい名前は全言語で共通です。"
 ],
 "Dog’s name": [
  "Dog’s name",
  "Кличка собаки",
  "Tên chó",
  "狗狗的名字",
  "犬の名前"
 ],
 "First walker": [
  "First walker",
  "Перший учасник",
  "Người thứ nhất",
  "第一位成员",
  "メンバー1"
 ],
 "Second walker": [
  "Second walker",
  "Другий учасник",
  "Người thứ hai",
  "第二位成员",
  "メンバー2"
 ],
 "Started": [
  "Started",
  "Початок",
  "Bắt đầu",
  "开始时间",
  "開始"
 ],
 "Ended": [
  "Ended",
  "Завершення",
  "Kết thúc",
  "结束时间",
  "終了"
 ],
 "Note (optional)": [
  "Note (optional)",
  "Нотатка (необов’язково)",
  "Ghi chú (không bắt buộc)",
  "备注（可选）",
  "メモ（任意）"
 ],
 "Anything to remember?": [
  "Anything to remember?",
  "Що варто запам’ятати?",
  "Có gì cần nhớ không?",
  "有什么要记住的吗？",
  "気づいたことはありますか？"
 ],
 "Save names": [
  "Save names",
  "Зберегти імена",
  "Lưu tên",
  "保存名字",
  "名前を保存"
 ],
 "Save walk": [
  "Save walk",
  "Зберегти прогулянку",
  "Lưu buổi đi dạo",
  "保存记录",
  "散歩を保存"
 ],
 "Delete walk": [
  "Delete walk",
  "Видалити прогулянку",
  "Xóa buổi đi dạo",
  "删除记录",
  "散歩を削除"
 ],
 "Met a new friend at the park.": [
  "Met a new friend at the park.",
  "У парку зустріли нового друга.",
  "Gặp bạn mới ở công viên.",
  "在公园认识了新朋友。",
  "公園で新しい友達に会った。"
 ],
 "Took the quiet route by the river.": [
  "Took the quiet route by the river.",
  "Гуляли тихою стежкою біля річки.",
  "Đi theo lối yên tĩnh ven sông.",
  "沿着安静的河边小路散步。",
  "川沿いの静かな道を歩いた。"
 ],
 "Shared log": [
  "Shared log",
  "Спільний журнал",
  "Nhật ký chung",
  "共享日志",
  "共有記録"
 ],
 "Back to local log": [
  "Back to local log",
  "До локального журналу",
  "Về nhật ký trên máy",
  "返回本地日志",
  "端末の記録に戻る"
 ],
 "Sign out": [
  "Sign out",
  "Вийти",
  "Đăng xuất",
  "退出登录",
  "ログアウト"
 ],
 "Refresh": [
  "Refresh",
  "Оновити",
  "Tải lại",
  "刷新",
  "再読み込み"
 ],
 "Use your own Google account on each phone. Your local walks stay separate.": [
  "Use your own Google account on each phone. Your local walks stay separate.",
  "На кожному телефоні увійдіть у свій акаунт Google. Локальні записи залишаться окремо.",
  "Mỗi người dùng tài khoản Google riêng. Nhật ký trên máy vẫn được lưu riêng.",
  "请在每部手机上使用各自的 Google 账号。本地记录会单独保留。",
  "各端末で自分の Google アカウントを使ってください。端末の記録は別に保存されます。"
 ],
 "Continue with Google": [
  "Continue with Google",
  "Продовжити з Google",
  "Tiếp tục với Google",
  "使用 Google 继续",
  "Google で続行"
 ],
 "Sign in with email": [
  "Sign in with email",
  "Увійти через пошту",
  "Đăng nhập bằng email",
  "使用邮箱登录",
  "メールでログイン"
 ],
 "Email": [
  "Email",
  "Електронна пошта",
  "Email",
  "邮箱",
  "メールアドレス"
 ],
 "Password": [
  "Password",
  "Пароль",
  "Mật khẩu",
  "密码",
  "パスワード"
 ],
 "Sign in": [
  "Sign in",
  "Увійти",
  "Đăng nhập",
  "登录",
  "ログイン"
 ],
 "Create account": [
  "Create account",
  "Створити акаунт",
  "Tạo tài khoản",
  "注册",
  "アカウントを作成"
 ],
 "Connecting…": [
  "Connecting…",
  "Підключення…",
  "Đang kết nối…",
  "正在连接…",
  "接続中…"
 ],
 "Start an empty shared log or use the other walker’s one-time code.": [
  "Start an empty shared log or use the other walker’s one-time code.",
  "Створи новий журнал або введи одноразовий код іншого учасника.",
  "Tạo nhật ký mới hoặc dùng mã một lần từ người kia.",
  "新建共享日志或输入另一位成员的一次性邀请码。",
  "新しい共有記録を作るか、相手の招待コードを入力してください。"
 ],
 "Create shared log": [
  "Create shared log",
  "Створити спільний журнал",
  "Tạo nhật ký chung",
  "创建共享日志",
  "共有記録を作成"
 ],
 "Invitation code": [
  "Invitation code",
  "Код запрошення",
  "Mã mời",
  "邀请码",
  "招待コード"
 ],
 "Join shared log": [
  "Join shared log",
  "Приєднатися до журналу",
  "Tham gia nhật ký",
  "加入共享日志",
  "共有記録に参加"
 ],
 "Sync paused": [
  "Sync paused",
  "Синхронізацію призупинено",
  "Tạm dừng đồng bộ",
  "同步暂停",
  "同期停止中"
 ],
 "Saving…": [
  "Saving…",
  "Збереження…",
  "Đang lưu…",
  "正在保存…",
  "保存中…"
 ],
 "Shared log · 2 walkers": [
  "Shared log · 2 walkers",
  "Спільний журнал · 2 учасники",
  "Nhật ký chung · 2 người",
  "共享日志 · 2 人",
  "共有記録 · 2人"
 ],
 "Invite second walker": [
  "Invite second walker",
  "Запросити учасника",
  "Mời người thứ hai",
  "邀请另一位成员",
  "メンバーを招待"
 ],
 "Share this code privately. It works once, for 15 minutes. Both walkers can view and edit all shared walks.": [
  "Share this code privately. It works once, for 15 minutes. Both walkers can view and edit all shared walks.",
  "Передай код приватно. Він діє один раз протягом 15 хвилин. Обидва учасники можуть переглядати й редагувати всі записи.",
  "Gửi riêng mã này. Mã dùng một lần trong 15 phút. Cả hai có thể xem và sửa mọi bản ghi.",
  "请私下分享此码，15分钟内有效，仅可用一次。双方均可查看和编辑所有记录。",
  "コードは個別に共有してください。15分以内に1回だけ使えます。両者が全記録を閲覧・編集できます。"
 ],
 "Replace code": [
  "Replace code",
  "Замінити код",
  "Đổi mã",
  "更换邀请码",
  "コードを再発行"
 ],
 "Generate code": [
  "Generate code",
  "Створити код",
  "Tạo mã",
  "生成邀请码",
  "コードを発行"
 ],
 "Copy code": [
  "Copy code",
  "Копіювати код",
  "Sao chép mã",
  "复制邀请码",
  "コードをコピー"
 ],
 "Revoke access": [
  "Revoke access",
  "Відкликати доступ",
  "Thu hồi quyền",
  "撤销权限",
  "アクセスを取り消す"
 ],
 "Remove the other walker and cancel all invitations?": [
  "Remove the other walker and cancel all invitations?",
  "Вилучити учасника й скасувати всі запрошення?",
  "Xóa người kia và hủy mọi lời mời?",
  "移除另一位成员并取消所有邀请？",
  "相手を削除し、すべての招待を取り消しますか？"
 ],
 "Enter a dog name and two distinct walker names.": [
  "Enter a dog name and two distinct walker names.",
  "Вкажи кличку собаки та два різні імена.",
  "Nhập tên chó và hai tên khác nhau.",
  "请输入狗狗的名字和两个不同的姓名。",
  "犬の名前と異なる2人の名前を入力してください。"
 ],
 "Choose a start before the end and no future times.": [
  "Choose a start before the end and no future times.",
  "Початок має бути раніше за завершення. Не вказуй майбутній час.",
  "Giờ bắt đầu phải trước giờ kết thúc và không được ở tương lai.",
  "开始时间须早于结束时间，不能选择未来时间。",
  "開始は終了より前にし、未来の時刻は選ばないでください。"
 ],
 "These times overlap another walk.": [
  "These times overlap another walk.",
  "У цей час уже є інша прогулянка.",
  "Thời gian trùng với lần đi dạo khác.",
  "与其他散步时间重叠。",
  "別の散歩と時間が重なっています。"
 ],
 "Shared log updated on the other device.": [
  "Shared log updated on the other device.",
  "Журнал оновлено на іншому пристрої.",
  "Nhật ký đã được cập nhật trên thiết bị khác.",
  "其他设备已更新日志。",
  "別の端末で記録が更新されました。"
 ],
 "This log was updated in another tab.": [
  "This log was updated in another tab.",
  "Журнал оновлено в іншій вкладці.",
  "Nhật ký đã thay đổi ở thẻ khác.",
  "其他标签页已更新日志。",
  "別のタブで更新されました。"
 ],
 "Wait for sync and try again.": [
  "Wait for sync and try again.",
  "Дочекайся синхронізації та спробуй ще раз.",
  "Đợi đồng bộ rồi thử lại.",
  "请等待同步后重试。",
  "同期後に再試行してください。"
 ],
 "Save not confirmed. Close this window and check the shared log.": [
  "Save not confirmed. Close this window and check the shared log.",
  "Збереження не підтверджено. Закрий вікно й перевір журнал.",
  "Chưa xác nhận lưu. Đóng cửa sổ và kiểm tra nhật ký.",
  "尚未确认保存。请关闭窗口并检查日志。",
  "保存を確認できません。画面を閉じて共有記録をご確認ください。"
 ],
 "The log changed. Please try again.": [
  "The log changed. Please try again.",
  "Журнал змінився. Спробуй ще раз.",
  "Nhật ký đã thay đổi. Hãy thử lại.",
  "日志已更改，请重试。",
  "記録が変更されました。再試行してください。"
 ],
 "Could not save. Please check browser storage.": [
  "Could not save. Please check browser storage.",
  "Не вдалося зберегти. Перевір сховище браузера.",
  "Không lưu được. Kiểm tra bộ nhớ trình duyệt.",
  "保存失败，请检查浏览器存储。",
  "保存できません。ブラウザのストレージを確認してください。"
 ],
 "Browser storage unavailable.": [
  "Browser storage unavailable.",
  "Сховище браузера недоступне.",
  "Bộ nhớ trình duyệt không khả dụng.",
  "浏览器存储不可用。",
  "ブラウザのストレージを利用できません。"
 ],
 "Sync in progress. Please try again.": [
  "Sync in progress. Please try again.",
  "Триває синхронізація. Спробуй ще раз.",
  "Đang đồng bộ. Hãy thử lại.",
  "同步中，请重试。",
  "同期中です。再試行してください。"
 ],
 "Another walker updated this log. Your change was not saved. Refresh and try again.": [
  "Another walker updated this log. Your change was not saved. Refresh and try again.",
  "Інший учасник оновив журнал. Зміни не збережено. Онови сторінку й спробуй ще раз.",
  "Người kia đã cập nhật nhật ký. Chưa lưu thay đổi. Tải lại và thử lại.",
  "另一位成员已更新日志。更改未保存，请刷新重试。",
  "相手が更新したため保存できませんでした。再読み込みして再試行してください。"
 ],
 "Sync interrupted. Check the log before trying again.": [
  "Sync interrupted. Check the log before trying again.",
  "Зв’язок перервано. Перевір журнал перед повторною спробою.",
  "Đồng bộ bị gián đoạn. Kiểm tra nhật ký trước khi thử lại.",
  "同步中断，请检查日志后重试。",
  "同期が中断されました。記録を確認してください。"
 ],
 "Could not join. Check your connection or ask for a fresh code.": [
  "Could not join. Check your connection or ask for a fresh code.",
  "Не вдалося приєднатися. Перевір інтернет або попроси новий код.",
  "Không thể tham gia. Kiểm tra mạng hoặc xin mã mới.",
  "无法加入，请检查网络或索要新邀请码。",
  "参加できません。接続を確認するか新しいコードを依頼してください。"
 ],
 "Could not update the household. Please retry.": [
  "Could not update the household. Please retry.",
  "Не вдалося оновити журнал. Спробуй ще раз.",
  "Không thể cập nhật. Hãy thử lại.",
  "更新失败，请重试。",
  "更新できません。再試行してください。"
 ],
 "Could not start Google sign-in. Please try again.": [
  "Could not start Google sign-in. Please try again.",
  "Не вдалося увійти через Google. Спробуй ще раз.",
  "Không đăng nhập được bằng Google. Thử lại.",
  "无法使用 Google 登录，请重试。",
  "Google にログインできません。再試行してください。"
 ],
 "Check your email to confirm, then sign in on this phone.": [
  "Check your email to confirm, then sign in on this phone.",
  "Підтвердь пошту й увійди на цьому телефоні.",
  "Xác nhận email rồi đăng nhập trên điện thoại này.",
  "确认邮箱后在此手机上登录。",
  "メールを確認してこの端末でログインしてください。"
 ],
 "Connection unavailable. Try again.": [
  "Connection unavailable. Try again.",
  "Немає зв’язку. Спробуй ще раз.",
  "Mất kết nối. Thử lại.",
  "无法连接，请重试。",
  "接続できません。再試行してください。"
 ],
 "Code copied.": [
  "Code copied.",
  "Код скопійовано.",
  "Đã sao chép mã.",
  "已复制邀请码。",
  "コピーしました。"
 ],
 "Select the code to copy it.": [
  "Select the code to copy it.",
  "Виділи код, щоб скопіювати.",
  "Chọn mã để sao chép.",
  "选中邀请码以复制。",
  "コードを選択してコピーしてください。"
 ],
 "Check your email and password or try Google.": [
  "Check your email and password or try Google.",
  "Перевір пошту й пароль або увійди через Google.",
  "Kiểm tra email và mật khẩu hoặc dùng Google.",
  "请检查邮箱和密码或使用 Google 登录。",
  "メールとパスワードを確認するか、Google でログインしてください。"
 ],
 "Language": [
  "Language",
  "Мова",
  "Ngôn ngữ",
  "语言",
  "言語"
 ],
 "Cloud setup is pending. Local walks stay on this device.": [
  "Cloud setup is pending. Local walks stay on this device.",
  "Хмара ще недоступна. Записи зберігаються на пристрої.",
  "Đám mây chưa sẵn sàng. Dữ liệu vẫn trên máy.",
  "云端尚未就绪，记录保留在本机。",
  "クラウド設定中です。記録は端末に残ります。"
 ],
 "Allow browser storage and reload WalkLog.": [
  "Allow browser storage and reload WalkLog.",
  "Дозволь зберігання даних і перезавантаж WalkLog.",
  "Cho phép lưu trữ rồi tải lại WalkLog.",
  "允许浏览器存储并重新加载 WalkLog。",
  "ストレージを許可して WalkLog を再読み込みしてください。"
 ]
}
const Locale=createContext(0)
export function useLocale(){
 const i=useContext(Locale)
 return {i,lang:langs[i],t:(key:string)=>table[key]?.[i]??key,join:[' & ',' та ',' và ','和','と'][i]}
}
export function Language({children}:{children:React.ReactNode}){
 const [i,update]=useState(()=>{
  let preferred=localStorage.getItem('walklog-lang')||navigator.language
  return Math.max(0,langs.findIndex(l=>l.slice(0,2)===preferred.slice(0,2)))
 })
 document.documentElement.lang=langs[i]
 document.title='WalkLog · '+table['Walks'][i]
 return <Locale.Provider value={i}><div className="lang"><label><Globe2 size={17}/><select aria-label={table.Language[i]} value={langs[i]} onChange={e=>{localStorage.setItem('walklog-lang',e.target.value);update(langs.indexOf(e.target.value))}}>{langs.map((l,n)=><option key={l} lang={l} value={l}>{labels[n]}</option>)}</select></label></div>{children}</Locale.Provider>
}
