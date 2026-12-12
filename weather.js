const safe = (v) =>
  String(v ?? "—").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const num = (v, u = "") => (Number.isFinite(v) ? v.toFixed(1) + u : "—");
const time = (t) =>
  Number.isFinite(Date.parse(t))
    ? new Date(Date.parse(t) + 32400000)
        .toISOString()
        .slice(5, 16)
        .replace("T", " ")
    : "—";
const land = {
  188: "성산",
  725: "우도",
  892: "성산수산",
  781: "구좌",
  792: "표선",
  861: "제주김녕",
};
const sea = {
  22469: "우도",
  699903: "성산포",
  22517: "하도",
  22495: "신산",
  22491: "김녕",
};
const css = `
.wx{font-variant-numeric:tabular-nums;line-height:1.55;min-width:0}
.wx .bar{display:flex;align-items:center;flex-wrap:wrap;gap:9px;justify-content:space-between}
.wx h3{font-size:19px;letter-spacing:-.04em;margin:22px 0 10px}
.wx .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:12px;margin:14px 0}
.wx article,.wx .notice{padding:17px;border-radius:13px;background:var(--bg);border:1px solid var(--line)}
.wx .value{font-size:34px;letter-spacing:-.05em;font-weight:700;margin:10px 0 3px}
.wx small{font-size:13px}.wx .warn{color:#ffbf72}body.light .wx .warn{color:#934300}
.wx .notice{border-left:4px solid currentColor;margin:15px 0}
.wx .scroll{overflow:auto}.wx table{border-collapse:collapse;white-space:nowrap;width:100%;font-size:14px}
.wx th,.wx td{padding:10px 12px;text-align:right;border-bottom:1px solid var(--line)}
.wx th{font-size:13px;color:var(--muted)}.wx tr>:first-child{text-align:left;position:sticky;left:0;background:var(--panel)}
.wx button,.wx select{font:inherit;font-size:14px;border-radius:9px;border:1px solid var(--line);background:var(--bg);padding:9px;color:var(--text)}
.wx button:hover,.wx button[aria-pressed=true]{color:var(--accent);border-color:var(--accent)}
.wx svg{display:block;width:100%;height:148px;color:var(--accent)}
.wx .err:not(:empty){padding:12px 0}
@media(max-width:650px){.wx{margin:-10px}.wx .value{font-size:28px}}
`;
export function openWeather(host, db, manual) {
  host.innerHTML =
    "<style>" +
    css +
    '</style><div class="wx"><div class="bar"><span>JEJU EAST　/　기상청 · KST</span><div><button class="reload">새로고침</button> <button class="manual">수동 기록 열기</button></div></div><div role="status" class="err warn"></div><div class="output"></div></div><details hidden><summary>수동 관측 기록</summary><div></div></details>';
  const q = (s) => host.querySelector(s),
    out = q(".output"),
    err = q(".err");
  let busy = false,
    closed = false,
    chosen = "725",
    loaded = false;
  q(".manual").onclick = () => {
    const box = q("details");
    if (!loaded) {
      loaded = true;
      manual(box.querySelector("div"));
    }
    box.hidden = false;
    box.open = true;
    box.scrollIntoView({ behavior: "smooth" });
  };
  function paint(d) {
    const now = Date.parse(d.now),
      age = (t) => (now - Date.parse(t)) / 60000;
    const stale = (t, max) =>
      !Number.isFinite(age(t)) || age(t) > max || age(t) < -2;
    const lookup = (rows, k) => rows?.find((x) => x.station_id === k) || {};
    const log = (k) => d.logs?.find((x) => x.dataset === k);
    const status = (k, max) => {
      const l = log(k);
      return !l
        ? "기록 없음"
        : !l.success
          ? "수집 오류"
          : stale(l.started_at, max)
            ? "갱신 지연"
            : "수집 성공";
    };
    const tag = (t, max) =>
      !t ? "자료 없음" : stale(t, max) ? "관측 지연" : "";
    const card = (k, marine = false) => {
      const x = lookup(marine ? d.marine : d.land, k),
        t = x.observed_at;
      return (
        '<article><div class="bar"><b>' +
        (marine
          ? "우도 파고부이"
          : land[k] + " · " + (k === "188" ? "신산리" : "연평리")) +
        '</b><span class="warn">' +
        tag(t, marine ? 90 : 15) +
        '</span></div><div class="value">' +
        (marine ? num(x.wave_height, " m") : num(x.temperature, " ℃")) +
        "</div>" +
        (marine
          ? "유의파고 · 수온 " + num(x.water_temperature, " ℃")
          : safe(x.wind_direction_ko) +
            " " +
            num(x.wind_speed, " m/s") +
            " · 습도 " +
            num(x.humidity, "%")) +
        "<br><small>관측 " +
        time(t) +
        "</small></article>"
      );
    };
    function table(m) {
      const ids = m
        ? ["22469", "699903", "22517", "22495", "22491"]
        : ["188", "725", "892", "781", "792", "861"];
      const fields = m
        ? ["유의파고 m", "수온 ℃", "풍향 °", "풍속 m/s", "돌풍 m/s", "기온 ℃"]
        : [
            "기온 ℃",
            "풍향",
            "풍속 1분 m/s",
            "풍속 10분 m/s",
            "순간최대 m/s",
            "습도 %",
            "강수 1시간 mm",
            "일 강수 mm",
          ];
      return (
        "<h3>" +
        (m ? "해양 관측" : "육상 관측") +
        '</h3><div class="scroll"><table><thead><tr>' +
        ["지점", ...fields, "관측 KST", "저장 KST"]
          .map((v) => "<th>" + v + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        ids
          .map((k) => {
            const x = lookup(m ? d.marine : d.land, k);
            const a = m
              ? [
                  x.wave_height,
                  x.water_temperature,
                  x.wind_direction,
                  x.wind_speed,
                  x.wind_gust,
                  x.air_temperature,
                ]
              : [
                  x.temperature,
                  x.wind_direction_ko,
                  x.wind_speed,
                  x.wind_speed_10m,
                  x.wind_gust,
                  x.humidity,
                  x.rainfall_60m,
                  x.rainfall_day,
                ];
            return (
              "<tr><td>" +
              (m ? sea : land)[k] +
              " <small>" +
              k +
              "</small></td>" +
              a
                .map(
                  (v) =>
                    "<td>" +
                    (typeof v === "string" ? safe(v) : num(v)) +
                    "</td>",
                )
                .join("") +
              '<td class="warn">' +
              tag(x.observed_at, m ? 90 : 15) +
              " " +
              time(x.observed_at) +
              "</td><td>" +
              time(x.collected_at) +
              "</td></tr>"
            );
          })
          .join("") +
        "</tbody></table></div>"
      );
    }
    const w = d.warning,
      ws = status("warning_now", 15);
    const state =
      ws !== "수집 성공"
        ? ws + " · 마지막 저장값 참고"
        : !w
          ? "자료 없음"
          : stale(w.checked_at, 15)
            ? "조회 지연"
            : w.matched_count + "건 일치";
    const warnings = (w?.warning_data || [])
      .map(
        (v) =>
          "<div>" +
          safe(v.name) +
          " · " +
          safe(v.kind) +
          " " +
          safe(v.level) +
          " · " +
          safe(v.command) +
          " | 발효 " +
          time(v.effective_at) +
          " | 해제예고 " +
          safe(v.release_hint) +
          "</div>",
      )
      .join("");
    out.innerHTML =
      "<small>화면 조회 " +
      time(d.now) +
      ' · 5분마다 새로고침</small><div class="notice warn"><b>제주 특보 확인 필요 · ' +
      safe(state) +
      "</b><br><small>마지막 저장 자료 " +
      time(w?.checked_at) +
      " · 발효 여부는 기상청에서 확인하세요.</small>" +
      warnings +
      '</div><div class="cards">' +
      card("188") +
      card("725") +
      card("22469", true) +
      '</div><div class="bar"><h3>최근 24시간</h3><select aria-label="추이 항목"><option value="725">우도 풍속</option><option value="188">성산 풍속</option><option value="22469">우도 유의파고</option></select></div><article class="chart"></article>' +
      table(false) +
      table(true) +
      '<small>— 자료 없음 · 각 지점의 관측값이며 실제 운항 해역과 다를 수 있습니다.</small><h3>최근 수집 기록</h3><div class="cards">' +
      [
        ["육상", "aws_minute", 15],
        ["해양", "marine", 45],
        ["특보", "warning_now", 15],
      ]
        .map(([title, k, max]) => {
          const l = log(k),
            s = status(k, max);
          return (
            "<article>" +
            title +
            ' · <span class="' +
            (s === "수집 성공" ? "" : "warn") +
            '">' +
            s +
            "</span><br><small>" +
            time(l?.started_at) +
            " · " +
            safe(l?.attempt_count) +
            "회 시도<br>신규 " +
            safe(l?.saved_rows) +
            "건 " +
            safe(l?.error_code || "") +
            "</small></article>"
          );
        })
        .join("") +
      "</div>";
    const select = q("select");
    select.value = chosen;
    select.onchange = () => {
      chosen = select.value;
      const pts = (d.history || []).filter(
        ([k, t, v]) =>
          k === chosen && Number.isFinite(v) && age(t) >= 0 && age(t) <= 1440,
      );
      const chart = q(".chart");
      if (!pts.length) {
        chart.textContent = "최근 24시간 관측자료 없음";
        return;
      }
      const wave = chosen === "22469",
        u = wave ? " m" : " m/s",
        values = pts.map((p) => p[2]),
        max = Math.max(...values),
        top = max || 1;
      let prev,
        lines = "",
        dots = "";
      for (const [, t, v] of pts) {
        const x = 5 + 790 * (1 - age(t) / 1440),
          y = 138 - (126 * v) / top;
        if (prev && Date.parse(t) - prev.ms <= (wave ? 45 : 10) * 60000)
          lines +=
            '<line x1="' +
            prev.x +
            '" x2="' +
            x +
            '" y1="' +
            prev.y +
            '" y2="' +
            y +
            '" stroke="currentColor" stroke-width="2"/>';
        dots +=
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" fill="currentColor" r="3"><title>' +
          time(t) +
          " · " +
          num(v, u) +
          "</title></circle>";
        prev = { x, y, ms: Date.parse(t) };
      }
      chart.innerHTML =
        '<div class="bar"><b>최저 ' +
        num(Math.min(...values), u) +
        "　최고 " +
        num(max, u) +
        "</b><small>" +
        pts.length +
        '개 관측값</small></div><svg role="img" aria-label="' +
        select.selectedOptions[0].textContent +
        ' 변화" viewBox="0 0 800 150" preserveAspectRatio="none"><path d="M5 12H795 M5 75H795 M5 138H795" stroke="var(--line)"/>' +
        lines +
        dots +
        '</svg><div class="bar"><small>24시간 전</small><small>12시간 전</small><small>조회 시각</small></div>';
    };
    select.onchange();
  }
  async function refresh() {
    if (busy || closed) return;
    busy = true;
    q(".reload").disabled = true;
    err.textContent = "조회 중…";
    try {
      const { data, error } = await db.rpc("udo_weather_board_024");
      if (closed) return;
      if (error || !data?.now) throw Error();
      paint(data);
      err.textContent = "";
    } catch {
      if (!closed) {
        out.replaceChildren();
        err.textContent =
          "관측 조회 실패 · 로그인과 직원 권한, 조회 SQL 적용 여부를 확인해 주세요.";
      }
    } finally {
      busy = false;
      if (!closed) q(".reload").disabled = false;
    }
  }
  q(".reload").onclick = refresh;
  refresh();
  const timer = setInterval(() => {
    if (!document.hidden && host.isConnected) refresh();
  }, 300000);
  return () => {
    closed = true;
    clearInterval(timer);
  };
}
