const esc = (v) =>
  String(v ?? "—").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const date = (t) =>
  Number.isFinite(Date.parse(t))
    ? new Date(Date.parse(t) + 32400000)
        .toISOString()
        .slice(5, 16)
        .replace("T", " ")
    : "—";
const val = (v) => (Number.isFinite(v) ? v.toFixed(1) : "—");
const link =
  "https://www.weather.go.kr/w/wnuri-sfct/today/short-term.do?unit=m%2Fs&btmArea=12B10301&midArea=12B10300&topArea=12B30000";
const table = (cols, rows) =>
  '<div class="wh-scroll"><table><thead><tr>' +
  cols
    .split("|")
    .map((c) => "<th>" + c + "</th>")
    .join("") +
  "</tr></thead><tbody>" +
  rows
    .map(
      (row) =>
        "<tr>" + row.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>",
    )
    .join("") +
  "</tbody></table></div>";
export function start(root, db, go) {
  root.className = "wh";
  root.innerHTML = `<style>
 .wh{min-width:0;margin-bottom:22px;font-variant-numeric:tabular-nums}
 .wh .wh-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
 .wh button{padding:7px 10px;font-size:14px}
 .wh button[aria-pressed=true]{color:var(--accent);border-color:var(--accent);background:var(--bg)}
 .wh .wh-title{margin:14px 0 6px;font-size:clamp(18px,2.2vw,25px);letter-spacing:-.04em}
 .wh .wh-alert{border-left:3px solid currentColor;padding:9px 12px;background:var(--bg);color:#ffc080;border-radius:6px;margin:12px 0;font-size:14px}
 body.light .wh .wh-alert{color:#904000}
 .wh .wh-scroll{overflow:auto;max-height:324px;margin:12px 0}
 .wh table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:14px}
 .wh th,.wh td{padding:10px 7px;text-align:right;border-bottom:1px solid var(--line)}
 .wh th{font-size:12px;color:var(--muted);position:sticky;top:0;background:var(--panel)}
 .wh tr>:first-child{text-align:left;position:sticky;left:0;background:var(--panel);color:var(--accent);font-weight:bold}
 .wh .wh-slide{min-height:245px}
 .wh a{color:var(--accent);font-size:13px}
 .wh small{font-size:13px}
 .wh .wh-slide{height:392px;overflow:auto;scrollbar-gutter:stable}
 .wh .wh-scroll{max-height:310px}
 .wh .wh-scroll th{z-index:1}
 .wh .wh-scroll th:first-child{z-index:2}
 .wh td{padding:8px 6px}
 .wh [data-sync]{font-size:12px;font-weight:400;color:var(--muted)}
 .wh .wh-alert{min-height:42px;line-height:1.55}
 .wh .wh-alert[data-state=ok]{color:var(--accent)}
 .wh .wh-alert[data-state=error],.wh .bad{color:#ffb091}
 body.light .wh .wh-alert[data-state=error],body.light .wh .bad{color:#a23612}
 .wh [data-tab]{font-size:13px;padding:7px}
 .wh .wh-row>div{display:flex;flex-wrap:wrap;gap:4px}
 .wh [data-note]{max-width:100%;line-height:1.5}
 .wh .wh-slide+div{border-top:1px solid var(--line);padding-top:10px}
 .wh button:focus-visible{outline:2px solid var(--accent)}
 .wh .wh-row:first-of-type>span{font-weight:700}
 .wh [data-go]{font-size:13px}
 .wh thead th{background:var(--bg)}
 .wh .wh-row .sync04{display:flex;gap:6px;align-items:center}
 @container(max-width:520px){.wh .wh-slide{height:370px}.wh .wh-scroll{max-height:265px}.wh td{font-size:13px}.wh .wh-title{font-size:17px}}
 </style><div class="wh-row"><span>기상 및 해상 환경　·　기상청 KST</span><div class="sync04"><small data-sync>조회 중…</small><button data-refresh aria-label="기상 새로고침">↻</button><button data-go>기상 상세 ↗</button></div></div>
 <div class="wh-alert" role="status">특보 조회 중…</div>
 <div class="wh-row"><div>${["해상 단기예보", "육상 관측", "해양 관측"].map((v, i) => '<button data-tab="' + i + '">' + v + "</button>").join(" ")}</div><div><button aria-label="이전" data-prev>‹</button> <button data-play></button> <button aria-label="다음" data-next>›</button></div></div>
 <div class="wh-slide"></div><div class="wh-row"><small data-note></small><a href="${link}" target="_blank" rel="noopener">날씨누리 해상예보 ↗</a></div>`;
  const q = (s) => root.querySelector(s);
  let page = 0,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    dead = false,
    busy = false,
    d,
    failed = false;
  function draw() {
    for (const b of root.querySelectorAll("[data-tab]"))
      b.setAttribute("aria-pressed", String(+b.dataset.tab === page));
    q("[data-play]").textContent = paused ? "자동 재생" : "일시정지";
    const panel = q(".wh-slide");
    const heading = [
      "[제주도동부앞바다] 날씨 전망",
      "제주 동부 주변 · 육상 관측",
      "제주 동부 주변 · 해양 관측",
    ][page];
    let html = '<h2 class="wh-title">' + heading + "</h2>";
    if (!d) {
      panel.innerHTML =
        html +
        (failed
          ? "조회 실패 · 직원 권한과 조회 SQL을 확인해 주세요."
          : "불러오는 중…");
      return;
    }
    const age = (t) => Number.isFinite(Date.parse(t))?(Date.parse(d.now)-Date.parse(t))/60000:Infinity;
    const last = (k) => d.logs?.find((x) => x.dataset === k);
    const w = d.warning,
      l = last("warning_now");
    const message = !l
      ? "수집 기록 없음"
      : !l.success
        ? "수집 오류 · " +
          date(l.started_at) +
          " · " +
          (l.error_code === "timeout" ? "시간 초과" : "확인 필요")
        : !w || !Number.isInteger(w.matched_count) ? "자료 미확인" : age(w.checked_at) > 15 || age(l.started_at)>15
          ? "갱신 지연"
          : "제주 관련 후보 " + w.matched_count + "건";
    q(".wh-alert").dataset.state=message.startsWith("제주") && w.matched_count===0?"ok":!l?.success?"error":"warn";
    q(".wh-alert").textContent =
      "기상특보 · " +
      message +
      "　|　마지막 저장 " +
      date(w?.checked_at) +
      " · 발효 여부 별도 확인";
    let note = "";
    if (page === 0) {
      const f = d.forecast?.region==="12B10301"?d.forecast:null;
      const status=!d.forecast_log?"실행 기록 없음":!d.forecast_log.success?"수집 오류":!f?"저장 자료 없음":age(f.collected_at)>90?"수집 지연":age(f.issued_at)>720?"발표 갱신 확인":"";
      const rows = (f?.periods || [])
        .filter((p) => Date.parse(p.at) + p.hours * 3600000 > Date.parse(d.now))
        .slice(0, 8);
      html +=
        "<small>해역 예보 · 발표 " +
        date(f?.issued_at) +
        " · 저장 " + date(f?.collected_at) + (status?' <b class="bad"> · '+status+'</b>':'') +
        "</small>";
      html += rows.length
        ? table(
            "날짜|구간|날씨|풍향|풍속 m/s|파고 m",
            rows.map((p) => [
              date(p.at).slice(0, 5),
              p.hours === 24
                ? "하루"
                : Number(date(p.at).slice(6, 8)) < 12
                  ? "오전"
                  : "오후",
              p.text,
              p.wind,
              p.lo + "~" + p.hi,
              p.min + "~" + p.max,
            ]),
          )
        : "<p>유효한 예보를 확인할 수 없습니다. 날씨누리에서 확인해 주세요.</p>";
      note = "예보 범위는 개별 관측 지점과 다를 수 있습니다.";
    } else {
      const a = page === 1,
        log = last(a ? "aws_minute" : "marine");
      const keys = a
        ? [
            ["725", "우도"],
            ["188", "성산"],
            ["892", "성산수산"],
          ]
        : [
            ["22469", "우도 파고부이"],
            ["699903", "성산포"],
          ];
      html +=
        "<small>지점별 실측 · " +
        (!log
          ? "기록 없음"
          : !log.success
            ? "수집 오류"
            : age(log.started_at) > (a ? 15 : 65)
              ? "갱신 지연"
              : "최근 수집 " + date(log.started_at)) +
        "</small>";
      html += table(
        "지점|기온 ℃|수온 ℃|유의파고 m|풍향|풍속 m/s|관측 KST",
        keys.map(([id, name]) => {
          const r =
            (a ? d.land : d.marine)?.find((x) => String(x.station_id) === id) || {};
          const deg = r.wind_direction;
          const compass =
            Number.isFinite(deg) && deg > 0 && deg < 360
              ? "북 북북동 북동 동북동 동 동남동 남동 남남동 남 남남서 남서 서남서 서 서북서 북서 북북서".split(
                  " ",
                )[Math.round(deg / 22.5) % 16] + "풍 "
              : "";
          const fields = [
            val(a ? r.temperature : r.air_temperature),
            a ? "—" : val(r.water_temperature),
            a ? "—" : val(r.wave_height),
            a
              ? r.wind_direction_ko
              : Number.isFinite(deg)
                ? compass + deg + "°"
                : "—",
            val(r.wind_speed),
          ];
          return [
            name + (!r.observed_at ? " · 미확인" : age(r.observed_at) > (a ? 15 : 65) ? " · 지연" : ""),
            ...fields,
            date(r.observed_at),
          ];
        }),
      );
      note = a
        ? "풍향·풍속은 1분 평균 · 성산은 신산리 관측소 · — 해당 관측값 없음"
        : "— 해당 관측값 없음 · 각 지점의 관측 시각 기준";
    }
    q("[data-note]").textContent = note;
    panel.innerHTML = html;
    panel.scrollTop=0;
    const sc=panel.querySelector('.wh-scroll');
    if(sc){sc.tabIndex=0;sc.setAttribute('aria-label',heading);sc.addEventListener('scroll',()=>{paused=true;q('[data-play]').textContent='자동 재생'},{once:true})}
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{transform:'translateX(10px)',opacity:.35},{transform:'none',opacity:1}],{duration:320});
  }
  function pick(n) {
    page = (n + 3) % 3;
    paused = true;
    draw();
  }
  root
    .querySelectorAll("[data-tab]")
    .forEach((b) => (b.onclick = () => pick(+b.dataset.tab)));
  q("[data-prev]").onclick = () => pick(page - 1);
  q("[data-next]").onclick = () => pick(page + 1);
  q("[data-play]").onclick = () => {
    paused = !paused;
    draw();
  };
  q("[data-go]").onclick = () => go("기상 및 해상 환경");
  q("[data-refresh]").onclick=load;
  async function load() {
    if (busy || dead || document.hidden) return;
    busy = true;
    q('[data-refresh]').disabled=true;
    q('[data-sync]').textContent='조회 중…';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const req=db.rpc("udo_weather_home_025");
      const r=await (req.abortSignal?req.abortSignal(controller.signal):req);
      if (dead) return;
      if (r.error || !r.data || !Number.isFinite(Date.parse(r.data.now))) throw Error();
      d = r.data;
      q('[data-sync]').textContent='조회 '+date(d.now);
      failed = false;
      draw();
    } catch {
      if (!dead) {
        failed = true;
        q('[data-sync]').textContent='조회 실패 · ↻ 재시도';
        q('.wh-alert').dataset.state='error';
        d = null;
        q(".wh-alert").textContent = "특보 조회 실패 · 발효 여부 확인 필요";
        q("[data-note]").textContent = "";
        draw();
      }
    } finally {
      clearTimeout(timeout);
      q('[data-refresh]').disabled=false;
      busy = false;
    }
  }
  draw();
  load();
  const tick = setInterval(() => {
    if (d && !paused && !document.hidden) {
      page = (page + 1) % 3;
      draw();
    }
  }, 3000);
  const poll = setInterval(load, 300000);
  document.addEventListener("visibilitychange", load);
  return () => {
    dead = true;
    clearInterval(tick);
    clearInterval(poll);
    document.removeEventListener("visibilitychange", load);
  };
}
