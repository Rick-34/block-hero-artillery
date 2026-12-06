// 方塊英雄・裂谷倍增 專屬檢查（由 tests/smoke.mjs 呼叫）
// 守住已修過的問題：iPad／手機底部按鈕必須在可見範圍內、可開始對戰、開火後會換方或結算。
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

  // 在同一次瀏覽器回呼內快轉，避免下一方的動畫先行改變狀態。
  const problem = await page.evaluate(() => {
    const shooter = state.turn;
    const opponent = shooter === 'blue' ? 'red' : 'blue';
    const nextPhase = state.mode === 'ai' && opponent === 'red' ? 'ai_aiming' : 'aiming';

    startSalvo();
    if (state.phase !== 'firing') {
      return `開火後未進入射擊階段：階段=${state.phase}，隊伍=${state.turn}`;
    }
    for (let i = 0; i < 900 && state.phase === 'firing'; i++) update(0.016);

    const blue = getAliveUnits('blue').length;
    const red = getAliveUnits('red').length;
    const details = `階段=${state.phase}，隊伍=${state.turn}，存活人數：藍 ${blue}、紅 ${red}`;
    if (blue === 0 || red === 0) {
      if (state.phase !== 'gameover') return `一方全滅後應結算：${details}`;
    } else if (state.turn !== opponent || state.phase !== nextPhase) {
      return `雙方仍有英雄，應輪到 ${opponent} 進入 ${nextPhase}：${details}`;
    }
    return null;
  });
  if (problem) fail(problem);
}
