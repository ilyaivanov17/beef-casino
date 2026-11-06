(function () {
  "use strict";

  var promo = document.getElementById("affiliate-timed-promo");
  if (!promo) return;

  var delay = Math.max(0, Number(promo.getAttribute("data-delay-ms")) || 30000);
  var startedKey = "beefCasinoAffiliatePromoStartedAt";
  var shownKey = "beefCasinoAffiliatePromoShown";
  var dismissedKey = "beefCasinoAffiliatePromoDismissed";
  var storage = null;

  try {
    storage = window.sessionStorage;
  } catch (error) {
    storage = null;
  }

  function read(key) {
    try {
      return storage ? storage.getItem(key) : null;
    } catch (error) {
      return null;
    }
  }

  function write(key, value) {
    try {
      if (storage) storage.setItem(key, value);
    } catch (error) {
      // The promo still works for this page when storage is unavailable.
    }
  }

  if (read(shownKey) === "1" || read(dismissedKey) === "1") return;

  var startedAt = Number(read(startedKey));
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    startedAt = Date.now();
    write(startedKey, String(startedAt));
  }

  var cookieBanner = document.getElementById("cookie-banner");
  var timer = null;
  var observer = null;

  function cookieConsentIsOpen() {
    return Boolean(cookieBanner && !cookieBanner.classList.contains("hidden"));
  }

  function clearTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function showPromo() {
    clearTimer();
    if (read(shownKey) === "1" || read(dismissedKey) === "1") return;
    if (document.visibilityState !== "visible" || cookieConsentIsOpen()) return;

    promo.hidden = false;
    write(shownKey, "1");
    if (observer) observer.disconnect();
  }

  function schedulePromo() {
    clearTimer();
    if (read(shownKey) === "1" || read(dismissedKey) === "1") return;
    if (document.visibilityState !== "visible" || cookieConsentIsOpen()) return;

    var remaining = Math.max(0, delay - (Date.now() - startedAt));
    timer = window.setTimeout(showPromo, remaining);
  }

  function dismissPromo() {
    write(dismissedKey, "1");
    promo.hidden = true;
    clearTimer();
    if (observer) observer.disconnect();
  }

  var closeButton = promo.querySelector("[data-affiliate-popup-close]");
  var cta = promo.querySelector("[data-affiliate-cta='timed-popup']");

  if (closeButton) closeButton.addEventListener("click", dismissPromo);
  if (cta) cta.addEventListener("click", dismissPromo);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") schedulePromo();
    else clearTimer();
  });

  if (cookieBanner && typeof MutationObserver !== "undefined") {
    observer = new MutationObserver(function () {
      if (cookieConsentIsOpen()) clearTimer();
      else schedulePromo();
    });
    observer.observe(cookieBanner, {
      attributes: true,
      attributeFilter: ["class", "hidden"]
    });
  }

  schedulePromo();
})();
