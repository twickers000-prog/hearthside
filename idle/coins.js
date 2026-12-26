// Idle Hands - gold, silver and copper: typing an amount in, and reading one out of a sentence.
const coinIn = (k, l) => `<span class="cnin" role="group" aria-label="${l || 'Amount'}">${['g', 's', 'c'].map(u => `<input data-c="draft" data-x="${k}_${u}" inputmode="numeric" maxlength="${u === 'g' ? 5 : 3}" value="${esc(ui.draft[k + '_' + u] || '')}" placeholder="0" autocomplete="off" aria-label="${{ g: 'Gold', s: 'Silver', c: 'Copper' }[u]}">${coinPic(u)}`).join('')}</span>`;
const coinNum = v => clamp(Math.floor(+String(v || '').replace(/[^\d]/g, '')) || 0, 0, 1e6), coinVal = k => cent(coinNum(ui.draft[k + '_g']) * 100 + coinNum(ui.draft[k + '_s']) + coinNum(ui.draft[k + '_c']) / 100);
const coinSet = (k, n) => { const q = n > 0 ? coin3(n) : ['', '', '']; ['g', 's', 'c'].forEach((u, i) => { ui.draft[k + '_' + u] = q[i] ? String(q[i]) : ''; }); }, coinClr = k => coinSet(k, 0);
// "2g 40s", "2 gold 40", "50 silver". Nothing if no coin was named.
function coinRead(s) {
  let n = 0, hit = 0; String(s).toLowerCase().replace(/,(?=\d{3})/g, '').replace(/(\d+(?:\.\d+)?)\s*(k)?\s*(golds?|gp|g|silvers?|sp|s|coppers?|cp|c)(?![a-z])/g, (m, v, k, u) => { hit = 1; n += +v * (k ? 1000 : 1) * (u[0] === 'g' ? 100 : u[0] === 's' ? 1 : .01); }); return hit ? cent(n) : null;
}
// A bare number means what the talk was about: gold when it's gold, silver when it's silver.
const coinGuess = (n, ref) => ref >= 100 && n <= ref / 15 ? n * 100 : n;
// Sums of a day add up to splinters of a copper. They get swept up here.
setInterval(() => { if (!G) return; G.gold = cent(G.gold); for (const a of G.accs) a.gold = cent(a.gold); }, 5000);
