const nav = document.querySelector(".site-nav");
const hero = document.querySelector(".hero");

if (hero) {
    // 有封面的頁面：滑過封面才顯示選單
    const observer = new IntersectionObserver(([entry]) => {
        nav.classList.toggle("show", !entry.isIntersecting);
    });
    observer.observe(hero);
} else {
    // 沒有封面的頁面：選單直接顯示
    nav.classList.add("show");
}

// intro進入畫面就顯示的動畫
document.querySelectorAll(".reveal-lines > *").forEach((p, i) => {
    p.classList.add("reveal");                   // 每一行自動加上 reveal
    p.style.transitionDelay = `${i * 0.2}s`;     // 第 1 行 0 秒、第 2 行 0.2 秒、第 3 行 0.4 秒⋯
});

const reveals = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");     // 進到畫面就顯示
            revealObserver.unobserve(entry.target);    // 顯示過就不用再看了
        }
    });
}, { threshold: 0.2 });   // 元素出現 20% 時觸發

reveals.forEach((el) => revealObserver.observe(el));

//櫻花
function petalShower(count = 70) {//數量
    for (let i = 0; i < count; i++) {
        const p = document.createElement("div");
        const colors = ["#FAB9E1", "#F99FD2"];
        p.className = "petal";

        p.style.left = Math.random() * 130 - 30 + "vw";                  // 隨機水平位置
        p.style.animationDuration = 1 + Math.random() * 3 + "s";    // 隨機飄落時間5+=慢
        p.style.animationDelay = Math.random() * 2 + "s";           // 錯開出發時間
        p.style.setProperty("--drift", 400 + Math.random() * 300 + "px");  // 左右飄移
        p.style.setProperty("--spin", Math.random() * 720 + "deg");        // 旋轉角度

        p.addEventListener("animationend", () => p.remove());       // 飄完就刪掉
        face.addEventListener("click", startReveal);
        document.body.appendChild(p);
    }
}

if (hero && !matchMedia("(prefers-reduced-motion: reduce)").matches) petalShower();

//嘉賓懸浮紐
const groupSwitch = document.querySelector(".group-switch");
const judgesStart = document.querySelector("#judges");

if (groupSwitch && judgesStart) {
    function updateSwitch() {
        const inJudges = judgesStart.getBoundingClientRect().top < window.innerHeight / 2;
        groupSwitch.classList.toggle("is-judges", inJudges);
    }

    window.addEventListener("scroll", updateSwitch, { passive: true });
    updateSwitch();
}

//燒賣動畫
document.querySelectorAll(".person").forEach((person) => {
    const face = person.querySelector(".face");
    if (!face) return;

    function startReveal() {
        if (person.classList.contains("dissolving")) return;   // 只觸發一次
        person.classList.add("dissolving");
    }

    face.addEventListener("mouseenter", startReveal);   // 電腦：滑上去
    face.addEventListener("click", startReveal);        // 手機：點一下

    // 燒賣消失的動畫跑完 → 正式揭曉
    face.addEventListener("animationend", () => {
        person.classList.add("revealed");
    });
});

//打字機動畫
//把元素裡的文字拆成一個字一個 span，並記錄是第幾個字
function splitChars(el) {
    let i = 0;
    (function walk(node) {
        [...node.childNodes].forEach((child) => {
            if (child.nodeType === Node.TEXT_NODE) {
                if (!child.textContent.trim()) return;      // 跳過排版用的空白
                const frag = document.createDocumentFragment();
                [...child.textContent.trim()].forEach((ch) => {
                    const s = document.createElement("span");
                    s.className = "char";
                    s.textContent = ch;
                    s.style.setProperty("--i", i++);
                    frag.appendChild(s);
                });
                child.replaceWith(frag);
            } else if (child.nodeType === Node.ELEMENT_NODE) {
                walk(child);                                // <p>、<br> 裡面也繼續處理
            }
        });
    })(el);
}

document.querySelectorAll(".person .name, .person .person-intro, .person .scatter, .branch-tag, .manifesto")
    .forEach(splitChars);

//報名表單送出
const signupForm = document.querySelector("#signup-form");

if (signupForm) {
    const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSds9Ve6l5vVvMe4OlKnZH4ADIXFrlqc7YmsOpEM5TC8Jzv1EQ/formResponse";
    const bubble = document.querySelector(".talk-bubble");
    const goose = document.querySelector(".signup-goose");

    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        bubble.disabled = true;
        bubble.classList.remove("is-failed");
        bubble.innerHTML = "送出中⋯";

        try {
            await fetch(FORM_URL, {
                method: "POST",
                mode: "no-cors",
                body: new URLSearchParams(new FormData(signupForm)),
            });
            // 成功：第 3 步會換成蒸籠動畫
            playSuccess();
        } catch {
            bubble.disabled = false;
            bubble.classList.add("is-failed");
            bubble.innerHTML = "報名失敗！<br>點我重新報名";
        }
    });

    // 點鵝也可以送出
    goose.addEventListener("click", () => signupForm.requestSubmit());
}

// 報名頁：第一次進來先等點擊，點了才打開蒸籠
const signupPage = document.querySelector(".signup-page");

if (signupPage) {
    let seen = false;
    try { seen = sessionStorage.getItem("signupOpening") === "done"; } catch { }

    if (!seen) {
        signupPage.classList.add("is-waiting");

        function openSteamer() {
            if (signupPage.classList.contains("is-opening")) return;

            // 點下去的當下才量櫻花位置，視窗大小改過也不會跑掉
            measureBlossoms();

            signupPage.classList.remove("is-waiting");
            signupPage.classList.add("is-opening");
            try { sessionStorage.setItem("signupOpening", "done"); } catch { }
        }

        document.querySelector(".hint-box").addEventListener("click", openSteamer);
    }
}

// 量出每朵櫻花離蒸籠中心多遠
function measureBlossoms() {
  const page = document.querySelector(".signup-page");
  const steamerY = parseFloat(getComputedStyle(page).getPropertyValue("--steamer-y"));
  const cx = document.documentElement.clientWidth / 2;
  const cy = document.documentElement.clientHeight * steamerY / 100;
  document.querySelectorAll(".blossom").forEach((b) => {
    const r = b.getBoundingClientRect();
    b.style.setProperty("--from-x", `${cx - (r.left + r.width / 2)}px`);
    b.style.setProperty("--from-y", `${cy - (r.top + r.height / 2)}px`);
  });
}

// 播放報名成功的動畫
function playSuccess() {
  const page = document.querySelector(".signup-page");
  measureBlossoms();
  page.classList.remove("is-waiting", "is-opening");
  page.classList.add("is-success");
}