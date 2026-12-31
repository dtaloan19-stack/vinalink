/**
 * ============================================================================
 * CẤU HÌNH NHANH — VINALINK WELLNESS HUB
 * Cập nhật Hotline / Zalo & Google Sheet Webhook tại đây trước khi chạy quảng cáo
 * ============================================================================
 */
const SITE_CONFIG = {
  brandName: "VINALINK WELLNESS",
  // Điền số điện thoại thật khi cần mở nút gọi/Zalo trực tiếp (VD: "0912.345.678" & "0912345678")
  // Để trống "" sẽ tự dẫn mượt về Form đăng ký ngay trên trang
  hotlineDisplay: "",
  hotlineRaw: "",
  zaloPhone: "",
  // Dán URL Google Apps Script Web App để tự động đẩy dữ liệu Form về Google Sheets
  googleSheetWebhookUrl: "",
};

document.addEventListener("DOMContentLoaded", () => {
  applySiteConfig();
  initScrollProgressAndHeader();
  initScrollReveal();
  initMethodSteps();
  initProductTabs();
  initInterestSelectors();
  initCommissionCalculator();
  initFaqAccordion();
  initLeadForms();
});

/* 1. Đồng bộ Hotline / Zalo từ SITE_CONFIG */
function applySiteConfig() {
  if (SITE_CONFIG.hotlineDisplay && SITE_CONFIG.hotlineRaw) {
    document.querySelectorAll("[data-hotline-text]").forEach((el) => {
      el.textContent = SITE_CONFIG.hotlineDisplay;
    });
    document.querySelectorAll("[data-hotline-link]").forEach((el) => {
      el.setAttribute("href", `tel:${SITE_CONFIG.hotlineRaw}`);
    });
  }

  if (SITE_CONFIG.zaloPhone) {
    document.querySelectorAll("[data-zalo-link]").forEach((el) => {
      el.setAttribute("href", `https://zalo.me/${SITE_CONFIG.zaloPhone}`);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });
    const successBtn = document.getElementById("successZaloBtn");
    if (successBtn) {
      successBtn.textContent = "Mở Zalo nhận tài liệu ngay";
    }
  }
}

/* 2. Thanh tiến độ đọc trang & Header mờ kính */
function initScrollProgressAndHeader() {
  const bar = document.getElementById("scrollProgress");
  const header = document.getElementById("siteHeader");

  const onScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (bar && docHeight > 0) {
      bar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 18);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* 3. Scroll Reveal mượt mà */
function initScrollReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

/* 4. Tương tác 4 bước Thanh - Điều - Bổ - Phòng */
function initMethodSteps() {
  const cards = document.querySelectorAll(".step-card");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((c) => c.classList.remove("is-active"));
      card.classList.add("is-active");
    });
  });
}

/* 5. Tabs 4 nhóm sản phẩm */
function initProductTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  if (!buttons.length || !panels.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        const active = panel.dataset.panel === target;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
    });
  });
}

/* 6. Bấm nút chọn gói / nội dung -> tự điền sẵn vào Form đầu trang */
function initInterestSelectors() {
  const triggers = document.querySelectorAll("[data-select-interest]");
  const heroSelect = document.getElementById("heroInterest");
  const heroName = document.getElementById("heroName");
  if (!triggers.length || !heroSelect) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.selectInterest;
      if (val) {
        for (const opt of heroSelect.options) {
          if (opt.value === val) {
            heroSelect.value = val;
            break;
          }
        }
      }
      setTimeout(() => {
        if (heroName) heroName.focus({ preventScroll: true });
      }, 420);
      showToast("Đã chọn sẵn nội dung quan tâm trong form đăng ký.");
    });
  });
}

/* 7. Công cụ Mô phỏng Hoa hồng & Danh hiệu Vinalink (Chuẩn KHTT 12.6.2026) */
function initCommissionCalculator() {
  const tierButtons = document.querySelectorAll("#calcTierControl .seg-btn");
  const presetButtons = document.querySelectorAll(".preset-btn");
  const f1Range = document.getElementById("f1GoldRange");
  const leftRange = document.getElementById("leftGoldRange");
  const rightRange = document.getElementById("rightGoldRange");

  if (!f1Range || !leftRange || !rightRange) return;

  let currentTier = "gold";

  const TIER_CONFIG = {
    bronze: {
      directPerF1Gold: 1000, // 1.000 CV
      qualify80: 5000,
      qualify240: 10000,
      qualify550: 25000,
    },
    silver: {
      directPerF1Gold: 1000,
      qualify80: 10000,
      qualify240: 15000,
      qualify550: 30000,
    },
    gold: {
      directPerF1Gold: 2000, // 2.000 CV
      qualify80: 10000,
      qualify240: 22000,
      qualify550: 38000,
    },
  };

  const fmtVnd = (cv) => `${(cv * 1000).toLocaleString("vi-VN")} đ`;
  const fmtNum = (n) => n.toLocaleString("vi-VN");

  function computeAndRender() {
    const f1Count = Number(f1Range.value);
    const leftGold = Number(leftRange.value);
    const rightGold = Number(rightRange.value);

    const leftCV = leftGold * 10000;
    const rightCV = rightGold * 10000;
    const weakCV = Math.min(leftCV, rightCV);

    document.getElementById("f1GoldVal").textContent = `${f1Count} F1`;
    document.getElementById("leftGoldVal").textContent = `${leftGold} Vàng (${fmtNum(leftCV)} CV)`;
    document.getElementById("rightGoldVal").textContent = `${rightGold} Vàng (${fmtNum(rightCV)} CV)`;

    const cfg = TIER_CONFIG[currentTier];

    // 1. Hoa hồng bảo trợ trực tiếp (Direct Bonus)
    const directCV = f1Count * cfg.directPerF1Gold;

    // 2. Xác định Danh hiệu & Năng động tháng (tích lũy nhánh yếu)
    let rankLabel = "NPP chưa danh hiệu";
    let activeReq = "300 CV";
    let nextLabel = "Tiến độ tới Manager (80.000 CV)";
    let nextTarget = 80000;

    if (weakCV >= 550000) {
      rankLabel = "Director — Giám đốc bán hàng";
      activeReq = "500 CV";
      nextLabel = "Tiến độ tới Ruby (1.100.000 CV)";
      nextTarget = 1100000;
    } else if (weakCV >= 240000) {
      rankLabel = "Senior Manager — Lãnh đạo bán hàng";
      activeReq = "500 CV";
      nextLabel = "Tiến độ tới Director (550.000 CV)";
      nextTarget = 550000;
    } else if (weakCV >= 80000) {
      rankLabel = "Manager — Quản lý bán hàng";
      activeReq = "500 CV";
      nextLabel = "Tiến độ tới Senior Manager (240.000 CV)";
      nextTarget = 240000;
    }

    // 3. Hoa hồng Nhóm tích lũy theo chu kỳ chuẩn KHTT 12.6.2026
    // Trước mốc 550.000 CV: 300 CV / chu kỳ 3.000 CV nhánh yếu
    // Phần vượt mốc Director (sau 550.000 CV): 560 CV / chu kỳ 7.000 CV nhánh yếu
    let teamCV = 0;
    let cycleText = "";
    let carryLeft = 0;
    let carryRight = 0;

    if (weakCV <= 550000) {
      const cycles = Math.floor(weakCV / 3000);
      teamCV = cycles * 300;
      const used = cycles * 3000;
      carryLeft = leftCV - used;
      carryRight = rightCV - used;
      cycleText = `${cycles} chu kỳ × 300 CV + Bảo trợ + Thưởng duy trì Qualify`;
    } else {
      const preDirectorCycles = Math.floor(550000 / 3000); // 183 chu kỳ
      const extraWeak = weakCV - 550000;
      const postDirectorCycles = Math.floor(extraWeak / 7000);
      teamCV = preDirectorCycles * 300 + postDirectorCycles * 560;
      carryLeft = Math.max(0, leftCV - weakCV);
      carryRight = Math.max(0, rightCV - weakCV);
      cycleText = `${preDirectorCycles} chu kỳ đầu (×300 CV) + ${postDirectorCycles} chu kỳ Director+ (×560 CV)`;
    }

    // 4. Thưởng duy trì doanh số (Qualify Volume Bonus — cộng dồn 80k / 240k / 550k)
    let qualifyCV = 0;
    if (weakCV >= 80000) qualifyCV += cfg.qualify80;
    if (weakCV >= 240000) qualifyCV += cfg.qualify240;
    if (weakCV >= 550000) qualifyCV += cfg.qualify550;

    const totalCV = directCV + teamCV + qualifyCV;
    const pct = Math.min(100, Math.round((weakCV / nextTarget) * 100));

    document.getElementById("calcRankName").textContent = rankLabel;
    document.getElementById("calcActiveReq").textContent = activeReq;
    document.getElementById("calcTotalVnd").textContent = fmtVnd(totalCV);
    document.getElementById("calcCycleDetail").textContent = cycleText;
    document.getElementById("calcDirectVnd").textContent = fmtVnd(directCV);
    document.getElementById("calcTeamVnd").textContent = fmtVnd(teamCV);
    document.getElementById("calcQualifyVnd").textContent = fmtVnd(qualifyCV);
    document.getElementById("calcCarryover").textContent = `${fmtNum(weakCV)} CV • Dư Trái ${fmtNum(carryLeft)} / Phải ${fmtNum(carryRight)} CV`;
    document.getElementById("calcNextMilestoneLabel").textContent = nextLabel;
    document.getElementById("calcNextMilestonePct").textContent = `${pct}%`;
    document.getElementById("calcProgressFill").style.width = `${pct}%`;
  }

  tierButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTier = btn.dataset.tier || "gold";
      tierButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      computeAndRender();
    });
  });

  const PRESETS = {
    manager: { tier: "gold", f1: 2, left: 8, right: 8 },
    senior: { tier: "gold", f1: 2, left: 24, right: 24 },
    director: { tier: "gold", f1: 2, left: 55, right: 55 },
  };

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS[btn.dataset.preset];
      if (!p) return;
      presetButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      currentTier = p.tier;
      tierButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.tier === currentTier));
      f1Range.value = String(p.f1);
      leftRange.value = String(p.left);
      rightRange.value = String(p.right);
      computeAndRender();
    });
  });

  [f1Range, leftRange, rightRange].forEach((input) => {
    input.addEventListener("input", () => {
      presetButtons.forEach((b) => b.classList.remove("is-active"));
      computeAndRender();
    });
  });

  computeAndRender();
}

/* 8. FAQ Accordion + Tìm kiếm nhanh + Lọc nhóm + Copy tin nhắn gửi Zalo */
function initFaqAccordion() {
  const items = Array.from(document.querySelectorAll(".faq-item"));
  if (!items.length) return;

  items.forEach((item) => {
    const q = item.querySelector(".faq-q");
    if (!q) return;
    q.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      items.forEach((other) => {
        other.classList.remove("is-open");
        const oq = other.querySelector(".faq-q");
        if (oq) oq.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Lọc theo nhóm & Tìm kiếm tiếng Việt (không phân biệt dấu)
  const filterBtns = document.querySelectorAll(".faq-filter-btn");
  const searchInput = document.getElementById("faqSearchInput");
  const emptyMsg = document.getElementById("faqEmpty");
  let activeCat = "all";

  const normalizeVi = (str) =>
    (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .trim();

  function applyFaqFilters() {
    const q = normalizeVi(searchInput ? searchInput.value : "");
    let visibleCount = 0;

    items.forEach((item) => {
      const cat = item.dataset.faqCat || "all";
      const matchCat = activeCat === "all" || cat === activeCat;
      const haystack = normalizeVi((item.dataset.faqKeywords || "") + " " + item.textContent);
      const matchQuery = !q || haystack.includes(q);
      const show = matchCat && matchQuery;
      item.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyMsg) {
      emptyMsg.hidden = visibleCount > 0;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.faqFilter || "all";
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      applyFaqFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFaqFilters);
  }

  // Nút Copy tin nhắn gửi Zalo cho Loan tư vấn nhanh
  const copyBtns = document.querySelectorAll("[data-copy-zalo]");
  copyBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-zalo") || "";
      if (!text) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) {}
      }

      if (!copied) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand("copy");
        } catch (_) {}
        document.body.removeChild(ta);
      }

      if (copied) {
        const label = btn.querySelector("span");
        const prevText = label ? label.textContent : "";
        btn.classList.add("is-copied");
        if (label) label.textContent = "Đã copy — Dán vào Zalo ngay!";
        showToast("Đã copy mẫu tin nhắn tư vấn — bạn dán gửi khách qua Zalo ngay nhé!");
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (label && prevText) label.textContent = prevText;
        }, 2600);
      } else {
        showToast("Không tự copy được, vui lòng thử lại trên trình duyệt.");
      }
    });
  });
}

/* 9. Form Đăng Ký (Validate + LocalStorage Backup + Google Sheets Webhook) */
function initLeadForms() {
  const forms = document.querySelectorAll("[data-lead-form]");
  if (!forms.length) return;

  forms.forEach((form) => {
    const card = form.parentElement;
    const successBox = card.querySelector(".form-success");
    const resetBtn = successBox ? successBox.querySelector("[data-reset-form]") : null;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = form.querySelector('[name="name"]');
      const phoneEl = form.querySelector('[name="phone"]');
      const interestEl = form.querySelector('[name="interest"]');
      const noteEl = form.querySelector('[name="note"]');

      const name = (nameEl?.value || "").trim();
      const phoneRaw = (phoneEl?.value || "").replace(/\s+|\.|-/g, "");
      const interest = interestEl?.value || "";
      const note = (noteEl?.value || "").trim();

      let valid = true;
      [nameEl, phoneEl].forEach((el) => el && el.classList.remove("is-error"));

      if (name.length < 2) {
        nameEl?.classList.add("is-error");
        valid = false;
      }
      if (!/^(0|\+84)[0-9]{8,10}$/.test(phoneRaw)) {
        phoneEl?.classList.add("is-error");
        valid = false;
      }

      if (!valid) {
        showToast("Vui lòng nhập đầy đủ Họ tên và Số điện thoại Zalo hợp lệ.");
        return;
      }

      const payload = {
        brand: SITE_CONFIG.brandName,
        name,
        phone: phoneRaw,
        interest,
        note,
        submittedAt: new Date().toISOString(),
        sourceUrl: window.location.href,
      };

      // Lưu dự phòng localStorage
      try {
        const prev = JSON.parse(localStorage.getItem("vinalink_leads") || "[]");
        prev.push(payload);
        localStorage.setItem("vinalink_leads", JSON.stringify(prev.slice(-30)));
      } catch (_) {}

      // Gửi Google Sheets nếu đã cấu hình webhook
      if (SITE_CONFIG.googleSheetWebhookUrl) {
        try {
          await fetch(SITE_CONFIG.googleSheetWebhookUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
        } catch (_) {}
      }

      form.hidden = true;
      if (successBox) {
        const msg = successBox.querySelector("p");
        if (msg) {
          msg.textContent = `Chào ${name}, yêu cầu "${interest}" qua SĐT ${phoneRaw} đã được ghi nhận. Chúng tôi sẽ gửi tài liệu & hướng dẫn chi tiết qua Zalo sớm nhất.`;
        }
        successBox.hidden = false;
      }
      showToast("Đăng ký thành công! Chúng tôi sẽ liên hệ bạn qua Zalo.");
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.hidden = false;
        if (successBox) successBox.hidden = true;
      });
    }
  });
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3600);
}
