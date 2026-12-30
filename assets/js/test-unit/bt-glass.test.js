// Run: node assets/js/test-unit/bt-glass.test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '../bt-glass.js'), 'utf8');
const rules = src.slice(0, src.indexOf('// ---- Header cart and pop-up buttons'));
const window = {}; new Function('window', rules)(window);
const { isGlass, blockedAddress } = window.btGlass;
const g = (productId, name) => isGlass({ productId, name: name || '' });
// the 8 panes the name rules miss, and glass the rules catch
[855, 7157, 7678, 7679, 9901, 21244, 29551, 29910, 2604].forEach(id => assert(g(id), 'glass ' + id));
assert(g(1, 'Rear Cab Glass for Case 580K'));
// parts that must keep selling everywhere
assert(!g(29688, 'Cat 414E-450E Backhoe Loader Front Window Wiper Motor 12 Volt 1862589'));
assert(!g(15239, 'Cab Door Assembly for Case')); assert(!g(28202, 'Top Panel Polycarbonate Glass')); assert(!g(8743, 'Oil Filter'));
[['CA', 'ON'], ['US', 'AK'], ['US', 'HI'], ['US', 'PR'], ['MX', '']].forEach(a => assert(blockedAddress(...a), a.join()));
[['US', 'TX'], ['US', 'DC'], ['US', ''], ['', '']].forEach(a => assert(!blockedAddress(...a), a.join()));
console.log('bt-glass tests pass');
