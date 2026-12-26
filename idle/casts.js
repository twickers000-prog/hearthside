// Idle Hands - everything that takes a moment of standing still: the bell, the horse, making camp.

// What the bar above the hotbar shows. One bar for everything.
const CAMP = 10, castNow = a => a.cst || (a.cast ? { nm: 'Homeward Bell', t: bellTime(a) - a.cast.t, T: bellTime(a) } : a.hcall ? { nm: STEEDS[steedOf(a)] ? STEEDS[steedOf(a)][0] : 'Horse', t: HCALL - a.hcall.t, T: HCALL } : a.camp ? { nm: 'Making camp', t: CAMP - a.camp.t, T: CAMP } : null);
// The bot holds the mouse. That's the bot's news, on the desktop, and nothing Everdusk would know about.
const botHas = a => toast(botTag().n, `I'm playing ${a.name}. Take over first.`);

// ---------- /camp ----------
function campNow(a) {
  if (!a.online || a.dead > 0) return; if (a.camp) { a.camp = null; return sysLine(a, 'You pack up again.'); } if (a.bot.on) return botHas(a);
  if (a.combat > 0 || a.bout) return tell(a, 'Not in the middle of a fight', 'Finish it or run, then make camp.', 'bad'); if (inInn(a)) return A.tosel(a.id);
  a.order = a.trip = null; a.crafting = null; a.craftQ = 0; a.moving = false; if (a.ride) getDown(a); a.camp = { t: 0, x: a.x, y: a.y, hp: a.hp }; a.sit = 1; sysLine(a, `You put out your bedroll. Logging out in ${CAMP} seconds.`);
}
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  t0(a, dt, dh); const c = a.camp; if (!c) return; if (!a.online || a.dead > 0) { a.camp = null; return; }
  if (a.order || a.crafting || a.cast || a.cst || a.hcall || a.combat > 0 || a.hp < c.hp - 1 || Math.hypot(a.x - c.x, a.y - c.y) > 3) { a.camp = null; a.sit = 0; return sysLine(a, 'You pack up again.'); }
  if ((c.t += dt) >= CAMP) { a.camp = null; a.sit = 0; if (!ui.skip) A.tosel(a.id); }
}; }
