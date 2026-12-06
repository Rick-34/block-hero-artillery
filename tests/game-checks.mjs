// 方塊英雄・裂谷倍增 專屬檢查（由 tests/smoke.mjs 呼叫）
// 守住已修過的問題：iPad／手機底部按鈕必須在可見範圍內、可開始對戰、一輪射擊不出錯。
export default async function gameChecks({ page, vp, fail }) {
  const inView = async (id) => page.evaluate((id) => {
    const el = document.getElementById(id);
    if (!el) return { ok: false, why: '找不到元素' };
    const r = el.getBoundingClientRect();
    return { ok: r.height > 0 && r.bottom <= window.innerHeight + 1, why: `底部 ${Math.round(r.bottom)} > 可見高 ${window.innerHeight}` };
  }, id);

  let r = await inView('btnConfirmDeploy');
  if (!r.ok) fail(`「確認佈陣」按鈕不在可見範圍：${r.why}`);

  await page.evaluate(() => confirmDeployment());
  await page.waitForTimeout(200);
  const phase = await page.evaluate(() => state.phase);
  if (phase !== 'aiming') fail(`確認佈陣後應進入瞄準階段，實際為 ${phase}`);

  r = await inView('btnFire');
  if (!r.ok) fail(`「全員開火」按鈕不在可見範圍：${r.why}`);

  // 快轉一輪射擊，確認物理／碰撞流程沒有拋出例外
  const sim = await page.evaluate(() => {
    try {
      startSalvo();
      for (let i = 0; i < 900 && state.phase === 'firing'; i++) update(0.016);
      return { ok: true, phase: state.phase };
    } catch (e) { return { ok: false, err: String(e) }; }
  });
  if (!sim.ok) fail(`模擬射擊時出錯：${sim.err}`);
}
