(() => {
  // ---------- Intro alert ----------
  // Only Enter is wired. Exit is static until Yaniv decides its destination.
  const introAlert = document.getElementById("introAlert");
  if (introAlert) {
    const enterBtn = introAlert.querySelector('[data-action="enter"]');
    enterBtn?.addEventListener("click", () => introAlert.classList.add("hidden"));
  }

  // ---------- Clock + date ----------
  const pad = (n) => String(n).padStart(2, "0");
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DAYS   = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function tick() {
    const now = new Date();
    const h12 = ((now.getHours() + 11) % 12) + 1;
    const hhmm = `${h12}:${pad(now.getMinutes())}`;
    document.getElementById("clock").textContent = hhmm;
    document.getElementById("lockHour").textContent = hhmm;
    document.getElementById("lockDate").textContent =
      `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;
  }
  tick();
  setInterval(tick, 1000 * 15);

  // ---------- Screen switching ----------
  const lock  = document.getElementById("lockscreen");
  const home  = document.getElementById("homescreen");
  const appv  = document.getElementById("appview");
  const title = document.getElementById("appTitle");
  const body  = document.getElementById("appBody");
  function show(screen) {
    for (const s of [lock, home, appv]) s.classList.remove("active");
    screen.classList.add("active");
    document.body.dataset.screen = screen.id;
  }
  document.body.dataset.screen = "lockscreen";

  // ---------- Slide to unlock ----------
  const slider = document.getElementById("lockSlider");
  const handle = document.getElementById("lockHandle");
  const track  = slider.querySelector(".lock-track");
  let dragging = false, startX = 0, currentX = 0, maxX = 0;

  function beginDrag(clientX) {
    dragging = true;
    startX = clientX;
    maxX = track.clientWidth - handle.offsetWidth - 4;
    handle.style.transition = "none";
  }
  function moveDrag(clientX) {
    if (!dragging) return;
    currentX = Math.max(0, Math.min(maxX, clientX - startX));
    handle.style.transform = `translateX(${currentX}px)`;
  }
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (currentX >= maxX - 6) {
      handle.style.transition = "transform .2s";
      handle.style.transform = `translateX(${maxX}px)`;
      lock.classList.add("unlocking");
      setTimeout(() => {
        lock.classList.remove("unlocking");
        handle.style.transform = "translateX(0)";
        currentX = 0;
        show(home);
      }, 380);
    } else {
      handle.style.transition = "transform .2s";
      handle.style.transform = "translateX(0)";
      currentX = 0;
    }
  }
  handle.addEventListener("pointerdown", (e) => { handle.setPointerCapture(e.pointerId); beginDrag(e.clientX); });
  handle.addEventListener("pointermove", (e) => moveDrag(e.clientX));
  handle.addEventListener("pointerup", endDrag);
  handle.addEventListener("pointercancel", endDrag);

  // ---------- Apps ----------
  const LINKS = {
    phone: "https://www.linkedin.com/in/yanivx/",
    safari: "https://medium.com/@yaniv_lusana",
    ipod: "https://open.spotify.com/user/ylusana?si=59321f1f35d548f6"
  };

  // Photos (thumbs/<name>.jpg for grid, full/<name>.jpg for detail)
  const PHOTOS = [
    "L1000030", "L1000037", "L1000057",
    "L1000951", "L1001027", "L1001038",
    "L1021386", "L1021388", "L1021405",
    "1"
  ];

  const EMAILS = [
    { label: "Work", addr: "yaniv@gsfutures.vc" },
    { label: "Personal", addr: "ylusana@gmail.com" }
  ];

  function openExternal(url) { window.open(url, "_blank", "noopener"); }

  function openApp(view) {
    title.textContent = view.title;
    body.innerHTML = view.html;
    show(appv);
  }

  const APPS = {
    sms: () => openApp({
      title: "Text Messages",
      html: `
        <div class="sms-list">
          <a class="sms-row" href="https://wa.me/12676256404" target="_blank" rel="noopener">
            <div class="sms-meta">
              <div class="sms-name">WhatsApp</div>
              <div class="sms-preview">Message Yaniv via WhatsApp</div>
            </div>
            <div class="sms-side">
              <div class="sms-time">Today</div>
              <div class="sms-chevron">›</div>
            </div>
          </a>
          <a class="sms-row" href="sms:+12676256404">
            <div class="sms-meta">
              <div class="sms-name">Text Message</div>
              <div class="sms-preview">Message Yaniv via text message</div>
            </div>
            <div class="sms-side">
              <div class="sms-time">Today</div>
              <div class="sms-chevron">›</div>
            </div>
          </a>
        </div>`
    }),

    mail: () => openApp({
      title: "Mail",
      html: `
        <div class="mail-picker">
          <h2>Accounts</h2>
          <div class="mail-group">
            ${EMAILS.map(e => `
              <a class="mail-option" href="mailto:${e.addr}">
                <div class="m-meta">
                  <div class="m-label">${e.label}</div>
                  <div class="m-addr">${e.addr}</div>
                </div>
                <div class="m-chevron">›</div>
              </a>`).join("")}
          </div>
        </div>`
    }),

    notes: () => {
      const now = new Date();
      const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const h12 = ((now.getHours() + 11) % 12) + 1;
      const ampm = now.getHours() >= 12 ? "PM" : "AM";
      const mm = String(now.getMinutes()).padStart(2, "0");
      const dateStr = `${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()} ${h12}:${mm} ${ampm}`;
      openApp({
        title: "Notes",
        html: `
          <div class="notes">
            <div class="note-date">${dateStr}</div>
            <h1>Hi, I'm Yaniv.</h1>
            <p>I invest at GS Futures, where we back early-stage founders building the future.</p>
            <p>This site is a small love letter to the first iPhone — tap around. Everything is clickable.</p>
            <p><em>(This bio is a placeholder — Yaniv will replace it.)</em></p>
          </div>`
      });
    },

    photos: () => {
      openApp({
        title: "Photo Library",
        html: `
          <div class="photos-grid">
            ${PHOTOS.map((name, i) => `
              <button class="photo-cell" data-idx="${i}" aria-label="Photo ${i+1}">
                <img src="assets/photos/thumbs/${name}.jpg" alt="" loading="lazy" />
              </button>`).join("")}
          </div>`
      });
      const grid = body.querySelector(".photos-grid");
      grid.addEventListener("click", (e) => {
        const cell = e.target.closest(".photo-cell");
        if (!cell) return;
        openPhotoDetail(Number(cell.dataset.idx));
      });
    }
  };

  // ---------- Photo detail (fullscreen lightbox within app view) ----------
  function openPhotoDetail(idx) {
    const name = PHOTOS[idx];
    title.textContent = `${idx + 1} of ${PHOTOS.length}`;
    body.innerHTML = `
      <div class="photo-detail">
        <img src="assets/photos/full/${name}.jpg" alt="" />
        <button class="photo-nav prev" aria-label="Previous">‹</button>
        <button class="photo-nav next" aria-label="Next">›</button>
      </div>`;
    // Back button temporarily returns to the grid instead of home
    const backBtn = document.getElementById("appBack");
    const prevHandler = backBtn.onclick;
    backBtn.textContent = "Photos";
    backBtn.onclick = () => {
      backBtn.textContent = "Home";
      backBtn.onclick = prevHandler;
      APPS.photos();
    };
    body.querySelector(".prev").onclick = () => openPhotoDetail((idx - 1 + PHOTOS.length) % PHOTOS.length);
    body.querySelector(".next").onclick = () => openPhotoDetail((idx + 1) % PHOTOS.length);
  }

  // Apps that are wired up (external link OR in-app view).
  // Everything else is static — no click handler, no press feedback.
  const WIRED = new Set(["phone", "safari", "ipod", "sms", "mail", "notes", "photos"]);

  document.querySelectorAll(".app").forEach(btn => {
    const name = btn.dataset.app;
    if (!WIRED.has(name)) {
      btn.classList.add("static");
      btn.disabled = true;
      btn.tabIndex = -1;
      return;
    }
    btn.addEventListener("click", () => {
      if (LINKS[name]) return openExternal(LINKS[name]);
      const fn = APPS[name];
      if (fn) fn();
    });
  });

  // Default back-button handler: return to home screen.
  document.getElementById("appBack").onclick = () => show(home);

  document.getElementById("appBack").addEventListener("click", () => show(home));
})();
