// Tidal Isles – autonomous ports. Uses the same action checks as a human.
// No imaginary rolls, opponent turns, secret cards or future orders are scored.
import {legal, play} from './game.js';

const raw = ['fish', 'wood', 'ore'];
const cargo = [...raw, 'goods'];
const clamp = x => Math.max(0, Math.min(1, x));
// For non-roll, non-end actions only our own arrays and a borrower's
// balance or blockade may change. Orders and their recipes are immutable.
function fork(s,a) {
  const players = s.players.slice(), p = players[s.active];
  players[s.active] = {...p, buildings:p.buildings.slice(), orders:p.orders.slice(),
    cards:p.cards.slice(), ach:p.ach.slice()};
  if (a.to != null) players[a.to] = {...players[a.to]};
  return {...s, players, flags:{...s.flags}, orders:s.orders.slice(), log:[]};
}
// Stable, independent tie breaks. Searching does not advance the game's RNG.
function noise(ctx, a) {
  let h = ctx.salt;
  const tag = a.type + (a.id ?? '') + '-' + (a.to ?? '');
  for (let i = 0; i < tag.length; i++) h = Math.imul(h ^ tag.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296 - .5;
}

function context(s) {
  const p = s.players[s.active];
  const leader = Math.max(...s.players.map(q => q.points));
  const easy = s.level === 'easy', hard = s.level === 'hard';
  return {
    me:s.active, n:s.players.length, target:s.target,
    // Infrastructure pays for itself only if there is time left to produce.
    // The game's initial seed rotates port, merchant and industrial styles.
    horizon:clamp((s.target - leader)/9), style:(s.active + s.start) % 3,
    easy, hard, depth:easy ? 1 : hard ? 4 : 2, width:hard ? 6 : 3,
    salt:(s.turn*15485863 + s.die*8191 + p.points*73 + p.gold*101 + s.ap*283) | 0,
  };
}

// All values are in approximate prosperity points. Holdings have diminishing
// returns; this discourages accumulating gold when the next ship needs timber.
function inventory(p) {
  const g = p.gold;
  let v = .13*Math.min(g, 3) + .068*Math.min(g, 7) + .019*Math.min(g, 14);
  for (const key of raw) {
    const n = p[key];
    v += .155*Math.min(n,1) + .114*Math.min(n,2) + .068*Math.min(n,4) + .044*n;
  }
  v += .33*Math.min(p.goods,1) + .211*Math.min(p.goods,3) + .085*p.goods;
  return v;
}

// A reservation is an option, not its entire face value. Expiring cargo on
// the wrong tide has no realizable value. Pursue deliverable contracts first.
function orders(s, p) {
  let v = 0;
  for (const o of p.orders) {
    const due = o.due <= s.round;
    const open = o.tide === 'any' || (o.tide === 'high') === s.high;
    let missing = 0, cost = 0;
    for (const key of cargo) {
      const need = o.need[key] || 0;
      const w = key === 'goods' ? 1.7 : 1;
      missing += Math.max(0,need-p[key])*w;
      cost += need*w;
    }
    const feasible = s.ap > 0 && open;
    if ((due && !feasible) || (open && o.tide !== 'any' && !s.ap)) {
      if (!p.shield) v -= .76;
      continue;
    }
    // A tide-exclusive order accepted on its only valid turn must ship now.
    const narrow = open && o.tide !== 'any';
    const prep = due || narrow ? s.ap - 1 : s.ap + 1;
    const difficult = missing > Math.max(0,prep)*1.7 + Number(!s.flags.market);
    const value = .261*o.vp + .059*o.gold - .074*cost;
    v += value - .267*missing + (feasible ? .074 : 0)
       - (difficult ? .54 : 0)
       - (due ? .492 : 0);
  }
  return v - Math.max(0,p.orders.length-1)*.334;
}

function evaluate(ctx, s) {
  const p = s.players[ctx.me];
  const {horizon:h, style, n} = ctx;
  // All seats finish the round. Even the player triggering the finale can
  // keep scoring; neither reaching 20 nor hitting the target ends the search.
  if (s.final) {
    const {gold} = finishValue(s);
    return p.points + 8 + s.ap*.54 + p.delivered*.13 + Math.min(28,Math.max(0,gold))*.004;
  }
  let base = p.points + s.ap*.375;
  let future = 0;
  for (const key of p.buildings) {
    if (raw.includes(key)) future += .37 + n*.162 + (style === 2 ? .49 : 0);
    else if (key === 'factory') future += style === 1 ? .54 : .26;
    else if (key === 'port') future += style === 0 ? .78 : .52;
    else if (key === 'bank' || key === 'hotel') future += style === 0 ? .87 : .39;
    else if (key === 'light') future += style === 1 ? .84 : .43;
    else if (key === 'market') future += style === 0 ? .89 : .42;
    else if (key === 'world') future += .09;
    else future += .30;
    if (style === 2) future += .22;
  }
  const available = p.land - p.buildings.length;
  // Investing in land is a tempo cost. Reward opening slots, not buying
  // empty land repeatedly. Three completed buildings unlock the landmark.
  future += Math.min(1,available)*.51 + .21*Math.min(2,available);
  future += p.land > 1 ? .54 : 0;
  future += p.buildings.length >= 3 ? .36 : 0;
  future += (Number(p.route) + Number(p.bridge))*(style === 0 ? .70 : .47);
  if (style === 1) future += p.delivered*.105;
  if (p.delivered === 2) future += .225;
  const assets = inventory(p);
  // When the city is developed, keep enough cargo for the five-point landmark.
  if (p.buildings.length >= 3 && !p.buildings.includes('world')) {
    const progress = (Math.min(p.wood,2) + Math.min(p.ore,2) + Math.min(p.goods,2)*1.8
      + Math.min(p.gold,9)/3 + Math.min(available,1)*1.4) / 12;
    base += (style===2 ? 3.1 : 2.1) * progress**2;
  }
  if (p.buildings.includes('factory')) base += .19*Math.min(2,p.goods);
  base += future*h + assets*(.51 + .49*h) + orders(s,p);
  if (p.shield) base += .18;
  if (p.block >= s.round) base -= .16;
  return base;
}

function tactical(ctx, s, a) {
  // Equal fees go to the public ferry instead of financing a rival.
  if (a.type === 'deliver' && a.to != null && a.to >= 0 && a.to !== ctx.me) {
    const q = s.players[a.to];
    return s.final ? -.002 : -.025 - (.067 * q.points / ctx.target);
  }
  if (a.type === 'card' && a.id === 'close' && a.to != null) {
    if (s.final && a.to < ctx.me) return -.1;
    const q = s.players[a.to];
    return .055 + .22*q.points/ctx.target + .037*q.orders.length + .03*Number(q.bridge || q.route);
  }
  if (a.type === 'card' && !s.final) return .028;
  return 0;
}

// Final-turn plans are compared in official tie-break order. Any prefix
// can stop now: apply expiry and insurance, without simulating another seat.
function finishValue(s) {
  const p = s.players[s.active];
  let gold = p.gold, insured = p.shield;
  for (const o of p.orders) if (o.due <= s.round) {
    gold = insured ? gold + 2 : Math.max(0,gold - 2);
    insured = false;
  }
  return {points:p.points, delivered:p.delivered, gold};
}
const compare = (a,b) => a.points-b.points || a.delivered-b.delivered ||
  a.gold-b.gold || a.bonus-b.bonus || b.steps-a.steps;

function finishTurn(s,ctx) {
  // Cover all visible two-move combinations (including expansion/build and
  // reservation/delivery). Deeper layers retain a bounded set of alternatives.
  const depth = ctx.easy ? 2 : ctx.hard ? 6 : 4;
  const width = ctx.hard ? 32 : 10;
  let best = {...finishValue(s), first:{type:'end'}, steps:0, bonus:0};
  let beam = [{...best,state:s,first:null,path:[]}];
  for (let i=1; i<=depth && beam.length; i++) {
    const layer = new Map();
    for (const node of beam) {
      const x = node.state, p = x.players[ctx.me];
      const canAct = x.ap || (!x.flags.card && p.cards.includes('lucky'));
      const sent = new Set();
      for (const a of legal(x)) {
        if (a.type === 'end' || a.type === 'draw') continue;
        if (!canAct && ['buy','reserve'].includes(a.type)) continue;
        if (a.type === 'reserve') {
          const o = x.orders.find(o=>o.id===a.id);
          if (o.tide!=='any' && (o.tide==='high')!==x.high) continue;
        }
        // shipping() lists the cheapest first, public transport wins equal fees.
        if (a.type === 'deliver') {
          if (sent.has(a.id)) continue;
          sent.add(a.id);
        }
        if (a.type==='card' && a.id==='close' && a.to<ctx.me) continue;
        const y = fork(x,a);
        if (!play(y,a,true)) continue;
        const bonus = node.bonus + tactical(ctx,x,a);
        const candidate = {...finishValue(y),first:node.first||a,steps:i,bonus};
        if (compare(candidate,best)>0) best=candidate;
        if (i===depth) continue;
        const path=[...node.path,a.type+(a.id??'')+':'+(a.to??'')].sort();
        const key=path.join('/');
        const prev=layer.get(key);
        if (!prev || compare(candidate,prev)>0) {
          const q=y.players[ctx.me];
          const priority=candidate.points+1.45*y.ap+.2*q.delivered+
            .025*Math.min(10,candidate.gold)+.25*inventory(q)+.2*q.orders.length;
          layer.set(key,{...candidate,state:y,path,priority});
        }
      }
    }
    beam=[...layer.values()];
    if (i>=2) beam.sort((a,b)=>b.priority-a.priority).splice(width);
  }
  return best;
}

// A bounded beam considers setup moves (e.g. buying ore, then opening a
// route, then delivering). Keep the best ordering of each set of actions.
// Drawing is valued by expectation and never executed during search.
export function decide(s) {
  if (s.phase === 'over') return null;
  if (s.phase === 'roll') return {type:'roll'};
  const ctx = context(s);
  // Ports acting before the first trigger also get a chance to plan
  // a winning turn. Keep the ordinary strategy if the plan falls short.
  if (s.final || (s.target-s.players[s.active].points <= 7 && (s.ap || !s.flags.card && s.players[s.active].cards.includes('lucky')))) {
    const plan = finishTurn(s,ctx);
    if (s.final || plan.points >= s.target) return plan.first;
  }
  const initial = evaluate(ctx, s);
  let best = null, bestScore = -Infinity;
  let beam = [{state:s, first:null, path:[], bonus:0, value:initial}];
  for (let depth=0; depth<ctx.depth; depth++) {
    const layer = new Map();
    for (const node of beam) {
      const x = node.state;
      for (const a of legal(x)) {
        if (x.final && a.type === 'reserve') {
          const o = x.orders.find(q => q.id === a.id);
          if (o.tide !== 'any' && (o.tide === 'high') !== x.high) continue;
          if (!x.ap && (x.flags.card || !x.players[ctx.me].cards.includes('lucky'))) continue;
        }
        const first = node.first || a;
        const jitter = noise(ctx,a);
        const bonus = node.bonus + tactical(ctx,x,a);
        let y, value;
        if (a.type === 'end') {
          if (x.ap > 0) continue;
          value = node.value;
        } else if (a.type === 'draw') {
          const p = x.players[ctx.me];
          value = x.final ? node.value - .65 : node.value - .375 + (p.cards.length > 1 || p.gold < 3 ? .04 : .24);
        } else {
          y = fork(x,a);
          if (!play(y, a, true)) continue;
          value = evaluate(ctx, y);
        }
        const variance = x.final ? .0001 : ctx.easy ? .84 : ctx.hard ? .036 : .245;
        const rank = value + bonus + variance*noise(ctx,first) + jitter*(x.final ? .0001 : .008);
        if (rank > bestScore) { best = first; bestScore = rank; }
        if (!y || depth + 1 >= ctx.depth) continue;
        const path = [...node.path, a.type + (a.id ?? '') + ':' + (a.to ?? '')].sort();
        const signature = path.join('/');
        const prev = layer.get(signature);
        if (!prev || rank > prev.rank) layer.set(signature, {state:y,first,path,bonus,value,rank});
      }
    }
    beam = [...layer.values()].sort((a,b) => b.rank - a.rank).slice(0,ctx.width);
    if (!beam.length) break;
  }
  return best || {type:'end'};
}
