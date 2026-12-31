/**
 * Interactive Manager 05/2027 Progress Tracker (persists in localStorage)
 */
const STORAGE_KEY = "vinalink_loan_manager_2027_v1";
const TARGET_CV = 80000;

document.addEventListener("DOMContentLoaded", () => {
  initScrollBar();
  initTracker();
});

function initScrollBar() {
  const bar = document.getElementById("scrollProgress");
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    const top = window.scrollY || document.documentElement.scrollTop;
    const h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (bar && h > 0) bar.style.width = `${Math.min(100, (top / h) * 100)}%`;
    if (header) header.classList.toggle("is-scrolled", top > 16);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initTracker() {
  const leftEl = document.getElementById("trkLeftCv");
  const rightEl = document.getElementById("trkRightCv");
  const f1El = document.getElementById("trkF1Gold");
  const khttEl = document.getElementById("trkKhtt");
  const monthsEl = document.getElementById("trkMonthsLeft");
  const checks = Array.from(document.querySelectorAll("[data-chk]"));
  const copyBtn = document.getElementById("copyProgressBtn");
  const resetBtn = document.getElementById("resetTrackerBtn");

  if (!leftEl || !rightEl) return;

  // Load saved state
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) {
      if (saved.leftCv !== undefined) leftEl.value = String(saved.leftCv);
      if (saved.rightCv !== undefined) rightEl.value = String(saved.rightCv);
      if (saved.f1Gold !== undefined) f1El.value = String(saved.f1Gold);
      if (saved.khtt !== undefined) khttEl.value = String(saved.khtt);
      if (saved.monthsLeft !== undefined) monthsEl.value = String(saved.monthsLeft);
      if (saved.checks) {
        checks.forEach((c) => {
          c.checked = Boolean(saved.checks[c.dataset.chk]);
        });
      }
    }
  } catch (_) {}

  const fmt = (n) => Math.max(0, Math.round(n)).toLocaleString("vi-VN");

  function saveState() {
    const chkMap = {};
    checks.forEach((c) => {
      chkMap[c.dataset.chk] = c.checked;
    });
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          leftCv: Number(leftEl.value) || 0,
          rightCv: Number(rightEl.value) || 0,
          f1Gold: Number(f1El.value) || 0,
          khtt: Number(khttEl.value) || 0,
          monthsLeft: Number(monthsEl.value) || 5,
          checks: chkMap,
        })
      );
    } catch (_) {}
  }

  function render() {
    const leftCv = Math.max(0, Number(leftEl.value) || 0);
    const rightCv = Math.max(0, Number(rightEl.value) || 0);
    const f1Gold = Math.max(0, Number(f1El.value) || 0);
    const khtt = Math.max(0, Number(khttEl.value) || 0);
    const months = Math.max(1, Number(monthsEl.value) || 5);

    const weakCv = Math.min(leftCv, rightCv);
    const weakLabel = rightCv <= leftCv ? "Nhánh Phải" : "Nhánh Trái";
    const pct = Math.min(100, Math.round((weakCv / TARGET_CV) * 100));
    const remaining = Math.max(0, TARGET_CV - weakCv);
    const perMonth = remaining > 0 ? Math.ceil(remaining / months) : 0;
    const goldNeeded = remaining > 0 ? Math.ceil(remaining / 10000) : 0;

    // Balanced suggestion: ~50% from F1 Gold, ~50% from F2/Đồng/Bạc/KHTT
    const balancedGold = remaining > 0 ? Math.ceil((remaining * 0.5) / 10000) : 0;
    const balancedOther = Math.max(0, remaining - balancedGold * 10000);

    document.getElementById("trkPctDisplay").textContent = `${pct}%`;
    document.getElementById("trkBarFill").style.width = `${pct}%`;
    document.getElementById("trkWeakSummary").textContent = `${weakLabel} (nhánh yếu): ${fmt(weakCv)} CV / 80.000 CV`;
    document.getElementById("trkRemainingCv").textContent = remaining === 0 ? "0 CV (ĐÃ ĐẠT!)" : `${fmt(remaining)} CV`;
    document.getElementById("trkPerMonthCv").textContent = remaining === 0 ? "Hoàn thành mục tiêu!" : `${fmt(perMonth)} CV / tháng`;
    document.getElementById("trkGoldNeeded").textContent = remaining === 0 ? "Đủ điều kiện!" : `${goldNeeded} Gói Vàng`;
    document.getElementById("trkBalancedPlan").textContent =
      remaining === 0
        ? "Chuẩn bị năng động 500 CV & lên Senior Manager!"
        : `${balancedGold} F1 Vàng + ${fmt(balancedOther)} CV từ F2 & KHTT`;

    const pill = document.getElementById("trkStatusPill");
    if (remaining === 0) {
      pill.textContent = "CHÚC MỪNG ÁNH LOAN ĐÃ CHẠM MỐC 80.000 CV — CHÍNH THỨC LÊN MANAGER!";
    } else if (pct >= 75) {
      pill.textContent = `Giai đoạn nước rút (${pct}%)! Chỉ còn ${fmt(remaining)} CV ở ${weakLabel} là cán đích Manager 05/2027!`;
    } else if (pct >= 30) {
      pill.textContent = `Đang đi đúng nhịp (${pct}%) • Đã có ${f1Gold} F1 Vàng & ${khtt} KHTT. Tập trung nhân bản F2 vào ${weakLabel}!`;
    } else {
      pill.textContent = `Giai đoạn khởi động (${pct}%) • Mục tiêu tháng này: +${fmt(perMonth)} CV vào ${weakLabel} & hoàn thành 300 CV năng động trước ngày 15!`;
    }

    saveState();
  }

  [leftEl, rightEl, f1El, khttEl, monthsEl, ...checks].forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const leftCv = Math.max(0, Number(leftEl.value) || 0);
      const rightCv = Math.max(0, Number(rightEl.value) || 0);
      const f1Gold = Math.max(0, Number(f1El.value) || 0);
      const khtt = Math.max(0, Number(khttEl.value) || 0);
      const months = Math.max(1, Number(monthsEl.value) || 5);
      const weakCv = Math.min(leftCv, rightCv);
      const pct = Math.min(100, Math.round((weakCv / TARGET_CV) * 100));
      const remaining = Math.max(0, TARGET_CV - weakCv);
      const perMonth = remaining > 0 ? Math.ceil(remaining / months) : 0;

      const report =
        `🎯 BÁO CÁO TIẾN ĐỘ MANAGER 05/2027 — ÁNH LOAN\n` +
        `▪️ Nhánh Trái: ${fmt(leftCv)} CV | Nhánh Phải: ${fmt(rightCv)} CV\n` +
        `▪️ Tiến độ Manager (80.000 CV): ${pct}% (còn thiếu ${fmt(remaining)} CV)\n` +
        `▪️ Hiện có: ${f1Gold} F1 Gói Vàng & ${khtt} KHTT đang dùng\n` +
        `▪️ Nhịp mục tiêu ${months} tháng tới: bình quân +${fmt(perMonth)} CV/tháng\n` +
        `🔗 Theo dõi chi tiết: https://vinalink.vercel.app/manager-2027`;

      let ok = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(report);
          ok = true;
        } catch (_) {}
      }
      if (!ok) {
        const ta = document.createElement("textarea");
        ta.value = report;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          ok = document.execCommand("copy");
        } catch (_) {}
        document.body.removeChild(ta);
      }
      showToast(ok ? "Đã copy báo cáo tiến độ Manager — dán gửi nhóm Zalo ngay!" : "Không tự copy được, vui lòng thử lại.");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      leftEl.value = "80000";
      rightEl.value = "0";
      f1El.value = "0";
      khttEl.value = "2";
      monthsEl.value = "5";
      checks.forEach((c) => {
        c.checked = false;
      });
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      render();
      showToast("Đã đặt lại bảng theo dõi về trạng thái ban đầu.");
    });
  }

  render();
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3400);
}
