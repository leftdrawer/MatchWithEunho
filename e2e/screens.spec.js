import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

/**
 * 주요 화면을 폰(360/390/430)과 태블릿(768/1024) 너비에서 찍는다.
 * 움직임은 prefers-reduced-motion 으로 멈춰 기준 그림이 흔들리지 않게 한다.
 * 라이트 테마, 글자 배율 1. 실제 제출 주소로는 보내지 않는다.
 */
const SCREENS = ['intro', 'consent', 'you', 'gate', 'likert', 'attitude', 'chips', 'result'];

test.setTimeout(120_000);

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/)/.test(url)) return route.continue();
    return route.abort();
  });
});

test('주요 화면 기준 스크린샷', async ({ page }, testInfo) => {
  const audits = [];
  await page.goto('/index.html');
  await settle(page);

  const seen = new Set();
  for (let step = 0; step < 30 && seen.size < SCREENS.length; step++) {
    const key = await screenKey(page);
    if (key && !seen.has(key)) {
      seen.add(key);
      audits.push(await shoot(page, testInfo, key));
    }
    const kind = await pageKind(page);
    if (kind === 'result') break;
    if (kind === 'form') await fillForm(page);
    await leavePage(page);
    await settle(page);
  }

  expect([...seen].sort(), `마지막 화면: ${await marker(page)}`).toEqual([...SCREENS].sort());

  mkdirSync('test-results', { recursive: true });
  writeFileSync(
    `test-results/layout-audit-${testInfo.project.name}.json`,
    JSON.stringify(audits, null, 2),
  );

  const overflow = audits.flatMap((row) =>
    row.audit.overflow.map((item) => `${row.name}@${row.width}: ${item}`),
  );
  const overlap = audits.flatMap((row) =>
    row.audit.overlap.map((item) => `${row.name}@${row.width}: ${item}`),
  );
  const broken = audits.flatMap((row) =>
    row.audit.broken.map((item) => `${row.name}@${row.width}: ${item}`),
  );
  expect(overflow, `가로로 넘친 요소\n${overflow.join('\n')}`).toEqual([]);
  expect(overlap, `겹친 요소\n${overlap.join('\n')}`).toEqual([]);
  // 어절이 컨테이너보다 좁은데도 두 줄로 갈라지면 keep-all 이 깨진 것이다.
  expect(broken, `깨진 한국어 줄바꿈\n${broken.join('\n')}`).toEqual([]);
});

async function shoot(page, testInfo, name) {
  await settle(page);
  await fitViewport(page, testInfo);
  await settle(page);
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  await expect(page).toHaveScreenshot(`${name}.png`);
  const audit = await page.evaluate(auditLayout);
  return { name, width: testInfo.project.use.viewport.width, audit };
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('400 16px Pretendard'),
      document.fonts.load('700 32px Pretendard'),
      document.fonts.load('400 16px "Albert Sans"'),
      document.fonts.load('700 32px Fraunces'),
      document.fonts.load('400 12px "JetBrains Mono"'),
    ]);
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  });
  await expect.poll(async () => page.evaluate(() => document.fonts.check('400 16px Pretendard'))).toBe(true);
  // 글자가 늦게 들어오면 앱이 잡아 둔 무대 높이가 본문보다 짧다. 글꼴이 준비된 뒤 한 번 맞춘다.
  await page.evaluate(() => {
    const stage = document.getElementById('stage');
    const current = stage && stage.querySelector('.page');
    if (stage && current) stage.style.height = `${current.offsetHeight}px`;
  });
  await page.waitForFunction(() => {
    const stage = document.getElementById('stage');
    const current = stage && stage.querySelector('.page');
    if (!current || stage.querySelector('.ghost')) return false;
    const beam = document.querySelector('#next .fx-beam-wrap');
    if (beam && !beam.classList.contains('is-on')) return false;
    return Math.abs(stage.offsetHeight - current.offsetHeight) < 2;
  });
}

async function fitViewport(page, testInfo) {
  const { width, height: minHeight } = testInfo.project.use.viewport;
  const contentHeight = await page.evaluate(
    () => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
  );
  const height = Math.max(minHeight, contentHeight + 4);
  const size = page.viewportSize();
  if (!size || size.width !== width || size.height !== height) {
    await page.setViewportSize({ width, height });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function pageKind(page) {
  return page.evaluate(() => {
    const el = document.querySelector('#stage .page');
    if (!el) return 'none';
    if (el.querySelector('.intro')) return 'intro';
    if (el.querySelector('.consent')) return 'consent';
    if (el.querySelector('.gate')) return 'gate';
    if (el.querySelector('#res')) return 'result';
    return 'form';
  });
}

async function screenKey(page) {
  return page.evaluate(() => {
    const el = document.querySelector('#stage .page');
    if (!el) return null;
    if (el.querySelector('.intro')) return 'intro';
    if (el.querySelector('.consent')) return 'consent';
    if (el.querySelector('#res .bye')) return 'result';
    const title = el.querySelector('h2')?.textContent?.trim() || '';
    if (title === '당신은') return 'you';
    if (title === '가까워질 때') return 'likert';
    if (title === '생각과 태도') return 'attitude';
    if (title === '덤') return 'chips';
    const question = el.querySelector('.qq')?.textContent || '';
    if (question.includes('연락이 잘 안 되는')) return 'gate';
    return null;
  });
}

async function marker(page) {
  return page.evaluate(() => {
    const el = document.querySelector('#stage .page');
    if (!el) return '';
    const head = el.querySelector('h1, h2, .qq');
    return head ? head.textContent.trim() : el.innerText.slice(0, 40);
  });
}

// 화면 이동은 200ms 뒤에 시작되고, 그 뒤 약 460ms 동안 다음 입력을 무시한다.
// 한 번 눌러서 안 넘어가면 잠금이 풀린 뒤에 다시 누른다.
async function leavePage(page) {
  const before = await marker(page);
  await expect(async () => {
    if (await page.locator('.gate').count()) await page.locator('.yn label').nth(1).click();
    else await page.locator('#next').click();
    await expect.poll(() => marker(page), { timeout: 1_200 }).not.toBe(before);
    if (await page.locator('#warn.on').count()) {
      throw new Error(await page.locator('#warn').innerText());
    }
  }).toPass({ timeout: 8_000 });
}

async function fillForm(page) {
  for (let round = 0; round < 4; round++) {
    const texts = page.locator('.page .item:not(.hidden) input[type="text"]');
    const textCount = await texts.count();
    for (let i = 0; i < textCount; i++) {
      const input = texts.nth(i);
      if (!(await input.isVisible()) || (await input.inputValue())) continue;
      const name = await input.getAttribute('name');
      const mode = await input.getAttribute('inputmode');
      const max = await input.getAttribute('maxlength');
      let value = '홍길동';
      if (name === 'P01') value = '김은호';
      else if (mode === 'numeric' && max === '8') value = '19960929';
      else if (mode === 'numeric' && max === '4') value = '1426';
      else if (mode === 'numeric') value = name === 'D_w' ? '75' : '178';
      await input.fill(value);
    }

    const numbers = page.locator('.page .item:not(.hidden) input[type="number"]');
    const numberCount = await numbers.count();
    for (let i = 0; i < numberCount; i++) {
      const input = numbers.nth(i);
      if (!(await input.isVisible()) || (await input.inputValue())) continue;
      await input.fill('12');
    }

    const selects = page.locator('.page .item:not(.hidden) select');
    const selectCount = await selects.count();
    for (let i = 0; i < selectCount; i++) {
      const select = selects.nth(i);
      if (!(await select.isVisible())) continue;
      const current = await select.inputValue();
      if (current) continue;
      await select.selectOption({ index: 1 });
    }

    const likerts = page.locator('.page .item:not(.hidden) .likert');
    const likertCount = await likerts.count();
    for (let i = 0; i < likertCount; i++) {
      const group = likerts.nth(i);
      if (await group.locator('input:checked').count()) continue;
      await group.locator('label').nth(2).click();
    }

    const choices = page.locator('.page .item:not(.hidden) .c5');
    const choiceCount = await choices.count();
    for (let i = 0; i < choiceCount; i++) {
      const group = choices.nth(i);
      if (await group.locator('input:checked').count()) continue;
      await group.locator('label').first().click();
    }

    const chips = page.locator('.page .item:not(.hidden) > .chips');
    const chipCount = await chips.count();
    for (let i = 0; i < chipCount; i++) {
      const group = chips.nth(i);
      if (await group.locator('input:checked').count()) continue;
      await group.locator('label').first().click();
    }
  }
}

function auditLayout() {
  const vw = document.documentElement.clientWidth;
  const overflow = [];
  const overlap = [];
  const broken = [];
  const seen = new Set();

  const push = (list, key, text) => {
    if (seen.has(key)) return;
    seen.add(key);
    list.push(text);
  };

  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement)) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    if (rect.left < -1 || rect.right > vw + 1) {
      const label = `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 48)}`.replace(/\s+/g, '.');
      push(overflow, `o:${label}:${Math.round(rect.left)}`, `${label} left ${Math.round(rect.left)} right ${Math.round(rect.right)} vw ${vw}`);
    }
  }

  const groups = ['.likert', '.yn', '.chips', '.c5', '.bar .in'];
  for (const selector of groups) {
    for (const group of document.querySelectorAll(selector)) {
      const labels = [...group.querySelectorAll(':scope > label, :scope > button')];
      for (let i = 0; i < labels.length; i++) {
        for (let j = i + 1; j < labels.length; j++) {
          const a = labels[i].getBoundingClientRect();
          const b = labels[j].getBoundingClientRect();
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 2 && y > 2) {
            push(overlap, `p:${selector}:${i}:${j}`, `${selector} ${i}와 ${j}가 ${Math.round(x)}×${Math.round(y)} 겹침`);
          }
        }
      }
    }
  }

  const bar = document.querySelector('.bar')?.getBoundingClientRect();
  const page = document.querySelector('#stage .page');
  if (bar && page) {
    for (const el of page.querySelectorAll('p, h1, h2, label, input, select, textarea, li, button')) {
      if (!(el instanceof HTMLElement)) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      const x = Math.min(rect.right, bar.right) - Math.max(rect.left, bar.left);
      const y = Math.min(rect.bottom, bar.bottom) - Math.max(rect.top, bar.top);
      if (x > 4 && y > 4) {
        const text = (el.innerText || el.getAttribute('placeholder') || el.tagName).replace(/\s+/g, ' ').slice(0, 24);
        push(overlap, `b:${text}:${Math.round(rect.top)}`, `하단 막대가 "${text}"와 겹침`);
      }
    }
  }

  const wrap = document.querySelector('.wrap');
  const inner = document.querySelector('.bar .in');
  if (wrap && inner) {
    const pad = parseFloat(getComputedStyle(wrap).paddingLeft);
    const contentLeft = wrap.getBoundingClientRect().left + pad;
    const contentRight = wrap.getBoundingClientRect().right - parseFloat(getComputedStyle(wrap).paddingRight);
    const box = inner.getBoundingClientRect();
    if (Math.abs(contentLeft - box.left) > 1 || Math.abs(contentRight - box.right) > 1) {
      push(
        overlap,
        'align',
        `하단 단추 줄(${Math.round(box.left)}–${Math.round(box.right)})이 본문(${Math.round(contentLeft)}–${Math.round(contentRight)})과 어긋남`,
      );
    }
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const text = node.textContent || '';
    const parent = node.parentElement;
    if (parent && !parent.closest('script, style, textarea') && /[\uac00-\ud7a3]/.test(text)) {
      const style = getComputedStyle(parent);
      if (style.display !== 'none' && style.visibility !== 'hidden') {
        for (const match of text.matchAll(/[\uac00-\ud7a3]{2,}/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const rects = [...range.getClientRects()].filter((rect) => rect.width > 0.5 && rect.height > 0.5);
          const lines = [];
          for (const rect of rects) {
            const top = Math.round(rect.top);
            const last = lines.at(-1);
            if (!last || Math.abs(last.top - top) > 3) lines.push({ top, width: rect.width });
            else last.width += rect.width;
          }
          if (lines.length < 2) continue;
          const container = parent.getBoundingClientRect().width;
          const wordWidth = lines.reduce((sum, line) => sum + line.width, 0);
          if (wordWidth > 0 && wordWidth <= container + 1) {
            push(broken, `k:${match[0]}`, `"${match[0]}"가 너비 ${Math.round(container)} 안에서 ${lines.length}줄로 갈라짐`);
          }
        }
      }
    }
    node = walker.nextNode();
  }

  return {
    overflow: overflow.slice(0, 12),
    overlap: overlap.slice(0, 12),
    broken: broken.slice(0, 12),
  };
}
