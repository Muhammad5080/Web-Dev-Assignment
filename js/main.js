/* ===== DBL Tech - Main Script ===== */
document.addEventListener("DOMContentLoaded", function () {

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open);
      navToggle.textContent = open ? "✕ Close" : "☰ Menu";
    });
  }

  /* ---------- Services dropdown ---------- */
  document.querySelectorAll(".has-dropdown").forEach(function (item) {
    var btn = item.querySelector(".dropdown-btn");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        item.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".has-dropdown.open").forEach(function (item) {
      if (!item.contains(e.target)) {
        item.classList.remove("open");
        item.querySelector(".dropdown-btn").setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ---------- Image slider ---------- */
  var slider = document.querySelector(".slider");
  if (slider) {
    var slides = slider.querySelectorAll(".slide");
    var dotsWrap = slider.querySelector(".slider-dots");
    var pauseBtn = slider.querySelector(".slider-pause");
    var current = 0, timer = null, playing = true;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.addEventListener("click", function () { goTo(i); restart(); });
      dotsWrap.appendChild(dot);
    });
    var dots = dotsWrap.querySelectorAll("button");

    function goTo(n) {
      slides[current].classList.remove("active");
      slides[current].setAttribute("aria-hidden", "true");
      dots[current].setAttribute("aria-selected", "false");
      current = (n + slides.length) % slides.length;
      slides[current].classList.add("active");
      slides[current].setAttribute("aria-hidden", "false");
      dots[current].setAttribute("aria-selected", "true");
    }
    function start() { timer = setInterval(function () { goTo(current + 1); }, 5000); }
    function restart() { clearInterval(timer); if (playing) start(); }

    slider.querySelector(".prev").addEventListener("click", function () { goTo(current - 1); restart(); });
    slider.querySelector(".next").addEventListener("click", function () { goTo(current + 1); restart(); });
    pauseBtn.addEventListener("click", function () {
      playing = !playing;
      pauseBtn.textContent = playing ? "❚❚ Pause" : "► Play";
      pauseBtn.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
      restart();
    });
    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { goTo(current - 1); restart(); }
      if (e.key === "ArrowRight") { goTo(current + 1); restart(); }
    });

    goTo(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      pauseBtn.textContent = "► Play";
    } else {
      start();
    }
  }

  /* ---------- Tabs (Services) ---------- */
  document.querySelectorAll(".tabs").forEach(function (tabs) {
    var btns = tabs.querySelectorAll(".tab-btn");
    var panels = tabs.querySelectorAll(".tab-panel");

    function activate(i) {
      btns.forEach(function (b, j) {
        b.setAttribute("aria-selected", i === j);
        b.tabIndex = i === j ? 0 : -1;
        panels[j].hidden = i !== j;
      });
      btns[i].focus();
    }
    btns.forEach(function (btn, i) {
      btn.addEventListener("click", function () { activate(i); });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") activate((i + 1) % btns.length);
        if (e.key === "ArrowLeft") activate((i - 1 + btns.length) % btns.length);
      });
    });

    // Open a tab from URL hash, e.g. services.html#marketing
    var hash = window.location.hash.replace("#", "");
    btns.forEach(function (b, i) {
      if (b.dataset.tab === hash) {
        activate(i);
        tabs.scrollIntoView();
      }
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".accordion-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", !expanded);
      panel.hidden = expanded;
    });
  });

  /* ---------- Portfolio filter ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.dataset.filter;
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn); });
      document.querySelectorAll(".portfolio-item").forEach(function (item) {
        item.classList.toggle("hide", cat !== "all" && item.dataset.category !== cat);
      });
    });
  });

  /* ---------- Contact form validation ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = document.getElementById("form-status");
    var rules = {
      name: function (v) {
        if (!v) return "Please enter your full name.";
        if (v.length < 2) return "Name must be at least 2 characters.";
        if (!/^[a-zA-Z\s'.-]+$/.test(v)) return "Name can only contain letters, spaces and ' . -";
        return "";
      },
      email: function (v) {
        if (!v) return "Please enter your email address.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Please enter a valid email, e.g. name@example.com.";
        return "";
      },
      phone: function (v) {
        if (v && !/^[+]?[\d\s()-]{7,20}$/.test(v)) return "Please enter a valid phone number.";
        return "";
      },
      service: function (v) { return v ? "" : "Please choose a service."; },
      message: function (v) {
        if (!v) return "Please enter a message.";
        if (v.length < 20) return "Message must be at least 20 characters (" + v.length + "/20).";
        return "";
      },
      consent: function (_, el) { return el.checked ? "" : "You must agree to the Privacy Policy."; }
    };

    function validateField(el) {
      var rule = rules[el.name];
      if (!rule) return true;
      var msg = rule(el.value.trim(), el);
      var group = el.closest(".form-group");
      var err = document.getElementById(el.name + "-error");
      group.classList.toggle("invalid", !!msg);
      el.setAttribute("aria-invalid", !!msg);
      err.textContent = msg;
      return !msg;
    }

    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      el.addEventListener("blur", function () { validateField(el); });
      el.addEventListener("input", function () {
        if (el.closest(".form-group").classList.contains("invalid")) validateField(el);
      });
      el.addEventListener("change", function () { validateField(el); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var el = form.elements[name];
        if (!validateField(el) && !firstInvalid) firstInvalid = el;
      });
      status.className = "form-status";
      if (firstInvalid) {
        status.textContent = "Please fix the highlighted fields and try again.";
        status.classList.add("error");
        firstInvalid.focus();
        return;
      }
      status.textContent = "Thank you, " + form.elements.name.value.trim() +
        "! Your message has been sent. Our team will reply within 1 business day.";
      status.classList.add("success");
      form.reset();
    });
  }

  /* ---------- Newsletter (footer) ---------- */
  document.querySelectorAll(".newsletter").forEach(function (nf) {
    nf.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = nf.querySelector("input");
      var msg = nf.parentElement.querySelector(".newsletter-msg");
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
        msg.textContent = "Thanks for subscribing!";
        input.value = "";
      } else {
        msg.textContent = "Please enter a valid email.";
        input.focus();
      }
    });
  });

  /* ---------- Back to top + year ---------- */
  var toTop = document.querySelector(".to-top");
  window.addEventListener("scroll", function () {
    toTop.classList.toggle("show", window.scrollY > 400);
  });
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
  document.querySelectorAll(".year").forEach(function (y) { y.textContent = new Date().getFullYear(); });
});
