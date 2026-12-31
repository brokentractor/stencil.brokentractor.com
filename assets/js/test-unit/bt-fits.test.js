// Run: node assets/js/test-unit/bt-fits.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../bt-fits.js'), 'utf8'), box);
const { part, matches, modelFilter } = box.window.btFits;
const sec = (...li) => '<h4>Fits Models At A Glance</h4><ul>' + li.map(l => '<li>' + l + '</li>').join('') + '</ul><h4>Key Notes</h4><ul><li>Weight: 350 lbs</li></ul>';
let n = 0;
function check(want, brand, names, p, why) {
    n++;
    assert.strictEqual(matches({ brand, names: [].concat(names) }, part(p)), want, why || `${brand} ${names} on ${p.fitsModel}`);
}
const JD = 'John Deere', kitC = { brand: JD, fitsModel: '310, 301A, 302, 350B, 350C, 350D, 1530' }, kitB = { brand: JD, fitsModel: '1520, 1530, 350B' };
const casePart = { brand: 'Case', fitsModel: '350, 350B', description: sec('<strong>Case Dozers:</strong> 350, 350B') };
// the write-up's cases
check(false, JD, '350', kitC); check(false, JD, '350', kitB);
check(true, JD, '350B', kitC); check(true, JD, '350B', kitB);
check(false, JD, '350', casePart); check(true, 'Case', '350', casePart);
check(true, 'Case', '580 Super N', { brand: 'Case', fitsModel: '580N, 580SN, 590 Super N' });
check(true, 'Case', '580SN', { brand: 'Case', fitsModel: '580N, 580 Super N, 590 Super N' });
check(false, 'Case', '580M', { brand: 'Case', fitsModel: '580 Super M, 590 Super M' });
// series and versions still count; other machines with a longer name do not
check(true, 'Case', '580M', { brand: 'Case', fitsModel: '580M-II, 570MXT' });
check(true, 'Case', '580M', { brand: 'Case', fitsModel: '580M Series I' });
check(true, 'Case', '580M', { brand: 'Case', fitsModel: '580M*, 580 Super M*' });
check(true, 'Case', '590SM', { brand: 'Case', fitsModel: '590SM I & II' });
check(true, 'Case', '580K', { brand: 'Case', fitsModel: '580K - I' });
check(true, 'Case', '450', { brand: 'Case', fitsModel: '450-LGP' });
check(false, JD, '350', { brand: JD, fitsModel: '350 P-Tier, 350DLC' });
check(true, JD, '350 P-Tier', { brand: JD, fitsModel: '330CLC, 350 P, 370C' });
check(false, 'Komatsu', 'PC200', { brand: 'Komatsu', fitsModel: 'PC200-7, PC200-8' });
check(true, 'Komatsu', 'PC200-7', { brand: 'Komatsu', fitsModel: 'PC200-7, PC200-8' });
check(true, 'Komatsu', 'PC200', { brand: 'Komatsu', fitsModel: 'PC200, PC210' });
check(true, 'Case', '590SM', { brand: 'Case', fitsModel: '590SL, (590SM - Ser I & II)' });
check(true, JD, '9230', { brand: JD, fitsModel: '8530, 9230.' });
check(true, 'Dresser', 'TD8', { brand: 'International', fitsModel: 'TD8, TD8C' }, 'International dozers became Dresser');
check(true, JD, '450', { brand: JD, fitsModel: '450 \u2013 Before Serial Number 158257' });
check(true, 'Kubota', 'M9000', { brand: 'Kubota', fitsModel: 'M9000-Cab, M9000DT-Cab' });
// ranges and slash lists
check(true, JD, '444', { brand: JD, fitsModel: '410-465' });
check(true, 'Case', '550G', { brand: 'Case', fitsModel: '550E\u2013H' });
check(false, 'Case', '580F', { brand: 'Case', fitsModel: '580E-I' });
check(true, 'Case', '850', { brand: 'Case', fitsModel: '750-750M, 850-850M' });
check(true, 'Caterpillar', '416C', { brand: 'Caterpillar', fitsModel: '416B/416C' });
check(true, 'Caterpillar', '416B', { brand: 'Caterpillar', fitsModel: '416B/416C' });
check(true, 'Caterpillar', '928H', { brand: 'Caterpillar', fitsModel: '928G/H/HZ' });
check(true, JD, '544K', { brand: JD, fitsModel: '344/444/544/744K' });
check(false, JD, '544', { brand: JD, fitsModel: '344/444/544/744K' });
check(false, 'Bobcat', '300', { brand: 'Bobcat', fitsModel: '223-0612' });
check(false, 'Caterpillar', '420E', { brand: 'Caterpillar', fitsModel: '420D \u2013 S/N FPD1-14495' });
check(false, JD, '970', { brand: JD, fitsModel: '210LE \u2013 1997\u20132000' });
// brand comes from the line, then from the product
const mixed = { brand: 'Case', fitsModel: '350B, 1150E', description: sec('John Deere Dozers: 350B', 'Case Dozers: 1150E') };
check(true, JD, '350B', mixed); check(false, 'Case', '350B', mixed); check(true, 'Case', '1150E', mixed);
check(true, JD, '210C', { brand: 'Case', fitsModel: '', description: '<h4>Fits Models At A Glance</h4><ul><li>John Deere Backhoes:<ul><li>210C (1987)</li></ul></li></ul>' }, 'nested list');
check(false, JD, '350', { brand: JD, fitsModel: '330CLC, ZAXIS 350', description: sec('John Deere: 330CLC', 'Hitachi: ZAXIS 350') });
check(false, JD, '350', { brand: '', fitsModel: '350' }, 'no brand to go by');
check(false, JD, '350', { brand: JD, fitsModel: '', description: sec('John Deere: 450') }, 'weight is not a model');
check(true, '', '350', casePart, 'typed model, no brand');
// two saved machines: only the one that fits
const fit = part(kitC);
assert.deepStrictEqual([['350'], ['350B']].filter(x => matches({ brand: JD, names: x }, fit)), [['350B']]);

// "Filter by Model" box. aliases is a copy of what btGetAliases in footer.html returns.
const aliases = m => ({ '580SE': ['580E', '580 Super E'], '580E': ['580SE'], '580SD': ['580 Super D'] }[m] || []);
const casePage = 'Case 480C, 580C Brakes parts list';
function box2(want, typed, fitsModel, brand = 'Case', page = casePage) {
    n++;
    assert.strictEqual(modelFilter(typed, page, aliases).shows({ brand, fitsModel }), want, `typed "${typed}" on "${fitsModel}" (${brand})`);
}
for (const typed of ['580C', '580c', 'Case 580C', 'case 580 c', 'Case 580C backhoe', '580C, ']) box2(true, typed, '480C, 580C');
for (const typed of ['580SD', '580 SD', '580 Super D', 'Case 580 super d', '580 Super', '580 Sup']) {
    box2(true, typed, '580C, 580SD'); box2(true, typed, '580C, 580 Super D'); box2(false, typed, '580C, 580D');
}
for (const typed of ['580E', '580SE', '580 Super E']) { box2(true, typed, '580 Super E'); box2(true, typed, '580SE'); box2(true, typed, '580E'); }
// Chance's rule: starts with what was typed, no more digits after it
for (const m of ['480B', '480CK', '480E LL', '480 Super E']) box2(true, '480', m);
box2(false, '480', '4800'); box2(false, '610', '2610'); box2(false, '580C', '480C, 580D'); box2(true, '580C', '580C (Early Split-Pistons)');
box2(true, 'PC200', 'PC200-7', 'Komatsu', 'Komatsu Pumps'); box2(true, 'Komatsu PC200-7', 'PC200-7', 'Komatsu', 'Komatsu Pumps');
box2(true, '444', '410-465', JD, 'John Deere Pumps'); box2(true, '928H', '928G/H/HZ', 'Caterpillar', 'Filters');
box2(true, '480', '(310A, 310B, 401D, 480C Before Serial Number 700147)'); box2(false, '350', '750, 19-388, 19-480', 'Ford', 'Ford Pumps');
box2(true, 'TW15', 'TW5-TW35', 'Ford', 'Ford Pumps');
for (const td of ['TD8', 'TD-8', 'International TD-8', 'IH TD 8']) { box2(true, td, 'TD8', 'Dresser', 'IH Dresser Dozer Manuals'); box2(true, td, 'TD-8E', 'Dresser', 'IH Dresser Dozer Manuals'); }
// machine words are not part of the model: "450C" is not the start of "450 Crawler" (Dec 30 2026)
for (const typed of ['450C', '450 C', '450-C', 'Case 450 C']) { box2(false, typed, '450 Crawler'); box2(false, typed, '450 Crawler (SN# 3038436-3040901)'); box2(true, typed, '450C Crawler, 455C Crawler'); }
for (const typed of ['450', '450 cr', '450 Craw', '450 Crawler']) { box2(true, typed, '450 Crawler'); if (typed !== '450 cr') box2(true, typed, '450B Crawler'); }
box2(false, '314C CR', '314C', 'Caterpillar', 'Filters'); box2(true, '314C CR', '314C CR', 'Caterpillar', 'Filters'); box2(false, '450L', '450 Loader'); box2(false, '580D', '580 Dozer'); box2(true, '480 LL', '480 LL'); box2(true, '580 CK', '580CK');
// brand words
box2(true, 'case', '580C'); box2(false, 'John Deere 350', '350'); box2(true, 'JD350', '350B', JD, 'Pumps');
box2(true, 'John Deere 350', '350', 'Case', 'John Deere Dozer Brakes'); box2(true, 'John Deere 350', '350', 'Fleetguard', 'Filters');
for (const z of ['ZAXIS 200', 'zaxis200', 'Hitachi Zaxis 200']) box2(true, z, 'ZAXIS 200', 'Hitachi', 'Hitachi Pumps');
box2(true, '', '580C'); box2(false, '580C', '');
assert.strictEqual(modelFilter('case', casePage, aliases).hasModel, false); assert.strictEqual(modelFilter('case 580C', casePage, aliases).hasModel, true);
const marked = (typed, text) => modelFilter(typed, casePage, aliases).pieces(text).map(p => p.hit ? '[' + p.text + ']' : p.text).join('');
assert.strictEqual(marked('Case 580SD', '480C, 580 Super D (Late), 580SD/580C'), '480C, [580 Super D] (Late), [580SD]/580C');
assert.strictEqual(marked('480', '480C*, 480 LL, 4800'), '[480C*], [480 LL], 4800');
assert.strictEqual(marked('928h', '416B, 928G/H/HZ'), '416B, [928G/H/HZ]');
// kits that fit only some versions of a machine (LIMITED): no badge there, fitsSome still true, other models untouched
const { fitsSome } = box.window.btFits;
const tilt = { id: 125, brand: 'Case', fitsModel: '580M, 580N, 580SN Tier 4B, 590SL-I', description: sec('580M', '580N', '580 Super N Tier 4B', '590 Super L - Series 1') };
check(false, 'Case', ['580SN', '580 Super N'], tilt); check(false, 'Case', '590SL', tilt); check(true, 'Case', '580M', tilt); check(true, 'Case', '580N', tilt);
check(false, 'Case', ['580SN', '580 Super N'], Object.assign({}, tilt, { id: '125' }));
check(true, 'Case', '580SN', Object.assign({}, tilt, { id: 999999 }));
// '*': steering kits that depend on the axle never get a badge, and never count as "doesn't fit" either
const steer = { id: 21129, brand: 'Case', fitsModel: '580M*, 580N, 590SM*', description: '' };
for (const m of ['580M', '580N', '590SM']) { check(false, 'Case', m, steer); check(true, 'Case', m, Object.assign({}, steer, { id: 999999 })); assert.strictEqual(fitsSome({ brand: 'Case', names: [m] }, part(steer)), true); n++; }
assert.strictEqual(fitsSome({ brand: 'Case', names: ['580C'] }, part(steer)), false); n++;
n += 2;
assert.strictEqual(fitsSome({ brand: 'Case', names: ['580SN'] }, part(tilt)), true); assert.strictEqual(fitsSome({ brand: 'Case', names: ['580L'] }, part(tilt)), false);
console.log(n + 6 + ' checks passed');
