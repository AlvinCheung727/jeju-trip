/* =========================================================
   Jeju Island Winter Travel Companion — Main Application Logic
   Trip: 2026/12/31 – 2027/01/04 (5D4N Winter New Year Self-Drive)
   Features: One-click Pending Meal Switcher + Winter Snow Effect + ZH Names
   Storage: localStorage (itinerary, checklist, rate, weather, snow)
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    itinerary: "jeju_trip_itinerary_v4",
    checklist: "jeju_trip_checklist_v2",
    rate: "jeju_trip_krw_to_hkd_v1",
    weather: "jeju_trip_weather_cache_v1",
    snow: "jeju_trip_snow_enabled_v1",
  };

  const DAY_META = {
    1: {
      area: "12/31 城山跨年",
      title: "Day 1 (12/31 週四)｜濟州市 → 東北海岸 → 城山跨年",
      sub: "LJ954 抵濟州 → 汗蒸幕補眠 → 朝天/咸德咖啡 → 城山日出節煙花",
    },
    2: {
      area: "01/01 西歸浦",
      title: "Day 2 (01/01 週五)｜城山 → 西歸浦 → 安德",
      sub: "西歸浦人麵包店 → 城邑民俗村 → 休愛里山茶花 → 偶來市場 → 星豚星黑豬",
    },
    3: {
      area: "01/02 1100高地",
      title: "Day 3 (01/02 週六)｜安德 → 1100 高地 → 濟州市",
      sub: "雪綠茶博物館 → 聖誕博物館 → 山茶花之丘 → 1100高地 → 露島鯖魚刺身＆酒吧",
    },
    4: {
      area: "01/03 涯月蓮洞",
      title: "Day 4 (01/03 週日)｜涯月 → 下貴 → 蓮洞",
      sub: "Unidam → 漢潭海岸咖啡 → Noraba海鮮拉麵 → 醬油蟹 → 蓮洞購物宵夜",
    },
    5: {
      area: "01/04 舊城返港",
      title: "Day 5 (01/04 週一)｜濟州市舊城區 → 蓮洞免稅店 → 還車返港",
      sub: "偶來豬肉湯麵 → 舊城區文創＆東門市場 → Ppanggeut鹽麵包 → 還車返港",
    },
  };

  const DEFAULT_ITINERARY = [
    // ================= DAY 1 — 2026/12/31 (星期四) =================
    {
      id: "d1-1",
      day: 1,
      time: "02:10",
      name: "抵達濟州國際機場 (Jin Air LJ954)",
      category: "交通",
      address: "제주특별자치도 제주시 공항로 2",
      note: "02:10 香港 (HKG) 起飛 → 06:10 飛抵濟州國際機場 (CJU)（2 人同行）。",
    },
    {
      id: "d1-2",
      day: 1,
      time: "06:30",
      name: "SK 租車濟州分店取車 (SK Rent-a-car / Kia Seltos)",
      category: "交通",
      address: "SK렌터카 제주지점",
      note: "機場 5 號閘出口前往租車大樓（Rent-a-Car House），於 Zone 1 Platform 2 搭乘頭班接駁車（06:30）取車。已購 Full CDW 全險，取車前拍低車身一圈作記錄。",
    },
    {
      id: "d1-3",
      day: 1,
      time: "08:30",
      name: "早餐：銀熙家解酒湯 老衡店 (은희네해장국 노형점)",
      category: "美食",
      address: "은희네해장국 노형점 제주시 노형동",
      note: "【已確認】主店（一徒店）逢星期四休息，老衡店 24 小時營業並設免費停車場。主打濟州式牛肉解酒湯（含牛骨湯、牛肉片、白菜乾、芽菜及牛血）；想清淡／唔辣可要求辣醬（다대기）另上。",
    },
    {
      id: "d1-4",
      day: 1,
      time: "09:00",
      name: "行前待辦：預先聯絡濟州 Banhakra 民宿宿主",
      category: "住宿",
      address: "제주특별자치도 제주시 명림로 61",
      note: "【重要提醒】預先通知 1/2–1/4 住宿 Jeju Banhakra Pension 宿主，1 月 2 日預計約 17:30–18:00 遲到到達辦理 Check-in。",
    },
    {
      id: "d1-5",
      day: 1,
      time: "09:30",
      name: "道頭海水樂園汗蒸幕 (도두해수파크 / Dodu Haesu Park)",
      category: "景點",
      address: "도두해수파크 제주시 도두동",
      note: "紅眼機落地後汗蒸幕補眠休息叉電。",
    },
    {
      id: "d1-6",
      day: 1,
      time: "11:30",
      name: "橘橘選物店 道頭店 (귤귤스토어 도두점 / Gyul Gyul Store)",
      category: "購物",
      address: "귤귤스토어 도두점",
      note: "濟州橘子主題雜貨及伴手禮選物店。",
    },
    {
      id: "d1-7",
      day: 1,
      time: "12:00",
      name: "東北海岸兜風：943studio 選物店 & Audrant 麵包店",
      category: "咖啡店",
      address: "오드랑베이커리 제주시 조천읍 함덕리",
      note: "沿朝天／咸德（조천 / 함덕）海岸線前往 943studio 及 Audrant 麵包店（오드랑베이커리）。",
    },
    {
      id: "d1-8",
      day: 1,
      time: "13:00",
      name: "Object 濟州文創店 (오브젝트 제주) & Cafe Layered 鬆餅店",
      category: "咖啡店",
      address: "오브젝트 제주",
      note: "文創選物及英式鬆餅咖啡店（카페 레이어드）。（註：London Bagel Museum 已取消）",
    },
    {
      id: "d1-9",
      day: 1,
      time: "14:30",
      name: "午餐：明珍鮑魚 (명진전복 / Myeongjin Jeonbok)",
      category: "美食",
      address: "명진전복 제주시 구좌읍 해맞이해안로 1282",
      note: "招牌鮑魚石鍋飯、烤鮑魚。",
    },
    {
      id: "d1-10",
      day: 1,
      time: "16:00",
      name: "Orrrn 海景咖啡店 (오르른 / Orrrn Cafe)",
      category: "咖啡店",
      address: "오르른 서귀포시 성산읍",
      note: "城山海岸線落地玻璃景觀咖啡店。",
    },
    {
      id: "d1-11",
      day: 1,
      time: "17:00",
      name: "城山住宿 Check-in（西歸浦感性獨棟民宿 海景店）& 涉地可支",
      category: "住宿",
      address: "제주특별자치도 서귀포시 성산읍 일주동로 5177-20",
      note: "入住「西歸浦感性獨棟民宿 海景店（서귀포감성숙소 제주독채펜션 바다점）」（01/01 09:30 Check-out）；視乎天氣前往涉地可支（섭지코지）或於民宿休息。",
    },
    {
      id: "d1-12",
      day: 1,
      time: "18:30",
      name: "晚餐：濟州로운청해원 烤帶魚 (제주로운청해원)",
      category: "美食",
      address: "제주로운청해원 서귀포시 성산읍",
      note: "【已選 Option A（目前偏向）】營業至 21:30，時間充裕唔使趕閂門。（已剔除查無實店資料的 성산갈치맛집）",
      mealTitle: "Day 1 (12/31) 18:30 城山烤帶魚晚餐",
      selectedOption: "A",
      options: [
        {
          key: "A",
          label: "Option A（目前偏向）",
          name: "濟州로운청해원 烤帶魚 (제주로운청해원)",
          shortDesc: "營業至 21:30・時間充裕",
          fullTitle: "晚餐：濟州로운청해원 烤帶魚 (제주로운청해원)",
          address: "제주로운청해원 서귀포시 성산읍",
          note: "【已選 Option A（目前偏向）】營業至 21:30，時間充裕唔使趕閂門。（已剔除查無實店資料的 성산갈치맛집）",
        },
        {
          key: "B",
          label: "Option B",
          name: "城山日出峰海松帶魚專門店 (성산일출봉해송갈치전문)",
          shortDesc: "營業至 20:00・需早到",
          fullTitle: "晚餐：城山日出峰海松帶魚專門店 (성산일출봉해송갈치전문)",
          address: "성산일출봉해송갈치전문 서귀포시 성산읍",
          note: "【已選 Option B】營業至 20:00，需留意 18:30 準時入座避免趕閂門。（已剔除查無實店資料的 성산갈치맛집）",
        },
      ],
    },
    {
      id: "d1-13",
      day: 1,
      time: "23:40",
      name: "城山日出節跨年倒數＆煙花 (성산일출제)",
      category: "景點",
      address: "성산일출봉 서귀포시 성산읍",
      note: "晚餐後先返住宿休息；23:40 參加城山日出節倒數儀式，00:00–00:07 觀賞跨年煙花（不上山看日出）。留待 27/12 查閱官方泊車及接駁公告，避免前往僅得 33 個車位的小型停車場。",
    },

    // ================= DAY 2 — 2027/01/01 (星期五) =================
    {
      id: "d2-1",
      day: 2,
      time: "09:30",
      name: "城山住宿 Check-out（西歸浦感性獨棟民宿 海景店）",
      category: "住宿",
      address: "제주특별자치도 서귀포시 성산읍 일주동로 5177-20",
      note: "退房離開西歸浦感性獨棟民宿 海景店（서귀포감성숙소 제주독채펜션 바다점）。",
    },
    {
      id: "d2-2",
      day: 2,
      time: "10:00",
      name: "早餐：西歸浦人海景麵包咖啡店 (서귀피안 베이커리 / Seogwipian)",
      category: "咖啡店",
      address: "서귀피안 베이커리 서귀포시 성산읍",
      note: "城山海景麵包咖啡店。",
    },
    {
      id: "d2-3",
      day: 2,
      time: "11:00",
      name: "城邑民俗村 (성읍민속마을 / Seongeup Folk Village)",
      category: "景點",
      address: "성읍민속마을 서귀포시 표선면",
      note: "濟州傳統茅草屋聚落。",
    },
    {
      id: "d2-4",
      day: 2,
      time: "11:30",
      name: "休愛里自然生活公園 (휴애리 자연생활공원 / Hueree)",
      category: "景點",
      address: "휴애리 자연생활공원 서귀포시 남원읍",
      note: "冬季山茶花季賞花拍照。",
    },
    {
      id: "d2-5",
      day: 2,
      time: "13:00",
      name: "午餐：西歸浦每日偶來市場 (서귀포매일올레시장)",
      category: "美食",
      address: "서귀포매일올레시장 서귀포시 중앙로62번길 18",
      note: "市場掃街午餐，有蓋步行街行得舒服。",
    },
    {
      id: "d2-6",
      day: 2,
      time: "14:30",
      name: "Sumdo 庭園咖啡店 (숨도 카페 / Sumdo Café)",
      category: "咖啡店",
      address: "숨도 서귀포시",
      note: "庭園自然景觀咖啡店。",
    },
    {
      id: "d2-7",
      day: 2,
      time: "16:00",
      name: "安德住宿 Check-in：濟州 Hamum 民宿 (제주 하뭄 / Airbnb)",
      category: "住宿",
      address: "제주특별자치도 서귀포시 안덕면 서광리 204-1",
      note: "入住 Airbnb「濟州 Hamum 民宿（제주 하뭄）」（01/02 09:30 Check-out）。",
    },
    {
      id: "d2-8",
      day: 2,
      time: "18:30",
      name: "晚餐：星豚星黑豬肉 中文橘子園本店 (별돈별 중문귤밭본점)",
      category: "美食",
      address: "별돈별 중문귤밭본점 서귀포시",
      note: "【已訂位 2 位】橘子園景觀濟州黑豬肉燒烤。",
    },
    {
      id: "d2-9",
      day: 2,
      time: "21:00",
      name: "返回安德民宿休息（濟州 Hamum 民宿）",
      category: "住宿",
      address: "제주특별자치도 서귀포시 안덕면 서광리 204-1",
      note: "返回濟州 Hamum 民宿（제주 하뭄）休息。",
    },

    // ================= DAY 3 — 2027/01/02 (星期六) =================
    {
      id: "d3-1",
      day: 3,
      time: "09:30",
      name: "安德民宿 Check-out → O'sulloc 雪綠茶博物館 (오설록 티 뮤지엄)",
      category: "咖啡店",
      address: "오설록 티 뮤지엄 서귀포시 안덕면 신화역사로 15",
      note: "09:30 退房出發前往 O'sulloc 雪綠茶博物館（오설록 티 뮤지엄）。",
    },
    {
      id: "d3-2",
      day: 3,
      time: "10:30",
      name: "Weihnachten 聖誕博物館 (바이나흐튼 크리스마스 박물관)",
      category: "景點",
      address: "바이나흐튼 크리스마스 박물관 서귀포시 안덕면",
      note: "歐風聖誕主題博物館。",
    },
    {
      id: "d3-3",
      day: 3,
      time: "11:30",
      name: "山茶花之丘 (카멜리아힐 / Camellia Hill)",
      category: "景點",
      address: "카멜리아힐 서귀포시 안덕면 병악로 166",
      note: "冬季山茶花庭園。",
    },
    {
      id: "d3-4",
      day: 3,
      time: "13:00",
      name: "午餐：Sumbinari 參雞湯 神話世界店 (숨비나리 신화월드점)",
      category: "美食",
      address: "숨비나리 신화월드점 서귀포시 안덕면",
      note: "【已選 Option A】星期六營業｜主打參雞湯，唔辣穩陣之選。",
      mealTitle: "Day 3 (01/02) 13:00 安德區午餐",
      selectedOption: "A",
      options: [
        {
          key: "A",
          label: "Option A",
          name: "Sumbinari 參雞湯 神話世界店 (숨비나리 신화월드점)",
          shortDesc: "參雞湯・唔辣穩陣",
          fullTitle: "午餐：Sumbinari 參雞湯 神話世界店 (숨비나리 신화월드점)",
          address: "숨비나리 신화월드점 서귀포시 안덕면",
          note: "【已選 Option A】星期六營業｜主打參雞湯，唔辣穩陣之選。",
        },
        {
          key: "B",
          label: "Option B",
          name: "西廣春熙 海膽拌飯／海鮮拉麵 (서광춘희)",
          shortDesc: "海膽拌飯／海鮮拉麵",
          fullTitle: "午餐：西廣春熙 海膽拌飯／海鮮拉麵 (서광춘희)",
          address: "서광춘희 서귀포시 안덕면",
          note: "【已選 Option B】星期六營業｜主打海膽拌飯／海鮮拉麵（如點拉麵需先問清楚辣度）。",
        },
      ],
    },
    {
      id: "d3-5",
      day: 3,
      time: "13:30",
      name: "查閱 1100 公路路況與管制 → 1100 高地休息站 (1100고지)",
      category: "景點",
      address: "1100고지 휴게소",
      note: "查閱濟州警察廳（제주경찰청）及濟州交通情報中心（제주교통정보센터）即時公告與 CCTV；天氣及路況良好先開車上 1100 高地（1100고지），並於 15:30–16:00 前落山（如封路則改行海岸線）。",
    },
    {
      id: "d3-6",
      day: 3,
      time: "17:30",
      name: "濟州市住宿 Check-in：濟州 Banhakra 民宿 (Jeju Banhakra Pension)",
      category: "住宿",
      address: "제주특별자치도 제주시 명림로 61",
      note: "預計 17:30–18:00 辦理遲到 Check-in（奉蓋洞 봉개동，01/04 早上退房）。",
    },
    {
      id: "d3-7",
      day: 3,
      time: "18:30",
      name: "晚餐：露島鯖魚刺身 (노도고등어회 / Nodo Mackerel Sashimi)",
      category: "美食",
      address: "제주특별자치도 제주시 서해안로 364",
      note: "由 Banhakra 駕車前往約 25–30 分鐘，預計 18:30–19:00 到達（唔好硬趕 18:00）。晚餐期間（約 19:30–20:00）留意 CatchTable Global 遙距排隊／取票前往酒吧。",
    },
    {
      id: "d3-8",
      day: 3,
      time: "21:00",
      name: "酒吧：Fortyfive 雞尾酒吧 (포티파이브)",
      category: "美食",
      address: "포티파이브 제주시 연동",
      note: "地點：濟州市蓮洞（제주시 연동）。【重要提醒】來回務必搭的士／Kakao T（切勿酒後自駕）。",
    },

    // ================= DAY 4 — 2027/01/03 (星期日) =================
    {
      id: "d4-1",
      day: 4,
      time: "09:45",
      name: "提早出發前往涯月 (애월읍)",
      category: "交通",
      address: "제주시 애월읍",
      note: "提早約 30 分鐘出門，由 Banhakra 駕車前往涯月約 35–45 分鐘。",
    },
    {
      id: "d4-2",
      day: 4,
      time: "10:30",
      name: "Unidam 咖啡店 (유니담 카페 / Unidam Café)",
      category: "咖啡店",
      address: "유니담 제주시 한림읍",
      note: "翰林（한림）咖啡店。",
    },
    {
      id: "d4-3",
      day: 4,
      time: "11:30",
      name: "春日咖啡店 (봄날카페) / 海之涯咖啡店 (해지개 카페)",
      category: "咖啡店",
      address: "봄날카페 제주시 애월읍 애월로1길 25",
      note: "涯月漢潭海岸步道（한담해안산책로）海景咖啡店。",
    },
    {
      id: "d4-4",
      day: 4,
      time: "12:15",
      name: "午餐：Noraba 海鮮拉麵 (노라바)",
      category: "美食",
      address: "제주특별자치도 제주시 애월읍 구엄길 100",
      note: "12:15 CatchTable Global 遙距取票，預計 12:45–13:00 入座（留意 14:00–15:00 為午休時間）。點餐記得叫「순한맛」（最唔辣嗰級）。",
    },
    {
      id: "d4-5",
      day: 4,
      time: "14:30",
      name: "涯月漢潭海岸步道／海景咖啡慢活 (한담해안산책로)",
      category: "景點",
      address: "한담해안산책로 제주시 애월읍",
      note: "自由沿海散步或歎咖啡。（註：Arte Museum 已取消）",
    },
    {
      id: "d4-6",
      day: 4,
      time: "17:00",
      name: "早晚餐：寶貝老師大麥泡菜＆醬油蟹 下貴店 (보배쌤보리김치와게장 하귀점)",
      category: "美食",
      address: "보배쌤보리김치와게장 하귀점 제주시 애월읍",
      note: "地點：涯月邑下貴（애월읍 하귀）— 招牌醬油蟹及白切肉。",
    },
    {
      id: "d4-7",
      day: 4,
      time: "19:30",
      name: "蓮洞購物圈：Nuwemaru 步行街 (누웨마루거리) ／免稅店",
      category: "購物",
      address: "누웨마루거리 제주시 연동",
      note: "泊一次車集中逛街購物。",
    },
    {
      id: "d4-8",
      day: 4,
      time: "21:30",
      name: "宵夜：花樹木大麥稻草烤肉 蓮洞店 (화수목 보리짚불구이 연동점)",
      category: "美食",
      address: "화수목 보리짚불구이 연동점 제주시 연동",
      note: "【已選 Option A】明確營業至 24:00，蓮洞宵夜黑豬肉較穩陣。",
      mealTitle: "Day 4 (01/03) 21:30 蓮洞宵夜黑豬肉",
      selectedOption: "A",
      options: [
        {
          key: "A",
          label: "Option A",
          name: "花樹木大麥稻草烤肉 蓮洞店 (화수목 보리짚불구이 연동점)",
          shortDesc: "明確開到 24:00・較穩陣",
          fullTitle: "宵夜：花樹木大麥稻草烤肉 蓮洞店 (화수목 보리짚불구이 연동점)",
          address: "화수목 보리짚불구이 연동점 제주시 연동",
          note: "【已選 Option A】明確營業至 24:00，蓮洞宵夜黑豬肉較穩陣。",
        },
        {
          key: "B",
          label: "Option B",
          name: "石牆黑豬肉 蓮洞本店 (돌담흑돼지 연동본점)",
          shortDesc: "營業時間各來源不一",
          fullTitle: "宵夜：石牆黑豬肉 蓮洞本店 (돌담흑돼지 연동본점)",
          address: "돌담흑돼지 연동본점 제주시 연동",
          note: "【已選 Option B】各來源顯示營業時間不一致，唔好預一定開到 02:00，建議出發前確認。",
        },
      ],
    },
    {
      id: "d4-9",
      day: 4,
      time: "23:00",
      name: "返回濟州 Banhakra 民宿休息 (Jeju Banhakra Pension)",
      category: "住宿",
      address: "제주특별자치도 제주시 명림로 61",
      note: "返回濟州市住宿休息。",
    },

    // ================= DAY 5 — 2027/01/04 (星期一) =================
    {
      id: "d5-1",
      day: 5,
      time: "08:00",
      name: "早餐：偶來豬肉湯麵 本店 (올래국수 본점 / Ollae Guksu)",
      category: "美食",
      address: "올래국수 제주시 귀아랑길 24",
      note: "08:00 開門，可早起直接前往食麵避開排隊人潮，毋須等退房後先去（食完再返民宿執拾退房）。",
    },
    {
      id: "d5-2",
      day: 5,
      time: "11:00",
      name: "濟州市舊城區文創購物步行圈 (구제주 / 東門市場)",
      category: "購物",
      address: "동문재래시장 제주시 관덕로14길 20",
      note: "步行路線：Classic Moongusa 文具店 → The Islander 選物店 → Planer House → 七星街（칠성로）→ Uyuyu → slo-mo → umu 布丁（우무）→ 東門傳統市場（동문재래시장）。",
    },
    {
      id: "d5-3",
      day: 5,
      time: "14:30",
      name: "Ppanggeut 鹽麵包店 (빵긋)",
      category: "咖啡店",
      address: "빵긋 제주시",
      note: "濟州市人氣鹽麵包店。",
    },
    {
      id: "d5-4",
      day: 5,
      time: "15:00",
      name: "蓮洞免稅店（新羅免稅店 濟州店 신라면세점 제주점）",
      category: "購物",
      address: "신라면세점 제주점 제주시 연동",
      note: "最後採購補貨。",
    },
    {
      id: "d5-5",
      day: 5,
      time: "17:15",
      name: "入油及 SK 租車濟州分店還車 (SK렌터카 제주지점)",
      category: "交通",
      address: "SK렌터카 제주지점",
      note: "入滿油後還車，並搭乘接駁車前往濟州國際機場。",
    },
    {
      id: "d5-6",
      day: 5,
      time: "18:00",
      name: "濟州國際機場登機手續＆提取免稅品",
      category: "交通",
      address: "제주특별자치도 제주시 공항로 2",
      note: "辦理登機手續及於機場提領區提取免稅品。",
    },
    {
      id: "d5-7",
      day: 5,
      time: "20:00",
      name: "返抵香港 (HK Express UO641)",
      category: "交通",
      address: "제주특별자치도 제주시 공항로 2",
      note: "20:00 濟州 (CJU) 起飛 → 22:30 返抵香港國際機場 (HKG)。",
    },
  ];

  const DEFAULT_CHECKLIST = [
    { id: "c1", text: "護照（有效期 6 個月以上）", category: "證件與自駕", done: false },
    { id: "c2", text: "國際駕駛執照（IDP）", category: "證件與自駕", done: false },
    { id: "c3", text: "香港正式駕駛執照正本", category: "證件與自駕", done: false },
    { id: "c4", text: "實體信用卡（SK 租車＆韓國消費）", category: "證件與自駕", done: false },
    { id: "c5", text: "韓國 eSIM / SIM 卡", category: "電子設備", done: false },
    { id: "c6", text: "韓國兩腳圓形插頭（Type C / F）", category: "電子設備", done: false },
    { id: "c7", text: "車載手機架＆充電線（睇 Naver Map 必備）", category: "電子設備", done: false },
    { id: "c8", text: "流動電源（尿袋）— 記得跟身寄艙唔准放", category: "電子設備", done: false },
    { id: "c9", text: "厚羽絨／防風保暖外套（跨年海風及 1100 高地凍）", category: "衣物配件", done: false },
    { id: "c10", text: "好行防滑波鞋（城山＆山茶花庭園步行用）", category: "衣物配件", done: false },
    { id: "c11", text: "發熱內衣、毛衣、冷帽、頸巾及手套", category: "衣物配件", done: false },
    { id: "c12", text: "輕便雨具或防水外套", category: "衣物配件", done: false },
    { id: "c13", text: "保濕潤唇膏、護手霜與高保濕面霜", category: "護膚與藥品", done: false },
    { id: "c14", text: "個人常備藥（感冒、腸胃、止痛、膠布）", category: "護膚與藥品", done: false },
    { id: "c15", text: "暖包（跨年倒數及山區保暖必備）", category: "護膚與藥品", done: false },
    { id: "c16", text: "預先裝好 Naver Map、Kakao T、CatchTable Global", category: "其他必備", done: false },
    { id: "c17", text: "少量韓圜現金（偶來市場及東門市場小食好用）", category: "其他必備", done: false },
    { id: "c18", text: "環保摺疊袋（買手信同免稅品好用）", category: "其他必備", done: false },
  ];

  // App state
  const state = {
    activeTab: "itinerary",
    activeDay: 1,
    itinerary: [],
    checklist: [],
    checklistFilter: "all",
    krwToHkd: 0.0056, // default: 1,000 KRW ≈ 5.60 HKD
    rateSource: "預設參考匯率",
    weatherData: null,
    forecastCity: "jeju",
    snowEnabled: true,
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast("儲存空間已滿或瀏覽器封鎖咗本機儲存");
    }
  }

  // UTF-8 safe base64url encode/decode for shareable URL links
  function encodeShareData(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeShareData(encoded) {
    let base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // ================= WINTER SNOWFALL EFFECT =================
  function initSnowfall() {
    const canvas = $("snow-canvas");
    const toggleBtn = $("snow-toggle-btn");
    const toggleLabel = $("snow-toggle-label");
    if (!canvas || !toggleBtn) return;

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const savedPref = safeReadJSON(STORAGE_KEYS.snow, !prefersReduced);
    state.snowEnabled = Boolean(savedPref);

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let tick = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(55, Math.max(24, Math.floor(width / 22)));
      while (flakes.length < targetCount) {
        flakes.push(createFlake(true));
      }
      if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    }

    function createFlake(randomY = false) {
      const layer = Math.random();
      return {
        x: Math.random() * (width || window.innerWidth),
        y: randomY ? Math.random() * (height || window.innerHeight) : -10,
        r: 1.4 + layer * 2.6,
        vy: 0.45 + layer * 0.95,
        vx: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + layer * 0.48,
      };
    }

    function renderFrame() {
      if (!state.snowEnabled || document.hidden) {
        rafId = null;
        return;
      }
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(tick + f.phase) * 0.35;

        if (f.y > height + 10) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.shadowColor = "rgba(148, 197, 238, 0.55)";
        ctx.shadowBlur = 4;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(renderFrame);
    }

    function applySnowState() {
      canvas.classList.toggle("is-hidden", !state.snowEnabled);
      toggleBtn.classList.toggle("is-on", state.snowEnabled);
      toggleBtn.setAttribute("aria-pressed", String(state.snowEnabled));
      toggleLabel.textContent = state.snowEnabled ? "飄雪 ON" : "飄雪 OFF";

      if (state.snowEnabled) {
        if (!rafId) rafId = requestAnimationFrame(renderFrame);
      } else {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    }

    toggleBtn.addEventListener("click", () => {
      state.snowEnabled = !state.snowEnabled;
      safeWriteJSON(STORAGE_KEYS.snow, state.snowEnabled);
      applySnowState();
      showToast(state.snowEnabled ? "❄️ 已開啟濟州冬日飄雪效果" : "已關閉飄雪效果");
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && state.snowEnabled && !rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    });

    window.addEventListener("resize", resize);
    resize();
    applySnowState();
  }

  // ================= TAB NAVIGATION =================
  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      const active = panel.id === `panel-${tabName}`;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabName);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initTabs() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    const heroChip = $("hero-weather-chip");
    heroChip.addEventListener("click", () => switchTab("weather"));
    heroChip.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        switchTab("weather");
      }
    });
  }

  // ================= ITINERARY & PENDING MEALS SWITCHER =================
  function cloneDefaultItinerary() {
    return DEFAULT_ITINERARY.map((item) => ({
      ...item,
      options: item.options ? item.options.map((opt) => ({ ...opt })) : undefined,
    }));
  }

  function loadItineraryFromStorageOrHash() {
    const hash = window.location.hash || "";
    const match = hash.match(/trip=([A-Za-z0-9_-]+)/);
    if (match) {
      try {
        const imported = decodeShareData(match[1]);
        if (Array.isArray(imported) && imported.length > 0 && imported[0].name) {
          state.itinerary = imported;
          safeWriteJSON(STORAGE_KEYS.itinerary, state.itinerary);
          history.replaceState(null, "", window.location.pathname + window.location.search);
          showToast("已載入分享行程！");
          return;
        }
      } catch {
        showToast("分享連結無法讀取，已使用原有行程");
      }
    }

    const saved = safeReadJSON(STORAGE_KEYS.itinerary, null);
    if (Array.isArray(saved) && saved.length > 0) {
      state.itinerary = saved;
    } else {
      state.itinerary = cloneDefaultItinerary();
    }
  }

  function saveItinerary() {
    safeWriteJSON(STORAGE_KEYS.itinerary, state.itinerary);
  }

  function selectPendingMealOption(itemId, optionKey, jumpToDay = false) {
    const item = state.itinerary.find((x) => x.id === itemId);
    if (!item || !Array.isArray(item.options)) return;
    const chosen = item.options.find((opt) => opt.key === optionKey);
    if (!chosen) return;

    item.selectedOption = chosen.key;
    item.name = chosen.fullTitle || chosen.name;
    item.address = chosen.address;
    item.note = chosen.note;

    saveItinerary();
    if (jumpToDay) {
      state.activeDay = Number(item.day);
      renderDayStrip();
    }
    renderItineraryList();
    renderOverviewPendingMeals();
    showToast(`已切換為 Option ${chosen.key}：${chosen.name}`);
  }

  function renderOverviewPendingMeals() {
    const container = $("overview-pending-meals");
    if (!container) return;

    const pendingItems = state.itinerary.filter((item) => Array.isArray(item.options) && item.options.length > 0);
    if (pendingItems.length === 0) {
      container.innerHTML = `<p class="card-meta">目前所有餐廳已確認完畢！</p>`;
      return;
    }

    container.innerHTML = pendingItems
      .map((item) => {
        const currentKey = item.selectedOption || item.options[0].key;
        const buttonsHtml = item.options
          .map((opt) => {
            const active = opt.key === currentKey;
            return `
              <button
                type="button"
                class="meal-option-btn ${active ? "is-selected" : ""}"
                data-switch-item="${escapeHtml(item.id)}"
                data-switch-opt="${escapeHtml(opt.key)}"
                aria-pressed="${active}"
              >
                <div class="meal-option-top">
                  <span class="meal-option-tag">${escapeHtml(opt.label)}</span>
                  ${active ? `<span class="meal-option-check">已選</span>` : ""}
                </div>
                <span class="meal-option-name">${escapeHtml(opt.name)}</span>
                <span class="meal-option-sub">${escapeHtml(opt.shortDesc || "")}</span>
              </button>
            `;
          })
          .join("");

        return `
          <div class="overview-pending-item">
            <div class="overview-pending-head">
              <span class="overview-pending-label">${escapeHtml(item.mealTitle || item.name)}</span>
              <button type="button" class="overview-pending-jump" data-jump-day="${item.day}">
                查看 Day ${item.day} →
              </button>
            </div>
            <div class="meal-switcher-grid">
              ${buttonsHtml}
            </div>
          </div>
        `;
      })
      .join("");

    container.querySelectorAll("[data-switch-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectPendingMealOption(btn.dataset.switchItem, btn.dataset.switchOpt, false);
      });
    });

    container.querySelectorAll("[data-jump-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeDay = Number(btn.dataset.jumpDay);
        renderDayStrip();
        renderItineraryList();
        const drawer = container.closest("details");
        if (drawer) drawer.open = false;
      });
    });
  }

  function renderDayStrip() {
    const strip = $("day-strip");
    strip.innerHTML = [1, 2, 3, 4, 5]
      .map((day) => {
        const meta = DAY_META[day];
        const active = state.activeDay === day ? "is-active" : "";
        return `
          <button type="button" role="tab" aria-selected="${state.activeDay === day}" class="day-pill ${active}" data-day="${day}" id="day-pill-${day}">
            <span class="day-pill-num">Day ${day}</span>
            <span class="day-pill-area">${escapeHtml(meta.area)}</span>
          </button>
        `;
      })
      .join("");

    strip.querySelectorAll(".day-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        state.activeDay = Number(pill.dataset.day);
        renderDayStrip();
        renderItineraryList();
      });
    });
  }

  function renderItineraryList() {
    const dayItems = state.itinerary
      .filter((item) => Number(item.day) === state.activeDay)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

    const meta = DAY_META[state.activeDay];
    $("day-summary-card").innerHTML = `
      <div>
        <h3 class="day-summary-title">${escapeHtml(meta.title)}</h3>
        <p class="day-summary-sub">${escapeHtml(meta.sub)}</p>
      </div>
      <span class="day-count-badge tabular-nums">${dayItems.length} 個行程</span>
    `;

    const listEl = $("itinerary-list");
    if (dayItems.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <p>Day ${state.activeDay} 暫時未有行程，撳下面按鈕即可新增！</p>
          <button type="button" class="btn btn-primary btn-sm" id="empty-add-btn">新增 Day ${state.activeDay} 行程</button>
        </div>
      `;
      $("empty-add-btn").addEventListener("click", () => openItemModal(null, state.activeDay));
      return;
    }

    listEl.innerHTML = dayItems
      .map((item) => {
        const hasOptions = Array.isArray(item.options) && item.options.length > 0;
        const currentKey = item.selectedOption || (hasOptions ? item.options[0].key : "");

        const mealSwitcherBlock = hasOptions
          ? `
            <div class="meal-switcher">
              <div class="meal-switcher-header">
                <span>🍽️ 未定餐廳 2 選 1（點擊即時切換導航地址）</span>
              </div>
              <div class="meal-switcher-grid">
                ${item.options
                  .map((opt) => {
                    const active = opt.key === currentKey;
                    return `
                      <button
                        type="button"
                        class="meal-option-btn ${active ? "is-selected" : ""}"
                        data-card-switch-id="${escapeHtml(item.id)}"
                        data-card-switch-opt="${escapeHtml(opt.key)}"
                        aria-pressed="${active}"
                      >
                        <div class="meal-option-top">
                          <span class="meal-option-tag">${escapeHtml(opt.label)}</span>
                          ${active ? `<span class="meal-option-check">目前選擇</span>` : ""}
                        </div>
                        <span class="meal-option-name">${escapeHtml(opt.name)}</span>
                        <span class="meal-option-sub">${escapeHtml(opt.shortDesc || "")}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          `
          : "";

        const naverQuery = encodeURIComponent(item.address || item.name);
        const naverUrl = `https://map.naver.com/p/search/${naverQuery}`;
        const addressBlock = item.address
          ? `
            <div class="address-row">
              <span class="address-text">${escapeHtml(item.address)}</span>
              <div class="address-actions">
                <button type="button" class="addr-btn" data-copy-addr="${escapeHtml(item.address)}">
                  複製地址
                </button>
                <a class="addr-btn is-map" href="${naverUrl}" target="_blank" rel="noopener noreferrer">
                  Naver Map
                </a>
              </div>
            </div>
          `
          : "";

        const noteBlock = item.note
          ? `<p class="stop-note">${escapeHtml(item.note)}</p>`
          : "";

        return `
          <article class="stop-card ${hasOptions ? "has-options" : ""}" data-item-id="${escapeHtml(item.id)}">
            <div class="stop-top">
              <div class="stop-meta-left">
                <span class="stop-time">${escapeHtml(item.time)}</span>
                <span class="stop-category" data-cat="${escapeHtml(item.category)}">${escapeHtml(item.category)}</span>
                ${hasOptions ? `<span class="stop-pending-badge">2 選 1 切換</span>` : ""}
              </div>
              <button type="button" class="stop-edit-btn" data-edit-id="${escapeHtml(item.id)}">編輯</button>
            </div>
            <h4 class="stop-name">${escapeHtml(item.name)}</h4>
            ${mealSwitcherBlock}
            ${addressBlock}
            ${noteBlock}
          </article>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-card-switch-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectPendingMealOption(btn.dataset.cardSwitchId, btn.dataset.cardSwitchOpt, false);
      });
    });

    listEl.querySelectorAll("[data-copy-addr]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copyAddr, "已複製韓文地址！"));
    });

    listEl.querySelectorAll("[data-edit-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = state.itinerary.find((x) => x.id === btn.dataset.editId);
        if (found) openItemModal(found);
      });
    });
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("複製失敗，請長按手動複製");
      }
      document.body.removeChild(ta);
    }
  }

  function openItemModal(item = null, presetDay = state.activeDay) {
    const modal = $("item-modal");
    const isEdit = Boolean(item);
    $("item-modal-title").textContent = isEdit ? "修改行程" : "新增行程";
    $("form-item-id").value = isEdit ? item.id : "";
    $("form-day").value = String(isEdit ? item.day : presetDay);
    $("form-time").value = isEdit ? item.time : "10:00";
    $("form-name").value = isEdit ? item.name : "";
    $("form-category").value = isEdit ? item.category : "景點";
    $("form-address").value = isEdit ? item.address || "" : "";
    $("form-note").value = isEdit ? item.note || "" : "";
    $("delete-item-btn").hidden = !isEdit;
    modal.hidden = false;
    setTimeout(() => $("form-name").focus(), 60);
  }

  function closeItemModal() {
    $("item-modal").hidden = true;
  }

  function initItineraryEvents() {
    document.querySelectorAll("[data-copy-overview]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copyOverview, "已複製住宿韓文地址！"));
    });

    $("open-add-modal-btn").addEventListener("click", () => openItemModal(null, state.activeDay));
    $("close-item-modal-btn").addEventListener("click", closeItemModal);
    $("cancel-item-btn").addEventListener("click", closeItemModal);
    $("item-modal").addEventListener("click", (e) => {
      if (e.target === $("item-modal")) closeItemModal();
    });

    $("itinerary-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("form-item-id").value.trim();
      const day = Number($("form-day").value);
      const time = $("form-time").value.trim();
      const name = $("form-name").value.trim();
      const category = $("form-category").value;
      const address = $("form-address").value.trim();
      const note = $("form-note").value.trim();

      if (!name || !time) return;

      if (id) {
        const idx = state.itinerary.findIndex((x) => x.id === id);
        if (idx !== -1) {
          const existing = state.itinerary[idx];
          state.itinerary[idx] = { ...existing, id, day, time, name, category, address, note };
          showToast("已更新行程！");
        }
      } else {
        const newItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          day,
          time,
          name,
          category,
          address,
          note,
        };
        state.itinerary.push(newItem);
        showToast("已新增行程！");
      }

      saveItinerary();
      state.activeDay = day;
      renderDayStrip();
      renderItineraryList();
      renderOverviewPendingMeals();
      closeItemModal();
    });

    $("delete-item-btn").addEventListener("click", () => {
      const id = $("form-item-id").value.trim();
      if (!id) return;
      if (!confirm("確定要刪除此行程嗎？")) return;
      state.itinerary = state.itinerary.filter((x) => x.id !== id);
      saveItinerary();
      renderDayStrip();
      renderItineraryList();
      renderOverviewPendingMeals();
      closeItemModal();
      showToast("已刪除行程");
    });

    $("reset-itinerary-btn").addEventListener("click", () => {
      if (!confirm("確定將行程表重設為預設 12/31–01/04 跨年行程？現有修改將會覆蓋。")) return;
      state.itinerary = cloneDefaultItinerary();
      saveItinerary();
      renderDayStrip();
      renderItineraryList();
      renderOverviewPendingMeals();
      showToast("已重設為預設跨年行程");
    });

    // Share / Backup Modal
    const shareModal = $("share-modal");
    $("open-share-btn").addEventListener("click", () => {
      shareModal.hidden = false;
    });
    $("close-share-modal-btn").addEventListener("click", () => {
      shareModal.hidden = true;
    });
    shareModal.addEventListener("click", (e) => {
      if (e.target === shareModal) shareModal.hidden = true;
    });

    $("copy-share-link-btn").addEventListener("click", () => {
      try {
        const encoded = encodeShareData(state.itinerary);
        const url = `${window.location.origin}${window.location.pathname}#trip=${encoded}`;
        copyText(url, "已複製分享連結！直接貼俾 Karpik 就睇到");
        shareModal.hidden = true;
      } catch {
        showToast("產生分享連結失敗，請改用匯出 JSON");
      }
    });

    $("export-json-btn").addEventListener("click", () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        itinerary: state.itinerary,
        checklist: state.checklist,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "jeju-trip-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("已匯出 JSON 備份檔");
    });

    $("import-json-input").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const list = Array.isArray(parsed) ? parsed : parsed.itinerary;
          if (!Array.isArray(list)) throw new Error("Invalid format");
          state.itinerary = list;
          saveItinerary();
          if (Array.isArray(parsed.checklist)) {
            state.checklist = parsed.checklist;
            saveChecklist();
            renderChecklist();
          }
          renderDayStrip();
          renderItineraryList();
          renderOverviewPendingMeals();
          shareModal.hidden = true;
          showToast("已成功匯入行程備份！");
        } catch {
          showToast("檔案格式錯誤，請選擇正確嘅備份 JSON");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });
  }

  // ================= WEATHER (Open-Meteo API) =================
  const CITIES = {
    jeju: { key: "jeju", name: "濟州市", en: "Jeju City", lat: 33.4996, lon: 126.5312 },
    seogwipo: { key: "seogwipo", name: "西歸浦市", en: "Seogwipo", lat: 33.2541, lon: 126.5601 },
  };

  function getWeatherInfo(code) {
    if (code === 0) return { label: "晴朗", icon: "sun" };
    if ([1, 2].includes(code)) return { label: "晴間多雲", icon: "partly" };
    if (code === 3) return { label: "陰天多雲", icon: "cloud" };
    if ([45, 48].includes(code)) return { label: "有霧", icon: "fog" };
    if ([51, 53, 55, 56, 57].includes(code)) return { label: "毛毛雨", icon: "rain" };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: "有雨", icon: "rain" };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: "降雪", icon: "snow" };
    if ([95, 96, 99].includes(code)) return { label: "雷暴", icon: "storm" };
    return { label: "多雲", icon: "cloud" };
  }

  function weatherSvg(icon, size = 24) {
    const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
    switch (icon) {
      case "sun":
        return `<svg ${common}><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`;
      case "partly":
        return `<svg ${common}><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128"></path><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"></path></svg>`;
      case "rain":
        return `<svg ${common}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M16 14v6M8 14v6M12 16v6"></path></svg>`;
      case "snow":
        return `<svg ${common}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M8 15h.01M12 17h.01M16 15h.01M10 19h.01M14 19h.01"></path></svg>`;
      case "storm":
        return `<svg ${common}><path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"></path><path d="m13 12-3 5h4l-3 5"></path></svg>`;
      case "fog":
        return `<svg ${common}><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M5 19h14M7 22h10"></path></svg>`;
      default:
        return `<svg ${common}><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>`;
    }
  }

  function buildClothingAdvice(jejuCurrent, seogwipoCurrent, jejuDaily) {
    const avgTemp = (jejuCurrent.temperature_2m + seogwipoCurrent.temperature_2m) / 2;
    const maxWind = Math.max(jejuCurrent.wind_speed_10m, seogwipoCurrent.wind_speed_10m);
    const maxRainProb = jejuDaily?.precipitation_probability_max?.[0] ?? 0;

    let summary = "";
    const tips = [];

    if (avgTemp < 5) {
      summary = "天氣寒冷，建議以厚羽絨及多層保暖穿搭為主。";
      tips.push("內搭發熱衣＋針織毛衣，外穿厚羽絨或長身防風大衣。");
      tips.push("海邊及 1100 高地體感溫度更低，帶備圍巾、冷帽、手套同暖包。");
    } else if (avgTemp < 12) {
      summary = "氣溫偏涼，適合洋蔥式疊穿加防風外套。";
      tips.push("建議長袖上衣／薄毛衣配防風外套、風衣或輕羽絨。");
      tips.push("入夜（如城山跨年倒數）及山區（1100 高地）較凍，記得帶多件保暖衫。");
    } else if (avgTemp < 18) {
      summary = "體感清涼舒適，最適合薄外套配長袖疊穿！";
      tips.push("棉質長袖、衛衣或恤衫外加牛仔褸／卡其風衣即可。");
      tips.push("室內咖啡店暖氣較足，方便脫着最實際。");
    } else if (avgTemp < 24) {
      summary = "溫暖宜人，日間輕便清爽、早晚備一件薄外套。";
      tips.push("短袖或透氣長袖襯衫配輕薄防曬開衫／風衣。");
      tips.push("記得做好防曬，特別係去海灘同戶外庭園。");
    } else {
      summary = "天氣炎熱，著輕薄透氣夏裝並注意補水防曬。";
      tips.push("短袖、短褲或輕盈連身裙，加太陽帽及高係數防曬。");
      tips.push("室內冷氣同車廂溫差大，隨身帶件薄襯衫更安心。");
    }

    if (maxWind >= 25) {
      tips.push(`現時最大風速達 ${Math.round(maxWind)} km/h，濟州海風強勁，強烈建議穿戴連帽防風外套（遮較易吹反）。`);
    } else if (maxWind >= 15) {
      tips.push(`海邊有明顯微風（約 ${Math.round(maxWind)} km/h），影相可留意髮型同帶備防風層。`);
    }

    if (maxRainProb >= 45 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95].includes(jejuCurrent.weather_code)) {
      tips.push("降雨／降雪機會偏高，建議帶防水外套，上 1100 高地前務必查閱交通管制公告。");
    }

    const tempGap = Math.abs(jejuCurrent.temperature_2m - seogwipoCurrent.temperature_2m);
    if (tempGap >= 2.5) {
      tips.push("南北岸（濟州市與西歸浦市）今日溫差較明顯，跨區自駕記得調節衣物。");
    }

    return { summary, tips };
  }

  function renderWeatherUI(data, fromCache = false) {
    if (!data?.jeju || !data?.seogwipo) return;
    const { jeju, seogwipo, updatedAt } = data;

    $("hero-temp").textContent = `${Math.round(jeju.current.temperature_2m)}°C`;

    const updatedLabel = updatedAt
      ? new Date(updatedAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })
      : "";
    $("weather-updated-at").textContent = fromCache
      ? `離線快取資料（${updatedLabel} 更新）`
      : `Open-Meteo 即時資料・${updatedLabel} 更新`;

    const cardsHtml = [CITIES.jeju, CITIES.seogwipo]
      .map((city) => {
        const cur = data[city.key].current;
        const info = getWeatherInfo(cur.weather_code);
        return `
          <div class="city-weather-card is-${city.key}">
            <div class="city-weather-top">
              <div>
                <h3 class="city-name">${city.name}</h3>
                <span class="city-name-en">${city.en}</span>
              </div>
              <div class="city-weather-icon">${weatherSvg(info.icon, 36)}</div>
            </div>
            <div class="city-temp-row">
              <span class="city-temp tabular-nums">${Math.round(cur.temperature_2m)}°</span>
              <div class="city-condition-block">
                <span class="city-condition">${info.label}</span>
                <span class="city-feels tabular-nums">體感 ${Math.round(cur.apparent_temperature)}°C</span>
              </div>
            </div>
            <div class="city-metrics">
              <div class="city-metric-item">
                <span class="city-metric-label">風速</span>
                <span class="city-metric-val tabular-nums">${Math.round(cur.wind_speed_10m)} km/h</span>
              </div>
              <div class="city-metric-item">
                <span class="city-metric-label">濕度</span>
                <span class="city-metric-val tabular-nums">${Math.round(cur.relative_humidity_2m)}%</span>
              </div>
              <div class="city-metric-item">
                <span class="city-metric-label">降雨機率</span>
                <span class="city-metric-val tabular-nums">${data[city.key].daily.precipitation_probability_max[0] ?? 0}%</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
    $("weather-current-grid").innerHTML = cardsHtml;

    const advice = buildClothingAdvice(jeju.current, seogwipo.current, jeju.daily);
    $("advice-summary").textContent = advice.summary;
    $("advice-list").innerHTML = advice.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");

    renderForecastList();
  }

  function renderForecastList() {
    if (!state.weatherData?.[state.forecastCity]) return;
    const daily = state.weatherData[state.forecastCity].daily;
    const weekDays = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

    const minAll = Math.min(...daily.temperature_2m_min);
    const maxAll = Math.max(...daily.temperature_2m_max);
    const span = Math.max(1, maxAll - minAll);

    const rows = daily.time.map((dateStr, i) => {
      const dt = new Date(`${dateStr}T00:00:00`);
      const dayLabel = i === 0 ? "今日" : i === 1 ? "明日" : weekDays[dt.getDay()];
      const mmdd = `${dt.getMonth() + 1}/${dt.getDate()}`;
      const info = getWeatherInfo(daily.weather_code[i]);
      const low = Math.round(daily.temperature_2m_min[i]);
      const high = Math.round(daily.temperature_2m_max[i]);
      const rain = daily.precipitation_probability_max[i] ?? 0;
      const leftPct = ((daily.temperature_2m_min[i] - minAll) / span) * 100;
      const widthPct = Math.max(14, ((daily.temperature_2m_max[i] - daily.temperature_2m_min[i]) / span) * 100);

      return `
        <div class="forecast-row">
          <div class="forecast-day">
            ${dayLabel}
            <span class="forecast-date tabular-nums">${mmdd}</span>
          </div>
          <div class="forecast-icon-wrap">${weatherSvg(info.icon, 22)}</div>
          <div class="forecast-desc-rain">
            <span>${info.label}</span>
            <span class="forecast-rain tabular-nums">降雨 ${rain}%</span>
          </div>
          <div class="forecast-temps">
            <span class="temp-low">${low}°</span>
            <div class="temp-bar" aria-hidden="true">
              <div class="temp-bar-fill" style="left:${leftPct.toFixed(1)}%; width:${Math.min(100 - leftPct, widthPct).toFixed(1)}%"></div>
            </div>
            <span class="temp-high">${high}°</span>
          </div>
        </div>
      `;
    });

    $("forecast-list").innerHTML = rows.join("");
  }

  async function fetchCityWeather(city) {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=Asia%2FSeoul&forecast_days=5`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function loadWeather() {
    const errEl = $("weather-error");
    errEl.hidden = true;
    $("refresh-weather-btn").disabled = true;

    try {
      const [jeju, seogwipo] = await Promise.all([
        fetchCityWeather(CITIES.jeju),
        fetchCityWeather(CITIES.seogwipo),
      ]);
      const payload = { jeju, seogwipo, updatedAt: Date.now() };
      state.weatherData = payload;
      safeWriteJSON(STORAGE_KEYS.weather, payload);
      renderWeatherUI(payload, false);
    } catch {
      const cached = safeReadJSON(STORAGE_KEYS.weather, null);
      if (cached?.jeju && cached?.seogwipo) {
        state.weatherData = cached;
        renderWeatherUI(cached, true);
        $("weather-error-text").textContent = "未能連線至 Open-Meteo，暫時顯示上次快取天氣。";
      } else {
        $("weather-error-text").textContent = "無法取得即時天氣，請檢查網絡連線後再試。";
      }
      errEl.hidden = false;
    } finally {
      $("refresh-weather-btn").disabled = false;
    }
  }

  function initWeatherEvents() {
    $("refresh-weather-btn").addEventListener("click", () => {
      loadWeather();
      showToast("正在更新濟州即時天氣...");
    });
    $("weather-retry-btn").addEventListener("click", loadWeather);

    document.querySelectorAll(".seg-btn[data-city]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.forecastCity = btn.dataset.city;
        document.querySelectorAll(".seg-btn[data-city]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.city === state.forecastCity);
        });
        renderForecastList();
      });
    });
  }

  // ================= CURRENCY CONVERTER =================
  function loadRate() {
    const saved = safeReadJSON(STORAGE_KEYS.rate, null);
    if (saved && typeof saved.rate === "number" && saved.rate > 0) {
      state.krwToHkd = saved.rate;
      state.rateSource = saved.source || "自訂匯率";
    }
    syncRateUI();
  }

  function syncRateUI() {
    const per1000 = state.krwToHkd * 1000;
    const hkdToKrw = 1 / state.krwToHkd;
    $("rate-source-text").textContent = `${state.rateSource}：1 HKD ≈ ${hkdToKrw.toFixed(1)} KRW`;
    $("input-custom-rate").value = per1000.toFixed(2);
  }

  function updateFromKrw(valStr) {
    const num = parseFloat(valStr);
    if (!Number.isFinite(num) || valStr === "") {
      $("input-hkd").value = "";
      return;
    }
    $("input-hkd").value = (num * state.krwToHkd).toFixed(2);
  }

  function updateFromHkd(valStr) {
    const num = parseFloat(valStr);
    if (!Number.isFinite(num) || valStr === "") {
      $("input-krw").value = "";
      return;
    }
    $("input-krw").value = Math.round(num / state.krwToHkd);
  }

  async function fetchLiveExchangeRate(showMsg = false) {
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/KRW");
      if (!res.ok) throw new Error("Rate API error");
      const json = await res.json();
      const hkd = json?.rates?.HKD;
      if (typeof hkd === "number" && hkd > 0) {
        state.krwToHkd = hkd;
        state.rateSource = "即時參考匯率";
        safeWriteJSON(STORAGE_KEYS.rate, { rate: hkd, source: state.rateSource, updatedAt: Date.now() });
        syncRateUI();
        if ($("input-krw").value) updateFromKrw($("input-krw").value);
        if (showMsg) showToast("已更新最新 KRW/HKD 參考匯率！");
      }
    } catch {
      if (showMsg) showToast("未能取得即時匯率，可手動輸入自訂匯率");
    }
  }

  function initConverterEvents() {
    loadRate();
    $("input-krw").value = "10000";
    updateFromKrw("10000");

    $("input-krw").addEventListener("input", (e) => updateFromKrw(e.target.value));
    $("input-hkd").addEventListener("input", (e) => updateFromHkd(e.target.value));

    document.querySelectorAll(".chip-btn[data-krw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("input-krw").value = btn.dataset.krw;
        updateFromKrw(btn.dataset.krw);
      });
    });

    $("clear-currency-btn").addEventListener("click", () => {
      $("input-krw").value = "";
      $("input-hkd").value = "";
      $("input-krw").focus();
    });

    $("apply-rate-btn").addEventListener("click", () => {
      const per1000 = parseFloat($("input-custom-rate").value);
      if (!Number.isFinite(per1000) || per1000 <= 0) {
        showToast("請輸入有效嘅匯率數值");
        return;
      }
      state.krwToHkd = per1000 / 1000;
      state.rateSource = "自訂匯率";
      safeWriteJSON(STORAGE_KEYS.rate, { rate: state.krwToHkd, source: state.rateSource });
      syncRateUI();
      if ($("input-krw").value) updateFromKrw($("input-krw").value);
      showToast(`已套用匯率：₩1,000 = HK$${per1000.toFixed(2)}`);
    });

    $("refresh-rate-btn").addEventListener("click", () => fetchLiveExchangeRate(true));
  }

  // ================= PACKING CHECKLIST =================
  const CATEGORY_ORDER = ["證件與自駕", "電子設備", "衣物配件", "護膚與藥品", "其他必備"];

  function loadChecklist() {
    const saved = safeReadJSON(STORAGE_KEYS.checklist, null);
    if (Array.isArray(saved)) {
      state.checklist = saved;
    } else {
      state.checklist = DEFAULT_CHECKLIST.map((item) => ({ ...item }));
    }
  }

  function saveChecklist() {
    safeWriteJSON(STORAGE_KEYS.checklist, state.checklist);
  }

  function renderChecklist() {
    const total = state.checklist.length;
    const done = state.checklist.filter((x) => x.done).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    $("checklist-stats").textContent = `已完成 ${done} / ${total} 項`;
    $("checklist-percent").textContent = `${pct}%`;
    $("checklist-progress-fill").style.width = `${pct}%`;

    const filtered = state.checklist.filter((item) => {
      if (state.checklistFilter === "todo") return !item.done;
      if (state.checklistFilter === "done") return item.done;
      return true;
    });

    const container = $("checklist-container");
    if (filtered.length === 0) {
      container.innerHTML = `<p class="card-meta" style="text-align:center; padding:18px 0;">呢個分類暫時冇項目 🎉</p>`;
      return;
    }

    const grouped = new Map();
    CATEGORY_ORDER.forEach((cat) => grouped.set(cat, []));
    filtered.forEach((item) => {
      const cat = grouped.has(item.category) ? item.category : "其他必備";
      grouped.get(cat).push(item);
    });

    const html = [];
    grouped.forEach((items, cat) => {
      if (items.length === 0) return;
      html.push(`
        <div class="checklist-group">
          <h4 class="checklist-group-title">${escapeHtml(cat)}（${items.filter((i) => i.done).length}/${items.length}）</h4>
          <div class="checklist-items">
            ${items
              .map(
                (item) => `
                  <div class="check-item ${item.done ? "is-done" : ""}">
                    <label class="check-label">
                      <input type="checkbox" class="check-input" data-toggle-id="${escapeHtml(item.id)}" ${item.done ? "checked" : ""} />
                      <span class="check-text">${escapeHtml(item.text)}</span>
                    </label>
                    <button type="button" class="check-delete-btn" data-del-check="${escapeHtml(item.id)}" aria-label="刪除項目 ${escapeHtml(item.text)}">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                `
              )
              .join("")}
          </div>
        </div>
      `);
    });

    container.innerHTML = html.join("");

    container.querySelectorAll("[data-toggle-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const target = state.checklist.find((x) => x.id === cb.dataset.toggleId);
        if (!target) return;
        target.done = cb.checked;
        saveChecklist();
        renderChecklist();
      });
    });

    container.querySelectorAll("[data-del-check]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.checklist = state.checklist.filter((x) => x.id !== btn.dataset.delCheck);
        saveChecklist();
        renderChecklist();
        showToast("已移除項目");
      });
    });
  }

  function initChecklistEvents() {
    loadChecklist();
    renderChecklist();

    $("add-checklist-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("new-checklist-text").value.trim();
      const category = $("new-checklist-category").value;
      if (!text) return;
      state.checklist.unshift({
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        text,
        category,
        done: false,
      });
      $("new-checklist-text").value = "";
      saveChecklist();
      renderChecklist();
      showToast("已加入執喼清單！");
    });

    document.querySelectorAll(".filter-pill[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.checklistFilter = btn.dataset.filter;
        document.querySelectorAll(".filter-pill[data-filter]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.filter === state.checklistFilter);
        });
        renderChecklist();
      });
    });

    $("uncheck-all-btn").addEventListener("click", () => {
      if (!confirm("確定取消所有已剔選項目？")) return;
      state.checklist.forEach((x) => {
        x.done = false;
      });
      saveChecklist();
      renderChecklist();
      showToast("已重設剔選狀態");
    });

    $("reset-checklist-btn").addEventListener("click", () => {
      if (!confirm("確定將執喼清單重設為預設項目？自訂項目將會清除。")) return;
      state.checklist = DEFAULT_CHECKLIST.map((item) => ({ ...item }));
      saveChecklist();
      renderChecklist();
      showToast("已重設預設執喼清單");
    });
  }

  // ================= BOOTSTRAP =================
  function init() {
    initSnowfall();
    initTabs();
    loadItineraryFromStorageOrHash();
    renderDayStrip();
    renderItineraryList();
    renderOverviewPendingMeals();
    initItineraryEvents();
    initWeatherEvents();
    initConverterEvents();
    initChecklistEvents();

    loadWeather();
    if (!safeReadJSON(STORAGE_KEYS.rate, null)) {
      fetchLiveExchangeRate(false);
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $("item-modal").hidden = true;
        $("share-modal").hidden = true;
      }
    });
  }

  init();
})();
