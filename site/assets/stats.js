// 쿠키 없는 방문 통계 (GoatCounter). CODE가 비어 있으면 아무것도 보내지 않는다.
// 켜는 법: 1) goatcounter.com에서 무료 계정을 만들고 사이트 코드(예: sajushopping)를 정한다.
//          2) 아래 CODE에 그 코드를 넣는다.  3) privacy.html에 방문 통계 문단을 넣는다.
//
// 받은 링크의 ?to=엄마&from=지수… 같은 값, 이름이 들어간 문서 제목은 보내지 않는다.
// - path: 경로만 (? 뒤 값 X)
// - title: 페이지마다 고정 이름 (document.title에는 호칭·이름이 들어갈 수 있다)
// - referrer: 다른 사이트에서 왔을 때만, 그 주소의 ? 뒤 값은 뺀다
// - q: count.js는 location.search를 통째로 보낸다 → 자동 집계를 끄고(no_onload) 보낼 주소에서
//      유입 표시(utm_source 등)만 남긴 뒤 직접 센다. 걸러 내지 못하면 보내지 않는다.
(function () {
  "use strict";
  var CODE = "sajushopping";
  var CAMPAIGN_KEYS = ["ref", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var ready = false;

  function pageTitle() {
    var p = window.location.pathname;
    if (/\/invite\/?$/.test(p)) return "나는 무슨 형일까?";
    if (/\/(index\.html)?$/.test(p)) return "홈 (선물 고르기)";
    return "사주쇼핑";
  }

  function cleanReferrer(r) {
    if (!r) return "";
    try {
      var u = new URL(r);
      if (u.hostname === window.location.hostname) return "";  // 우리 사이트 안에서 옮겨 다닌 건 빼고
      return u.origin + u.pathname;
    } catch (e) { return ""; }
  }

  /** 유입 표시만 남긴 쿼리 ("?utm_source=instagram" 또는 ""). */
  function campaignQuery() {
    var keep = [];
    new URLSearchParams(window.location.search).forEach(function (v, k) {
      if (CAMPAIGN_KEYS.indexOf(k.toLowerCase()) >= 0) keep.push(encodeURIComponent(k) + "=" + encodeURIComponent(v.slice(0, 60)));
    });
    return keep.length ? "?" + keep.join("&") : "";
  }

  /** 공유 버튼 같은 행동을 센다 (예: "share-kakao"). 통계가 꺼져 있으면 아무것도 안 한다. */
  window.sajuStats = function (name) {
    var gc = window.goatcounter;
    if (CODE && ready && gc && typeof gc.count === "function") {
      gc.count({ path: "event/" + name, title: name, event: true });
    }
  };

  if (!CODE) return;
  window.goatcounter = {
    no_onload: true,
    path: function () { return window.location.pathname; },
    title: function () { return pageTitle(); },
    referrer: function (r) { return cleanReferrer(r); }
  };
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://" + CODE + ".goatcounter.com/count");
  s.onload = function () {
    var gc = window.goatcounter;
    if (!gc || typeof gc.url !== "function" || typeof gc.count !== "function") return;
    var build = gc.url;
    gc.url = function (vars) {
      var url = build(vars);
      if (!url) return url;
      try {
        var u = new URL(url, window.location.href);
        u.searchParams.set("q", campaignQuery());
        return u.toString();
      } catch (e) {
        return undefined;  // 걸러 내지 못하면 보내지 않는다
      }
    };
    ready = true;
    gc.count();
  };
  document.head.appendChild(s);
})();
