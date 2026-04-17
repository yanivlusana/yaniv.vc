(() => {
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
    ipod: "https://open.spotify.com/user/ylusana?si=59321f1f35d548f6",
    calendar: null, // TODO: Yaniv to provide Calendly URL
    youtube: null, stocks: null, maps: null, weather: null, camera: null
  };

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
      title: "Messages",
      html: `
        <div class="qr-wrap">
          <img src="assets/whatsapp-qr.png"
               alt="WhatsApp QR code"
               onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'qr-placeholder',textContent:'Save your WhatsApp QR PNG as assets/whatsapp-qr.png'}))" />
          <h2>Message me on WhatsApp</h2>
          <p>Scan this QR code with your phone's camera to start a chat.</p>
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

    photos: () => openApp({
      title: "Photos",
      html: `
        <div class="stub">
          <h2>Photos — coming soon</h2>
          <p>Gallery of Yaniv's Lightroom work.<br/>Add JPEGs to <code>assets/photos/</code>.</p>
        </div>`
    }),

    calendar: () => openApp({
      title: "Calendar",
      html: `
        <div class="stub">
          <h2>Calendar</h2>
          <p>Calendly link coming — Yaniv hasn't shared it yet.</p>
        </div>`
    }),

    // decorative stubs
    camera:   () => openApp({ title: "Camera",   html: `<div class="stub"><h2>Camera</h2><p>Smile.</p></div>` }),
    youtube:  () => openApp({ title: "YouTube",  html: `<div class="stub"><h2>YouTube</h2><p>Coming soon.</p></div>` }),
    stocks:   () => openApp({ title: "Stocks",   html: `<div class="stub"><h2>Stocks</h2><p>Markets closed.</p></div>` }),
    maps:     () => openApp({ title: "Maps",     html: `<div class="stub"><h2>Maps</h2><p>You are here.</p></div>` }),
    weather:  () => openApp({ title: "Weather",  html: `<div class="stub"><h2>Weather</h2><p>72° and sunny.</p></div>` }),
    clock:    () => openApp({ title: "Clock",    html: `<div class="stub"><h2>Clock</h2><p id="bigclock" style="font-size:60px;color:#222;margin-top:40px">${document.getElementById("clock").textContent}</p></div>` }),
    calc:     () => openApp({ title: "Calculator", html: `<div class="stub"><h2>Calculator</h2><p>Coming soon.</p></div>` }),
    settings: () => openApp({ title: "Settings",   html: `<div class="stub"><h2>Settings</h2><p>Coming soon.</p></div>` }),
  };

  document.querySelectorAll(".app").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.app;
      if (LINKS[name]) return openExternal(LINKS[name]);
      const fn = APPS[name];
      if (fn) fn();
    });
  });

  document.getElementById("appBack").addEventListener("click", () => show(home));
})();
