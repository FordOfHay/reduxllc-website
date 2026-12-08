/* ==========================================================================
   Redux LLC — site scripts
   --------------------------------------------------------------------------
   GOOGLE ANALYTICS
   The GA4 Measurement ID below belongs to the "Redux LLC" Analytics account
   (property: Redux LLC - reduxllc.com). CONSENT MODEL (changed 2026-12-07):
   US-style opt-out. Analytics loads by default, so visits and lead events
   are actually measured; the banner is a notice with a Decline button, and
   a visitor who declines — now or on an earlier visit — is switched off
   immediately and their tracking cookies are removed. Clearing the ID
   switches Google Analytics off entirely; the banner and the on-site click
   tracking keep working either way.
   ========================================================================== */
var REDUX_GA4_ID = 'G-1H6B8JPKKB';   // Redux LLC — reduxllc.com (GA4)
var REDUX_ADS_ID = '';           // optional Google Ads ID, e.g. 'AW-123456789'

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     COOKIES — small helpers
     ------------------------------------------------------------------ */
  function setCookie(name, value, days) {
    var d = new Date();
    d.setTime(d.getTime() + (days * 86400000));
    document.cookie = name + '=' + encodeURIComponent(value) +
      ';expires=' + d.toUTCString() + ';path=/;SameSite=Lax' +
      (location.protocol === 'https:' ? ';Secure' : '');
  }
  function getCookie(name) {
    var match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
  }
  function deleteCookie(name) {
    document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
  }

  var CONSENT_COOKIE = 'redux_consent';
  var VISITOR_COOKIE = 'redux_visitor';
  var JOURNEY_COOKIE = 'redux_journey';

  /* ------------------------------------------------------------------
     GOOGLE CONSENT MODE + GA4
     Opt-out model: analytics starts granted, advertising stays denied.
     The gtag library itself is only fetched by loadAnalytics(), which
     initConsent() never calls for a visitor with a stored Decline — so a
     returning decliner sends nothing, even with the granted default.
     ------------------------------------------------------------------ */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded || !REDUX_GA4_ID) return;
    gaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + REDUX_GA4_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', REDUX_GA4_ID, { send_page_view: true });
    if (REDUX_ADS_ID) gtag('config', REDUX_ADS_ID);
  }

  function grantConsent() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
    loadAnalytics();
    startVisitorTracking();
  }

  function denyConsent() {
    gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    deleteCookie(VISITOR_COOKIE);
    deleteCookie(JOURNEY_COOKIE);
    // Also expire the cookies Google Analytics sets, in both the host-only
    // and the .reduxllc.com domain form. (_ga_1H6B8JPKKB is the cookie for
    // the GA4 property ID above.)
    ['_ga', '_ga_1H6B8JPKKB', '_gid', '_gat'].forEach(function (name) {
      deleteCookie(name);
      document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.reduxllc.com';
    });
  }

  /* ------------------------------------------------------------------
     FIRST-PARTY VISITOR COOKIE
     Records where a visitor first landed, what sent them, and which pages
     and buttons they touched on the way to the contact form. Written by
     default under the opt-out model; removed if the visitor declines.
     ------------------------------------------------------------------ */
  var trackingOn = false;

  function startVisitorTracking() {
    trackingOn = true;
    if (!getCookie(VISITOR_COOKIE)) {
      var params = new URLSearchParams(location.search);
      setCookie(VISITOR_COOKIE, JSON.stringify({
        id: 'rx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
        firstSeen: new Date().toISOString().slice(0, 10),
        landing: location.pathname,
        referrer: document.referrer ? document.referrer.split('/')[2] || '' : 'direct',
        source: params.get('utm_source') || '',
        campaign: params.get('utm_campaign') || ''
      }), 180);
    }
    recordStep('page:' + (location.pathname.split('/').pop() || 'index.html'));
  }

  function recordStep(step) {
    if (!trackingOn) return;
    var trail = [];
    try { trail = JSON.parse(getCookie(JOURNEY_COOKIE) || '[]'); } catch (e) { trail = []; }
    if (trail[trail.length - 1] !== step) trail.push(step);
    if (trail.length > 30) trail = trail.slice(-30);
    setCookie(JOURNEY_COOKIE, JSON.stringify(trail), 30);
  }

  /** Send an event to GA4 (when allowed) and add it to the on-site trail. */
  function track(name, params) {
    recordStep(name + (params && params.label ? ':' + params.label : ''));
    if (gaLoaded) gtag('event', name, params || {});
  }
  window.reduxTrack = track;

  /* ------------------------------------------------------------------
     COOKIE BANNER
     ------------------------------------------------------------------ */
  function buildCookieBanner() {
    if (document.querySelector('.cookie-banner')) return;
    var wrap = document.createElement('div');
    wrap.className = 'cookie-banner';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-live', 'polite');
    wrap.setAttribute('aria-label', 'Cookie preferences');
    wrap.innerHTML =
      '<h4>We use cookies</h4>' +
      '<p>Redux LLC uses cookies and Google Analytics to see which pages and projects ' +
      'visitors look at, so we can make the site more useful and improve our service. ' +
      'They run by default — press Decline to switch them off. Declining will not ' +
      'affect your ability to request a consultation. ' +
      '<a href="privacy.html">Read our privacy notice</a>.</p>' +
      '<div class="cookie-actions">' +
      '<button class="btn btn-primary" data-cookie="accept" type="button">Accept cookies</button>' +
      '<button class="btn btn-ghost" data-cookie="decline" type="button">Decline</button>' +
      '</div>';
    document.body.appendChild(wrap);

    wrap.addEventListener('click', function (e) {
      var choice = e.target.getAttribute && e.target.getAttribute('data-cookie');
      if (!choice) return;
      setCookie(CONSENT_COOKIE, choice === 'accept' ? 'granted' : 'denied', 180);
      if (choice === 'accept') grantConsent(); else denyConsent();
      wrap.classList.remove('is-shown');
    });

    setTimeout(function () { wrap.classList.add('is-shown'); }, 900);
  }

  function initConsent() {
    var stored = getCookie(CONSENT_COOKIE);
    if (stored === 'denied') { denyConsent(); return; }
    if (stored === 'granted') { grantConsent(); return; }
    // No stored choice: opt-out model — analytics runs by default, and the
    // banner is a notice that offers Decline.
    loadAnalytics();
    startVisitorTracking();
    buildCookieBanner();
  }

  /* ------------------------------------------------------------------
     PROJECT TYPES — one list, used by the picker and the services pages
     ------------------------------------------------------------------ */
  var PROJECT_TYPES = [
    'Kitchen Remodeling',
    'Bathroom Remodeling',
    'Whole-Home Renovation',
    'Home Addition',
    'Flooring Installation',
    'Windows & Doors',
    'Interior & Exterior Painting'
  ];
  window.REDUX_PROJECT_TYPES = PROJECT_TYPES;

  document.addEventListener('DOMContentLoaded', function () {

    initConsent();

    /* ---------------- Navigation ---------------- */
    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('mainNav');
    if (toggle && nav) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    var current = window.location.pathname.split('/').pop() || 'index.html';
    if (current.indexOf('.') === -1) current += '.html';
    document.querySelectorAll('nav.main-nav a, .footer-nav a').forEach(function (link) {
      var href = (link.getAttribute('href') || '').split(/[?#]/)[0];
      if (href === current) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }
      else if (href === 'blog.html' && current.indexOf('blog-') === 0) link.classList.add('active');
    });

    /* ---------------- Scroll reveals ---------------- */
    var revealTargets = Array.from(document.querySelectorAll('.reveal-section'));
    document.querySelectorAll('.cards-grid .project-card, .services-grid .service-item, .process-grid .process-card, .gallery-grid .g-item, .post-grid .post-card, .area-grid .area-card').forEach(function (el, i) {
      el.classList.add('reveal-item');
      el.style.transitionDelay = Math.min(i % 5, 4) * 70 + 'ms';
      revealTargets.push(el);
    });
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealTargets.forEach(function (el) { observer.observe(el); });
    } else {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------------- Before / after comparison ---------------- */
    document.querySelectorAll('[data-compare]').forEach(function (compare) {
      var range = compare.querySelector('.compare-range');
      var before = compare.querySelector('.compare-before');
      var divider = compare.querySelector('.compare-divider');
      if (!range || !before || !divider) return;
      function update() {
        var pct = Number(range.value);
        // Clip rather than resize: the before layer stays the full width of the
        // card, so its photo is framed exactly like the after photo and the two
        // line up across the divider at every slider position.
        before.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
        before.style.webkitClipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
        divider.style.left = pct + '%';
      }
      range.addEventListener('input', update, { passive: true });
      update();
    });

    /* ---------------- Service-area map ---------------- */
    var infoCity = document.getElementById('mapInfoCity');
    var infoCopy = document.getElementById('mapInfoCopy');
    var hotspots = document.querySelectorAll('.map-hotspot');
    hotspots.forEach(function (hotspot) {
      function activate() {
        hotspots.forEach(function (h) { h.classList.remove('is-active'); });
        hotspot.classList.add('is-active');
        if (infoCity) infoCity.textContent = hotspot.dataset.city || '';
        if (infoCopy) infoCopy.textContent = hotspot.dataset.copy || '';
        track('service_area_click', { label: hotspot.dataset.city || '' });
      }
      hotspot.addEventListener('click', activate);
      hotspot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
      });
    });

    /* ---------------- Hero video ---------------- */
    var heroVideo = document.querySelector('.hero-video');
    if (heroVideo && 'IntersectionObserver' in window) {
      var videoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) heroVideo.play().catch(function () { });
          else heroVideo.pause();
        });
      }, { threshold: 0.05 });
      videoObserver.observe(heroVideo);
    }

    /* ---------------- FAQ accordion ---------------- */
    document.querySelectorAll('.faq-q').forEach(function (btn) {
      var item = btn.closest('.faq-item');
      var answer = item.querySelector('.faq-a');
      btn.setAttribute('aria-expanded', 'false');
      if (answer && !answer.id) answer.id = 'faq-a-' + Math.random().toString(36).slice(2, 8);
      if (answer) btn.setAttribute('aria-controls', answer.id);
      btn.addEventListener('click', function () {
        var open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        if (open) track('faq_open', { label: btn.textContent.trim().slice(0, 60) });
      });
    });

    /* ---------------- Project interest from a service link ----------------
       Buildertrend's form lives in an iframe on their own domain, so nothing
       here can pre-select its Project Type menu — browsers forbid it. What we
       can still do is record which service brought the visitor here, so the
       reporting shows it without asking them the same question twice. */
    var arrivedFor = new URLSearchParams(location.search).get('project');
    if (arrivedFor && PROJECT_TYPES.indexOf(arrivedFor) !== -1) {
      track('project_interest', { label: arrivedFor });
    }

    /* Service cards elsewhere on the site carry the choice to the form. */
    document.querySelectorAll('[data-project-link]').forEach(function (link) {
      link.addEventListener('click', function () {
        try { sessionStorage.setItem('reduxProjectType', link.dataset.projectLink); } catch (e) { }
        track('service_cta_click', { label: link.dataset.projectLink });
      });
    });

    /* The cross-origin form owns validation and submission. Height changes
       are layout signals, never proof that a lead was submitted. */
    var btFrame = document.getElementById('btIframe');
    if (btFrame) {
      var btTouched = false;
      window.addEventListener('blur', function () {
        setTimeout(function () {
          if (!btTouched && document.activeElement === btFrame) {
            btTouched = true;
            track('contact_form_start', { label: 'buildertrend' });
          }
        }, 0);
      });

      if ('IntersectionObserver' in window) {
        var formSeen = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              track('contact_form_view', { label: 'buildertrend' });
              formSeen.disconnect();
            }
          });
        }, { threshold: 0.3 });
        formSeen.observe(btFrame);
      }
    }

    /* ---------------- Sticky conversion bar ---------------- */
    var onContact = current === 'contact.html' || current === 'contact';
    var stickyClosed = false;
    try { stickyClosed = sessionStorage.getItem('reduxStickyClosed') === '1'; } catch (e) { }
    if (!onContact && !stickyClosed) {
      var bar = document.createElement('div');
      bar.className = 'sticky-cta';
      bar.innerHTML =
        '<div class="sticky-cta-inner">' +
        '<div class="sticky-cta-copy"><strong>Planning a remodel in DC, Maryland or Northern Virginia?</strong>' +
        '<span>Free consultation — no obligation, no pressure.</span></div>' +
        '<div class="sticky-cta-actions">' +
        '<a class="btn btn-primary" href="contact.html" data-cta="sticky-form">Get My Free Estimate</a>' +
        '<a class="btn btn-outline" href="tel:+14102995938" data-cta="sticky-call">Call (410) 299-5938</a>' +
        '</div>' +
        '<button class="sticky-cta-close" type="button" aria-label="Close">×</button>' +
        '</div>';
      document.body.appendChild(bar);

      bar.querySelector('.sticky-cta-close').addEventListener('click', function () {
        stickyClosed = true;
        bar.classList.remove('is-visible');
        document.body.classList.remove('has-sticky-cta');
        try { sessionStorage.setItem('reduxStickyClosed', '1'); } catch (e) { }
      });

      var showBar = function () {
        if (!stickyClosed && window.scrollY > 600) {
          bar.classList.add('is-visible');
          document.body.classList.add('has-sticky-cta');
        } else {
          bar.classList.remove('is-visible');
          document.body.classList.remove('has-sticky-cta');
        }
      };
      window.addEventListener('scroll', showBar, { passive: true });
      showBar();
    }

    /* ---------------- Click tracking ---------------- */
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('a, button') : null;
      if (!el) return;
      var href = el.getAttribute('href') || '';

      if (href.indexOf('tel:') === 0) {
        track('phone_call_click', { label: el.dataset.cta || 'phone' });
      } else if (href.indexOf('mailto:') === 0) {
        track('email_click', { label: 'email' });
      } else if (href.indexOf('contact') !== -1) {
        track('contact_cta_click', {
          label: el.dataset.cta || el.textContent.trim().slice(0, 40),
          page: current
        });
      } else if (/^https?:/.test(href) && href.indexOf(location.hostname) === -1) {
        track('outbound_click', { label: (href.split('/')[2] || '') });
      }
    }, true);

    /* ---------------- Scroll depth ---------------- */
    var marks = [25, 50, 75, 90];
    var hit = {};
    window.addEventListener('scroll', function () {
      var doc = document.documentElement;
      var total = (doc.scrollHeight - window.innerHeight);
      if (total < 200) return;
      var pct = Math.round((window.scrollY / total) * 100);
      marks.forEach(function (m) {
        if (pct >= m && !hit[m]) {
          hit[m] = true;
          track('scroll_depth', { label: m + '%', page: current });
        }
      });
    }, { passive: true });
  });
})();

/* ====================================================================
   CLICK-TO-PLAY YOUTUBE
   The page ships only a thumbnail. The player is built on click, so no
   YouTube script or cookie is loaded for visitors who never press play.
   Uses youtube-nocookie.
   ==================================================================== */
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else { fn(); }
  }

  ready(function () {
    var frames = document.querySelectorAll('.video-embed[data-yt]');
    if (!frames.length) return;

    Array.prototype.forEach.call(frames, function (box) {
      var id = box.getAttribute('data-yt');
      if (!id) return;

      function play() {
        if (box.classList.contains('is-playing')) return;
        box.classList.add('is-playing');

        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
                     '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        iframe.title = box.getAttribute('data-yt-title') || 'Redux LLC video';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

        box.innerHTML = '';
        box.appendChild(iframe);

        if (typeof window.reduxTrack === 'function') {
          window.reduxTrack('video_play', { label: box.getAttribute('data-yt-title') || id });
        }
      }

      box.addEventListener('click', play);
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          play();
        }
      });
    });
  });
})();

/* Hero project picker -> contact form with the project pre-picked */
(function () {
  var form = document.getElementById('heroQuote');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = form.querySelector('select').value;
    try { sessionStorage.setItem('reduxProjectType', v); } catch (err) { }
    window.location.href = 'contact.html?project=' + encodeURIComponent(v) + '#project-request';
  });
})();
