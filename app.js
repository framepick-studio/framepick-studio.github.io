/* ==========================================================================
   FRAMEPICK STUDIO — site/app.js
   1) 브랜드명 교체 지점: 아래 BRAND 객체만 바꾸면 전체 페이지에 반영됩니다.
      (HTML 안의 data-brand="en|ko|studio-en|studio-ko" 요소도 함께 갱신)
   2) 샘플 영상 교체 지점: assets/sample-01.mp4, sample-02.mp4, sample-03.mp4
      + poster 이미지 assets/sample-01.jpg ~ sample-03.jpg
   ========================================================================== */

const BRAND = {
  en: "FRAMEPICK",
  ko: "프레임픽",
  studioEn: "FRAMEPICK STUDIO",
  studioKo: "프레임픽 스튜디오",
};

const CONTACT_EMAIL = "clover4219@gmail.com";

(function applyBrand() {
  document.querySelectorAll("[data-brand]").forEach((el) => {
    const key = el.getAttribute("data-brand");
    if (BRAND[key]) el.textContent = BRAND[key];
  });
  document.title = `${BRAND.studioEn} — 숏폼 편집 · 릴스·쇼츠 전문 스튜디오`;
  const og = document.querySelector('meta[property="og:title"]');
  if (og) og.setAttribute("content", `${BRAND.studioEn} — 숏폼 편집 스튜디오`);
})();

/* ---------- Nav: scroll state ---------- */
const nav = document.getElementById("nav");
const onScroll = () => nav && nav.classList.toggle("is-scrolled", window.scrollY > 12);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Nav: mobile menu ---------- */
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");

function closeMenu() {
  if (!navMenu || !navToggle) return;
  navMenu.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "메뉴 열기");
  document.body.classList.remove("menu-open");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    document.body.classList.toggle("menu-open", open);
  });
  navMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 920) closeMenu();
  });
}

/* ---------- Nav: scroll spy ---------- */
const spyLinks = Array.from(document.querySelectorAll(".nav-link"));
const spySections = spyLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && spySections.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        spyLinks.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
  );
  spySections.forEach((s) => spy.observe(s));
}

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}

/* ---------- Sample videos ---------- */
const fmtTime = (sec) => {
  const s = Math.max(0, Math.round(sec));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
};

function markMediaFailed(video) {
  const screen = video.closest(".screen, .phone-screen");
  if (!screen) return;
  screen.classList.add("is-static"); // 재생 버튼 숨김 (포스터만 표시)
  const poster = video.getAttribute("poster");
  if (!poster) {
    screen.classList.add("is-fallback");
    return;
  }
  const probe = new Image();
  probe.onerror = () => screen.classList.add("is-fallback");
  probe.src = poster;
}

document.querySelectorAll("video[data-video]").forEach((video) => {
  const screen = video.closest(".screen, .phone-screen");
  const btn = screen ? screen.querySelector(".play-btn") : null;
  const durEl = screen ? screen.querySelector(".duration") : null;

  // 실제 영상 길이로 배지 갱신
  video.addEventListener("loadedmetadata", () => {
    if (durEl && isFinite(video.duration) && video.duration > 0) {
      durEl.textContent = `${fmtTime(video.duration)} · 9:16`;
    }
  });

  // 재생 토글
  const togglePlay = () => {
    if (video.paused) {
      document.querySelectorAll("video[data-video]").forEach((v) => {
        if (v !== video && !v.paused) v.pause();
      });
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      video.pause();
    }
  };

  if (btn) btn.addEventListener("click", togglePlay);
  if (screen && screen.classList.contains("screen")) {
    video.addEventListener("click", togglePlay);
  }

  video.addEventListener("play", () => screen && screen.classList.add("is-playing"));
  video.addEventListener("pause", () => screen && screen.classList.remove("is-playing"));
  video.addEventListener("ended", () => screen && screen.classList.remove("is-playing"));

  // 소스 로드 실패 → 포스터 유지 or CSS 대체 화면
  const sources = video.querySelectorAll("source");
  sources.forEach((s) => s.addEventListener("error", () => markMediaFailed(video)));
  video.addEventListener("error", () => markMediaFailed(video));
  window.setTimeout(() => {
    if (video.readyState === 0 && video.networkState === 3) markMediaFailed(video);
  }, 2600);
});

/* ---------- Email copy + toast ---------- */
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-show"), 2400);
}

const copyBtn = document.getElementById("copy-email");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email") || CONTACT_EMAIL;
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch (err) {
      try {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e2) {
        ok = false;
      }
    }
    if (ok) {
      copyBtn.classList.add("is-copied");
      showToast("이메일 주소가 복사됐어요");
      window.setTimeout(() => copyBtn.classList.remove("is-copied"), 1600);
    } else {
      showToast("복사가 안 되면 주소를 길게 눌러 복사해주세요");
    }
  });
}

/* ---------- Mailto link (선택 패키지 자동 반영) ---------- */
const mailLink = document.getElementById("mail-link");
function buildMailto(plan) {
  const subject = `[${BRAND.studioEn}] 숏폼 편집 견적 문의${plan ? " — " + plan : ""}`;
  const body = [
    `안녕하세요, ${BRAND.studioEn} 숏폼 편집을 문의드립니다.`,
    "",
    `· 선택 패키지: ${plan || "미정 (상담 희망)"}`,
    "· 편수 / 영상 길이: ",
    "· 원본 영상 링크: ",
    "· 레퍼런스 링크: ",
    "· 강조할 포인트: ",
    "· 희망 마감일: ",
    "",
    "감사합니다.",
  ].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
if (mailLink) {
  mailLink.href = buildMailto("");
  document.querySelectorAll("[data-plan]").forEach((el) => {
    el.addEventListener("click", () => {
      mailLink.href = buildMailto(el.getAttribute("data-plan"));
    });
  });
}
