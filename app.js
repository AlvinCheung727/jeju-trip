/* =========================================================
   Jeju Island Travel Companion — Main Application Logic
   Storage: localStorage (itinerary, checklist, rate, weather cache)
   APIs: Open-Meteo (free, no key), open.er-api.com (optional live rate)
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    itinerary: "jeju_trip_itinerary_v1",
    checklist: "jeju_trip_checklist_v1",
    rate: "jeju_trip_krw_to_hkd_v1",
    weather: "jeju_trip_weather_cache_v1",
  };

  const DAY_META = {
    1: { area: "濟州・涯月", title: "Day 1｜西北海岸咖啡與日落", sub: "機場取車 → 東門市場 → 涯月邑 → 挾才" },
    2: { area: "城山・牛島", title: "Day 2｜東部奇景與牛島慢遊", sub: "城山日出峰 → 廣峙其 → 牛島 → 涉地可支" },
    3: { area: "山林・西歸浦", title: "Day 3｜高原火山口與南部市場", sub: "山君不離 → 正房瀑布 → 西歸浦偶來市場" },
    4: { area: "中文・西南", title: "Day 4｜火山海岸與綠茶園", sub: "柱狀節理帶 → 天帝淵 → 雪綠茶園 → 山茶花之丘" },
    5: { area: "藝文・回程", title: "Day 5｜光影展館與市區手信", sub: "Arte Museum → 觀德亭 → 還車返航" },
  };

  const DEFAULT_ITINERARY = [
    // Day 1
    {
      id: "d1-1",
      day: 1,
      time: "10:00",
      name: "濟州國際機場取車",
      category: "交通",
      address: "제주특별자치도 제주시 공항로 2",
      note: "記住帶齊護照、香港車牌、國際駕駛執照及預約信用卡。取車前拍低車身一圈作記錄。",
    },
    {
      id: "d1-2",
      day: 1,
      time: "11:15",
      name: "東門傳統市場（午餐＆手信）",
      category: "美食",
      address: "제주특별자치도 제주시 관덕로14길 20",
      note: "必試黑豬肉卷、柑橘大福、濟州紫菜包飯。新鮮柑橘唔好帶返香港，加工果乾／朱古力就可以寄艙。",
    },
    {
      id: "d1-3",
      day: 1,
      time: "13:15",
      name: "龍頭岩",
      category: "景點",
      address: "제주특별자치도 제주시 용두암길 15",
      note: "離機場約 15 分鐘車程，係火山熔岩形成嘅經典海蝕岩，海岸風大記得帶外套。",
    },
    {
      id: "d1-4",
      day: 1,
      time: "15:00",
      name: "涯月邑 Bomnal 海岸咖啡店（봄날카페）",
      category: "咖啡店",
      address: "제주특별자치도 제주시 애월읍 애월로1길 25",
      note: "面向透明海景超好影！低消每人一杯飲品，可順便行旁邊嘅漢潭海岸散步路，泊車位有限建議行遠少少。",
    },
    {
      id: "d1-5",
      day: 1,
      time: "17:15",
      name: "挾才海水浴場日落",
      category: "景點",
      address: "제주특별자치도 제주시 한림읍 한림로 329-10",
      note: "濟州西部最著名白沙灘，遠望飛揚島配黃昏日落非常治癒，附近有唔少海景海鮮拉麵店。",
    },
    // Day 2
    {
      id: "d2-1",
      day: 2,
      time: "08:30",
      name: "城山日出峰",
      category: "景點",
      address: "제주특별자치도 서귀포시 성산읍 일주동로 4280",
      note: "世界自然遺產！建議著好行嘅波鞋，免費路線可睇海女表演區同海岸線，付費路線約 20-30 分鐘攻頂。",
    },
    {
      id: "d2-2",
      day: 2,
      time: "11:00",
      name: "廣峙其海邊（광치기해변）",
      category: "景點",
      address: "제주특별자치도 서귀포시 성산읍 고성리 224-33",
      note: "退潮時影城山日出峰全景同綠色苔蘚岩石嘅最佳位置，離日出峰只需 5 分鐘車程。",
    },
    {
      id: "d2-3",
      day: 2,
      time: "12:30",
      name: "牛島環島遊（城山港乘船）",
      category: "景點",
      address: "제주특별자치도 제주시 우도면 연평리 산18-2",
      note: "於城山港碼頭買來回船票，需填寫乗船申報書並出示護照。上島必食牛島花生雪糕同海女海鮮麵！",
    },
    {
      id: "d2-4",
      day: 2,
      time: "16:30",
      name: "涉地可支（섭지코지）",
      category: "景點",
      address: "제주특별자치도 서귀포시 성산읍 섭지코지로 262",
      note: "遼闊草原配黑色玄武岩燈塔海岸線，亦係多套經典韓劇取景地，黃昏影相極靚。",
    },
    // Day 3
    {
      id: "d3-1",
      day: 3,
      time: "09:30",
      name: "山君不離（산굼부리）",
      category: "景點",
      address: "제주특별자치도 제주시 조천읍 비자림로 768",
      note: "稀罕平地火山口，秋冬滿山芒草超浪漫。步道平緩易行，預計停留約 1 至 1.5 小時。",
    },
    {
      id: "d3-2",
      day: 3,
      time: "11:45",
      name: "Aqua Planet 附近海景午餐 / 城邑休憩",
      category: "美食",
      address: "제주특별자치도 서귀포시 성산읍 섭지코지로 95",
      note: "可按天氣彈性決定：晴天順路南下西歸浦；落雨嘅話就可以入 Aqua Planet 室內水族館。",
    },
    {
      id: "d3-3",
      day: 3,
      time: "14:45",
      name: "正房瀑布（정방폭포）",
      category: "景點",
      address: "제주특별자치도 서귀포시 칠십리로214번길 37",
      note: "亞洲少數直接落入大海嘅瀑布！落樓梯少少陡，著防滑鞋行會安全啲。",
    },
    {
      id: "d3-4",
      day: 3,
      time: "17:00",
      name: "西歸浦每日偶來市場（서귀포매일올레시장）",
      category: "購物",
      address: "제주특별자치도 서귀포시 중앙로62번길 18",
      note: "南部最大傳統市場，有蓋步行街唔怕落雨！推薦橘子果汁、蒜香麵包、即燒龍蝦芝士同烤肉串。",
    },
    // Day 4
    {
      id: "d4-1",
      day: 4,
      time: "09:30",
      name: "大浦海岸柱狀節理帶",
      category: "景點",
      address: "제주특별자치도 서귀포시 이어도로 36-30",
      note: "壯觀嘅六角形黑色玄武岩柱，海浪拍打時好震撼，泊車方便。",
    },
    {
      id: "d4-2",
      day: 4,
      time: "11:15",
      name: "天帝淵瀑布（천제연폭포）",
      category: "景點",
      address: "제주특별자치도 서귀포시 천제연로 132",
      note: "三段式翡翠色瀑布，可順道行埋白色仙臨橋俯瞰整個溪谷景色。",
    },
    {
      id: "d4-3",
      day: 4,
      time: "14:00",
      name: "O'sulloc 雪綠茶博物館（오설록 티 뮤지엄）",
      category: "咖啡店",
      address: "제주특별자치도 서귀포시 안덕면 신화역사로 15",
      note: "必試綠茶雪糕、綠茶蛋捲同買茶葉手信；行出對面馬路就係一大片免費綠茶田打卡位。",
    },
    {
      id: "d4-4",
      day: 4,
      time: "16:00",
      name: "山茶花之丘（Camellia Hill）",
      category: "景點",
      address: "제주특별자치도 서귀포시 안덕면 병악로 166",
      note: "冬季山茶花、春夏繡球花都非常靚，園內亦有好多打卡位同溫室咖啡館。",
    },
    // Day 5
    {
      id: "d5-1",
      day: 5,
      time: "10:00",
      name: "Arte Museum Jeju（光影美術館）",
      category: "景點",
      address: "제주특별자치도 제주시 애월읍 어림비로 478",
      note: "全室內沉浸式數碼光影藝術館，超適合最後一日輕鬆影相避風雨，建議預留約 1.5 小時。",
    },
    {
      id: "d5-2",
      day: 5,
      time: "12:45",
      name: "觀德亭＆市區咖啡手信時間",
      category: "購物",
      address: "제주특별자치도 제주시 관덕로 19",
      note: "行下舊濟州市區、買埋最後嘅濟州柑橘朱古力同護膚品，順路去入滿油準備還車。",
    },
    {
      id: "d5-3",
      day: 5,
      time: "15:00",
      name: "濟州國際機場還車＆登機",
      category: "交通",
      address: "제주특별자치도 제주시 공항로 2",
      note: "建議起飛前最少 2.5–3 小時到達租車公司還車，再坐穿梭巴士去機場辦理登機手續。",
    },
  ];

  const DEFAULT_CHECKLIST = [
    { id: "c1", text: "護照（有效期 6 個月以上）", category: "證件與自駕", done: false },
    { id: "c2", text: "國際駕駛執照（IDP）", category: "證件與自駕", done: false },
    { id: "c3", text: "香港正式駕駛執照正本", category: "證件與自駕", done: false },
    { id: "c4", text: "實體信用卡（租車按金＆韓國消費）", category: "證件與自駕", done: false },
    { id: "c5", text: "韓國 eSIM / SIM 卡或 Wi-Fi 蛋", category: "電子設備", done: false },
    { id: "c6", text: "韓國兩腳圓形插頭（Type C / F）", category: "電子設備", done: false },
    { id: "c7", text: "車載手機架＆充電線（睇 Naver Map 必備）", category: "電子設備", done: false },
    { id: "c8", text: "流動電源（尿袋）— 記得跟身寄艙唔准放", category: "電子設備", done: false },
    { id: "c9", text: "防風外套（濟州海風好勁）", category: "衣物配件", done: false },
    { id: "c10", text: "好行嘅波鞋／防滑行山鞋", category: "衣物配件", done: false },
    { id: "c11", text: "疊穿長袖衫、保暖衣物及襪", category: "衣物配件", done: false },
    { id: "c12", text: "輕便雨褸或折疊傘", category: "衣物配件", done: false },
    { id: "c13", text: "保濕潤唇膏、護手霜與面霜", category: "護膚與藥品", done: false },
    { id: "c14", text: "個人常備藥（感冒、腸胃、止痛、膠布）", category: "護膚與藥品", done: false },
    { id: "c15", text: "防曬霜同太陽眼鏡", category: "護膚與藥品", done: false },
    { id: "c16", text: "預先裝好 Naver Map、Kakao T、Papago", category: "其他必備", done: false },
    { id: "c17", text: "少量韓圜現金（傳統市場小食檔好用）", category: "其他必備", done: false },
    { id: "c18", text: "環保摺疊袋（買手信同超市好用）", category: "其他必備", done: false },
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

  // ================= ITINERARY =================
  function loadItineraryFromStorageOrHash() {
    // Check URL hash first (for shared links between user & Karpik)
    const hash = window.location.hash || "";
    const match = hash.match(/trip=([A-Za-z0-9_-]+)/);
    if (match) {
      try {
        const imported = decodeShareData(match[1]);
        if (Array.isArray(imported) && imported.length > 0 && imported[0].name) {
          state.itinerary = imported;
          safeWriteJSON(STORAGE_KEYS.itinerary, state.itinerary);
          // Clean URL hash gently so refreshing later keeps local edits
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
      state.itinerary = DEFAULT_ITINERARY.map((item) => ({ ...item }));
    }
  }

  function saveItinerary() {
    safeWriteJSON(STORAGE_KEYS.itinerary, state.itinerary);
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
          <article class="stop-card" data-item-id="${escapeHtml(item.id)}">
            <div class="stop-top">
              <div class="stop-meta-left">
                <span class="stop-time">${escapeHtml(item.time)}</span>
                <span class="stop-category" data-cat="${escapeHtml(item.category)}">${escapeHtml(item.category)}</span>
              </div>
              <button type="button" class="stop-edit-btn" data-edit-id="${escapeHtml(item.id)}">編輯</button>
            </div>
            <h4 class="stop-name">${escapeHtml(item.name)}</h4>
            ${addressBlock}
            ${noteBlock}
          </article>
        `;
      })
      .join("");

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
          state.itinerary[idx] = { id, day, time, name, category, address, note };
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
      closeItemModal();
      showToast("已刪除行程");
    });

    $("reset-itinerary-btn").addEventListener("click", () => {
      if (!confirm("確定將行程表重設為預設嘅 5 日示範行程？現有修改將會覆蓋。")) return;
      state.itinerary = DEFAULT_ITINERARY.map((item) => ({ ...item }));
      saveItinerary();
      renderDayStrip();
      renderItineraryList();
      showToast("已重設為預設示範行程");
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
      tips.push("海邊體感溫度更低，可帶備圍巾、冷帽同保暖手套。");
    } else if (avgTemp < 12) {
      summary = "氣溫偏涼，適合洋蔥式疊穿加防風外套。";
      tips.push("建議長袖上衣／薄毛衣配防風外套、風衣或輕羽絨。");
      tips.push("入夜及山區（如山君不離）較凍，記得帶多件保暖衫。");
    } else if (avgTemp < 18) {
      summary = "體感清涼舒適，最適合薄外套配長袖疊穿！";
      tips.push("棉質長袖、衛衣或恤衫外加牛仔褸／卡其風衣即可。");
      tips.push("行山或行城山日出峰時可能微熱，方便脫着最實際。");
    } else if (avgTemp < 24) {
      summary = "溫暖宜人，日間輕便清爽、早晚備一件薄外套。";
      tips.push("短袖或透氣長袖襯衫配輕薄防曬開衫／風衣。");
      tips.push("記得做好防曬，特別係去海灘同牛島踩單車。");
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
      tips.push("降雨機會偏高，建議帶防水外套或雨衣，並將室內景點（如 Arte Museum）作備案。");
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

    // Update hero quick chip
    $("hero-temp").textContent = `${Math.round(jeju.current.temperature_2m)}°C`;

    const updatedLabel = updatedAt
      ? new Date(updatedAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })
      : "";
    $("weather-updated-at").textContent = fromCache
      ? `離線快取資料（${updatedLabel} 更新）`
      : `Open-Meteo 即時資料・${updatedLabel} 更新`;

    // Render current cards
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

    // Render clothing advice
    const advice = buildClothingAdvice(jeju.current, seogwipo.current, jeju.daily);
    $("advice-summary").textContent = advice.summary;
    $("advice-list").innerHTML = advice.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");

    // Render 5-day forecast for selected city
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
    initTabs();
    loadItineraryFromStorageOrHash();
    renderDayStrip();
    renderItineraryList();
    initItineraryEvents();
    initWeatherEvents();
    initConverterEvents();
    initChecklistEvents();

    // Load live weather (and exchange rate silently on first visit if not customized)
    loadWeather();
    if (!safeReadJSON(STORAGE_KEYS.rate, null)) {
      fetchLiveExchangeRate(false);
    }

    // Close modals with Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $("item-modal").hidden = true;
        $("share-modal").hidden = true;
      }
    });
  }

  init();
})();
