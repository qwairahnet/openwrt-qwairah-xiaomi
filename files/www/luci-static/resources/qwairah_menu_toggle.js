(function(){
  if (!document.getElementById("qw-injected-css")) {
    var lk = document.createElement("link");
    lk.id = "qw-injected-css";
    lk.rel = "stylesheet";
    lk.href = "/luci-static/resources/qwairah_custom.css?v=" + Date.now();
    (document.head || document.documentElement).appendChild(lk);
  }

  var lastTs = 0;
  function toggleDrawer(e){
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var now = Date.now();
    if (now - lastTs < 160) return;
    lastTs = now;
    document.body.classList.toggle("qw-icons-open");
  }

  function closeDrawer(){
    document.body.classList.remove("qw-icons-open");
  }

  function syncSubDisplay(grp){
    var subs = grp.querySelector(".qw-v-subs");
    if (!subs) return;
    if (grp.classList.contains("qw-v-open")) {
      subs.style.setProperty("display", "flex", "important");
      subs.style.setProperty("flex-direction", "column", "important");
      subs.style.setProperty("visibility", "visible", "important");
      subs.style.setProperty("opacity", "1", "important");
      subs.style.setProperty("height", "auto", "important");
      subs.style.setProperty("overflow", "visible", "important");
    } else {
      subs.style.setProperty("display", "none", "important");
      subs.style.setProperty("visibility", "hidden", "important");
      subs.style.setProperty("opacity", "0", "important");
      subs.style.setProperty("height", "0", "important");
      subs.style.setProperty("overflow", "hidden", "important");
    }
  }

  function buildDrawer(drawer){
    drawer.innerHTML = "";
    var items = [
      {
        title: "QWAIRAH",
        subs: [
          { title: "Quick Setup", href: "/cgi-bin/luci/admin/qwairah/quicksetup" },
          { title: "Ping & Speed", href: "/cgi-bin/luci/admin/qwairah/tools" },
          { title: "Telegram Bot", href: "/cgi-bin/luci/admin/qwairah/telegram" }
        ]
      },
      {
        title: "Status",
        subs: [
          { title: "Overview", href: "/cgi-bin/luci/admin/status/overview" },
          { title: "System Log", href: "/cgi-bin/luci/admin/status/syslog" },
          { title: "Processes", href: "/cgi-bin/luci/admin/status/processes" }
        ]
      },
      {
        title: "Network",
        subs: [
          { title: "Interfaces", href: "/cgi-bin/luci/admin/network/network" },
          { title: "Wireless", href: "/cgi-bin/luci/admin/network/wireless" },
          { title: "DHCP and DNS", href: "/cgi-bin/luci/admin/network/dhcp" }
        ]
      },
      {
        title: "System",
        subs: [
          { title: "System", href: "/cgi-bin/luci/admin/system/system" },
          { title: "Scheduled Tasks", href: "/cgi-bin/luci/admin/system/crontab" },
          { title: "Reboot", href: "/cgi-bin/luci/admin/system/reboot" }
        ]
      }
    ];
    var path = window.location.pathname || "";
    items.forEach(function(it){
      var grp = document.createElement("div");
      grp.className = "qw-v-group";
      var btn = document.createElement("a");
      btn.className = "qw-v-btn";
      btn.href = "javascript:void(0)";
      btn.innerHTML = "<span>" + it.title + "</span><span>▾</span>";
      grp.appendChild(btn);

      var subsBox = document.createElement("div");
      subsBox.className = "qw-v-subs";
      var hasActive = false;
      it.subs.forEach(function(sb){
        var sa = document.createElement("a");
        sa.className = "qw-v-sub";
        sa.href = sb.href;
        sa.textContent = sb.title;
        if (path.indexOf(sb.href) !== -1) { sa.classList.add("qw-sub-active"); hasActive = true; }
        subsBox.appendChild(sa);
      });
      grp.appendChild(subsBox);
      if (hasActive) grp.classList.add("qw-v-open");
      syncSubDisplay(grp);

      btn.addEventListener("click", function(ev){
        ev.preventDefault(); ev.stopPropagation();
        var wasOpen = grp.classList.contains("qw-v-open");
        drawer.querySelectorAll(".qw-v-group").forEach(function(x){ x.classList.remove("qw-v-open"); syncSubDisplay(x); });
        if (!wasOpen) { grp.classList.add("qw-v-open"); syncSubDisplay(grp); }
      }, false);
      drawer.appendChild(grp);
    });
  }

  function mount(){
    if (!document.body) return;
    if (!document.getElementById("qw-backdrop")) {
      var bg = document.createElement("div");
      bg.id = "qw-backdrop";
      bg.addEventListener("click", closeDrawer);
      document.body.appendChild(bg);
    }
    if (!document.getElementById("qw-icons-btn")) {
      var trig = document.createElement("button");
      trig.id = "qw-icons-btn";
      trig.type = "button";
      trig.textContent = "≡";
      trig.addEventListener("click", toggleDrawer, false);
      document.body.appendChild(trig);
    }
    var drawer = document.getElementById("qw-vertical-icons-drawer");
    if (!drawer) {
      drawer = document.createElement("aside");
      drawer.id = "qw-vertical-icons-drawer";
      document.body.appendChild(drawer);
    }
    buildDrawer(drawer);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  window.addEventListener("load", function(){ mount(); setTimeout(mount, 250); });
})();
