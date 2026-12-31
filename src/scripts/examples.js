const $ = (s) => document.querySelector(s);
const current = $("main").dataset.pay;
function simulate(i) {
  const cls = current === "R04";
  const msg = cls
    ? [
        "결제예정액과 내부 기록이 일치합니다.",
        "내부 기록이 예정액보다 5,000달러 적습니다. 최신 명세와 내부 반영 시각을 대조합니다.",
        "내부 기록을 찾지 못했습니다. 차액을 계산하기 전에 해당 결제일의 내역이 등록됐는지 확인합니다.",
      ]
    : [
        "접수부터 응답 확인까지 처리 이력이 이어집니다.",
        "송신은 완료됐지만 응답이 아직 없습니다. 거래번호로 응답 수신 기록과 처리 상태를 확인합니다.",
        "가상 대기 건수가 2건에서 18건으로 늘었습니다. 해당 거래와 같은 구간에서 송신을 기다리는 요청을 함께 점검합니다.",
      ];
  const box = (title, arr) =>
    "<div><h3>" +
    title +
    "</h3><dl>" +
    arr
      .map(([a, b]) => "<div><dt>" + a + "</dt><dd>" + b + "</dd></div>")
      .join("") +
    "</dl></div>";
  const grid = cls
    ? '<div class="demo recon">' +
      box("수신한 결제예정내역", [
        ["결제일", "6월 15일"],
        ["통화", "USD"],
        ["예정액", "100,000"],
      ]) +
      box("내부 결제자금 기록", [
        ["대사 기준", "6월 15일 · USD"],
        ["기록 금액", ["100,000", "95,000", "내역 없음"][i]],
        ["금액 차이", ["0 USD", "5,000 USD", "계산 보류"][i]],
      ]) +
      "</div>"
    : '<div class="track">' +
      ["요청 접수", "대외 송신", "응답 확인", "결과 반영"]
        .map((t, j) => {
          let v = [
            ["09:00", "09:01", "09:02", "09:03"],
            ["09:00", "09:01", "응답 대기", "미도달"],
            ["09:00", "송신 대기", "미도달", "미도달"],
          ][i][j];
          return (
            '<div class="' +
            (v.includes("대기") ? "delayed" : v === "미도달" ? "future" : "") +
            '"><small>0' +
            (j + 1) +
            "</small><h3>" +
            t +
            "</h3><b>" +
            v +
            "</b></div>"
          );
        })
        .join("") +
      "</div>";
  $("#display").innerHTML =
    grid +
    '<div class="result ' +
    (i ? "warn" : "") +
    '"><strong>' +
    (cls
      ? ["대사 일치", "차액 발생", "비교 보류"]
      : ["처리 완료", "개별 거래 확인", "대기열 확인"])[i] +
    "</strong>" +
    msg[i] +
    "</div>";
}
function example(i) {
  document.querySelectorAll("[data-sim]").forEach((el, j) => {
    el.classList.toggle("on", j === i);
    el.setAttribute("aria-pressed", i === j);
  });
  if (current !== "R01") return simulate(i);
  const row = (tag, val, err) =>
    '<div class="' +
    (err ? "bad" : "") +
    '">&lt;' +
    tag +
    "&gt;<b>" +
    val +
    "</b>&lt;/" +
    tag +
    "&gt;</div>";
  const msg = [
    "거래번호와 금액, 통화가 모두 일치합니다.",
    "100,000원이 10,000원으로 바뀌었습니다. 금액 변환 규칙과 단위를 확인합니다.",
    "거래번호가 비어 있어 원래 요청과 연결할 수 없습니다. 필수 항목의 입력과 매핑을 확인합니다.",
  ];
  $("#display").innerHTML =
    '<div class="demo"><div><h3>기존 거래 항목<span>변환 전</span></h3><dl><div><dt>거래번호</dt><dd>TX-001</dd></div><div><dt>금액</dt><dd>100,000</dd></div><div><dt>통화</dt><dd>KRW</dd></div></dl></div><div class="xml"><h3>XML 예시<span>변환 후</span></h3><code>&lt;Payment&gt;' +
    row("Ref", i === 2 ? "" : "TX-001", i === 2) +
    row("Amount", i === 1 ? "10000" : "100000", i === 1) +
    row("Currency", "KRW", false) +
    '&lt;/Payment&gt;</code></div></div><div class="result ' +
    (i ? "warn" : "") +
    '"><strong>' +
    (i ? "!　확인 필요" : "✓　세 항목 일치") +
    "</strong>" +
    msg[i] +
    "</div>";
}

if ($("#display")) {
  example(0);
  document
    .querySelectorAll("[data-sim]")
    .forEach((b) =>
      b.addEventListener("click", () => example(Number(b.dataset.sim))),
    );
}
