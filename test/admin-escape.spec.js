import { expect, it } from "vitest";
import { call, env } from "./call.js";

// /submit 은 누구나 부를 수 있다. 보낸 값이 관리자 화면에서 태그로 살아나면 응답 전체가 샌다.
it("외부에서 보낸 값은 관리자 목록과 상세에서 태그로 살아나지 않는다", async () => {
  const mark = (at) => `<img src=x data-at="${at}">`;
  const send = (id, step) => call("/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "xss-test" },
    body: JSON.stringify({
      id, step, of: 2, done: true, name: mark("name"), at: mark("at"),
      total: mark("total"), grade: mark("grade"), gates: [mark("gate")], warns: [mark("warn")],
      breakdown: { A: [mark("got"), mark("max")] },
      labeled: [{ q: mark("q"), ans: mark("ans") }],
      timing: { p1: mark("timing") },
      answers: { P01: mark("answer"), [mark("key")]: mark("value"), D_h: mark("height"), E01: [mark("skill")] },
      saju: {
        pillars: { year: mark("year") }, hasTime: true, raw: mark("raw"),
        relations: [mark("relation")], wx: { 木: mark("wx") },
      },
    }),
  });
  // 같은 이름 두 건이라야 목록의 대표 줄과 묶음 줄이 모두 그려진다.
  expect((await send("xss1", 1)).status).toBe(200);
  expect((await send("xss2", 2)).status).toBe(200);

  for (const path of ["/admin", "/admin/xss1", "/admin/xss2"]) {
    const res = await call(path, { headers: { Authorization: `Bearer ${env.ADMIN_KEY}` } });
    expect(res.status, path).toBe(200);
    const html = await res.text();
    expect(html, path).toContain("&lt;img");
    expect([...html.matchAll(/<img[^>]*data-at="([^"]*)"/g)].map((m) => m[1]), path).toEqual([]);
  }
});
