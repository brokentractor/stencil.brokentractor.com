// My Machine fitment match, loaded by components/common/footer.html on every page.
// One rule for the product page badge, category table badges and search results (Dec 29 2026).
//
// Before this, the badge asked "does the page contain the letters 350?", so a John Deere 350 went
// green on parts for the 350B, on Case parts, and on part numbers and weights. Now:
//  - whole model names only: 350 is not 350B. 580SN = 580 Super N, "410-465" and "550E-H" are
//    ranges, and series / LGP style versions (580M-II, 450-LGP) still count as the 580M / 450.
//  - the brand has to match: the brand named on that line of "Fits Models At A Glance", else the
//    product's own brand. No brand to go by = no match.
//  - only the FitsModel field and the "Fits Models" section are read, never the rest of the page.
// Tests: node assets/js/test-unit/bt-fits.test.js   (no lookbehind here: older iPhones can't run it)
window.btFits = (function () {
    var BRANDS = [
        ['john deere', /\bdeere\b|\bjd\b/], ['case', /\bcase\b|\binternational\b|\bfarmall\b|\bih\b/],
        ['ford', /\bford\b|new holland/], ['cat', /caterpillar|\bcat\b/], ['komatsu', /komatsu/], ['kubota', /kubota/],
        ['dresser', /dresser|galion|\binternational\b|\bih\b/], ['hitachi', /hitachi|zaxis/], ['volvo', /volvo/], ['bobcat', /bobcat/],
        ['kobelco', /kobelco/], ['linkbelt', /link[- ]?belt/], ['takeuchi', /takeuchi/], ['jcb', /\bjcb\b/],
        ['doosan', /doosan/], ['daewoo', /daewoo/], ['hyundai', /hyundai/], ['samsung', /samsung/],
        ['sumitomo', /sumitomo/], ['tigercat', /tigercat/], ['timberjack', /timberjack/], ['yanmar', /yanmar/],
        ['ihi', /\bihi\b/], ['gehl', /\bgehl\b/], ['wacker', /wacker|neuson/], ['long', /\blong\b(?= tractor| parts|$)/],
        ['jlg', /\bjlg\b/], ['genie', /\bgenie\b/], ['hyster', /hyster/], ['hanix', /hanix/], ['koehring', /koehring/],
        ['liebherr', /liebherr/], ['mitsubishi', /mitsubishi/], ['ditch witch', /ditch ?witch/], ['king kutter', /king kutter/]
    ];
    // Lines inside the section that are not a model list.
    var NOT_MODELS = /^(part|oem|weight|note|dimension|condition|shipping|material|interchange|replaces|location|application|size|length)/;

    // Parts that fit only SOME versions of these machines (a tier, series, serial range or piston style).
    // My Machine can't tell the versions apart, so the badge stays off for them: product id -> models.
    // Spell models as My Machine does (580SN, not 580 Super N). Case cylinder seal kits, Dec 30 2026.
    // '*' = every machine: the kit is 2WD only, 4WD only or "if used", and My Machine doesn't know the axle.
    var LIMITED = {
        16519: ['580SN'],  // 84258339
        3136: ['580N', '580SN'],  // 84259227
        16242: ['580SN'],  // 84259228
        16489: ['*'],  // 86991006 4WD steering
        21129: ['*'],  // 401061A1 2WD steering
        31314: ['*'],  // 87685581 4WD steering
        31315: ['*'],  // 47743704 4WD steering
        8829: ['580SM'],  // 87418297
        125: ['580SN', '590SL'],  // 1543256C1
        2116: ['570MXT', '590SL'],  // 1543260C1
        2125: ['580K'],  // 1543262C1
        2128: ['580C'],  // 1543265C1
        2129: ['480E', '580K'],  // 1543266C1
        123: ['580C'],  // 1543273C1
        124: ['580C', '680L'],  // 1543274C1
        2123: ['480C', '580C'],  // 1543253C1
        2114: ['580SM', '590SM'],  // 1542919C4
        2115: ['590SL'],  // 1542923C2
        2134: ['580SM'],  // 1543275C1
        8417: ['580SM'],  // 1543289C2 (580 Super M+ only)
        2139: ['480D', '480E', '480F'],  // 1543294C1
        8062: ['580C'],  // 1543271C1
        8081: ['580C'],  // 1543263C1
        8082: ['580C'],  // G109484
        8063: ['580C'],  // G105528
        16150: ['480C', '580C'],  // G33193
        12695: ['580K'],  // G110052
        716: ['*'],  // G110045 2WD steering
        8012: ['580L', '580SM', '580N'],  // 191747A1
        7296: ['580L'],  // 122535A1
        8425: ['590SL'],  // 297895A1
        9455: ['480C', '580C', '584C', '585C', '586C'],  // D148100
        719: ['*'],  // D149739 4WD steering
        8452: ['*'],  // N14622 4WD steering
        8060: ['580C'],  // CS-SK-1B
        9008: ['580C'],  // CS-SK-1C
        4145: ['580SM'],  // CS-SK-4
        8830: ['580SM'],  // CS-SK-4A
        20235: ['580SM'],  // CS-SK-4A+
        8067: ['590SL'],  // CS-SK-5
        17083: ['590SL'],  // CS-SK-5A
        8061: ['480C', '580C'],  // G105527
        8433: ['480C'],  // 1543254C1
        24399: ['*'],  // A44644 steering, if used
        8571: ['580L'],  // CS-SK-3-4
        17077: ['580L'],  // CS-SK-3A
        4143: ['580K'],  // CS-SK-2-325
        10115: ['580K']  // CS-SK-2-3.5
    };

    function brandsIn(text) {
        var t = String(text || '').toLowerCase().replace(/\b(in|transfer|transmission|gear) case\b|\bcase drain\b/g, ' ');
        return BRANDS.filter(function (b) { return b[1].test(t); }).map(function (b) { return b[0]; });
    }
    function plain(html) {
        return String(html || '').replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;|&bull;|\u00a0|\u2022/g, ' ').replace(/&amp;/g, '&')
            .replace(/&(ndash|mdash|#8211|#8212);|\u2014/g, '\u2013').replace(/&[a-z#0-9]+;/gi, ' ')
            .toLowerCase().replace(/\s+/g, ' ').trim();
    }
    // One spelling per model: "580 Super N" / "580 SN" -> 580sn, "350 P-Tier" -> 350p, "430 CK" -> 430ck.
    function norm(text) {
        return plain(text)
            .replace(/(\d)\s*super\s+([a-z])\b/g, '$1s$2')
            .replace(/(\d{3}) s([a-z])\b/g, '$1s$2')
            .replace(/(\d)[ -]ck\b/g, '$1ck')
            .replace(/(\d{2}) ?([pg])[- ]tier\b/g, '$1$2')
            .replace(/(\d{3}) ([a-hj-wyz])(?![a-z0-9])/g, '$1$2')
            .replace(/([a-z]) plus\b/g, '$1+')
            .replace(/zaxis (?=\d)/g, 'zaxis');
    }
    // Writes shortened lists out in full.
    function expand(text) {
        return text
            // 344/444/544k -> 344k, 444k, 544k
            .replace(/\b(\d{3,4}(?:\/\d{3,4})+)([a-z]{1,3})(?![a-z0-9])/g, function (all, nums, suffix) {
                var list = nums.split('/');
                if (list[list.length - 1] === list[list.length - 2]) return all;
                return list.map(function (n) { return n + suffix; }).join(', ');
            })
            // 928g/h/hz -> 928g, 928h, 928hz
            .replace(/\b([a-z]*\d+)([a-z]{0,3})((?:\/[a-z]{1,3})+)(?![a-z0-9])/g, function (all, num, first, rest) {
                return [num + first].concat(rest.slice(1).split('/').map(function (s) { return num + s; })).join(', ');
            })
            // 550e-h -> 550e, 550f, 550g, 550h  ("-i" is Series I, not a range)
            .replace(/\b([a-z]*\d+)([a-z]?) ?[\u2013\-] ?([a-z])(?![a-z0-9\/])/g, function (all, num, from, to) {
                if (to === 'i' || (from && from > to)) return all;
                var out = [num + from];
                for (var c = from ? from.charCodeAt(0) + 1 : 97; c <= to.charCodeAt(0); c++) out.push(num + String.fromCharCode(c));
                return out.join(', ');
            });
    }
    function inRange(model, text) {
        var m = /^([a-z]*)(\d+)([a-z]*)$/.exec(model);
        if (!m) return false;
        var n = +m[2], r;
        var re = /(^|[^a-z0-9\-])([a-z]*)(\d+)([a-z]*) ?[\u2013\-] ?([a-z]*)(\d+)([a-z]*)(?![a-z0-9\-])/g;
        while ((r = re.exec(text)) !== null) {
            var from = +r[3], to = +r[6];
            // part numbers ("223-0612"), dash numbers ("PC200-7") and Ford unit numbers ("19-480") are not ranges
            if (/^0\d/.test(r[6]) || to < from || to - from > 2000 || (to > from * 5 && !r[5]) || r[6].length < r[3].length) continue;
            // years: "210LE - 1997-2000"
            if ((r[4] && !r[7]) || (from >= 1960 && to <= 2030)) continue;
            if (r[2] !== m[1] || (r[5] && r[5] !== r[2])) continue;
            if (r[4] !== m[3] && r[7] !== m[3]) continue;
            if (n >= from && n <= to) return true;
        }
        return false;
    }
    var patterns = {};
    function pattern(model) {
        if (!patterns[model]) {
            var name = model.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&').replace(/[ \-]/g, '[ \\-]?');
            patterns[model] = new RegExp('(^|[^a-z0-9\\-.' + (model.length < 3 ? '/' : '') + '])' + name + '(?:' +
                '$|' +
                ' ?[\\-\\u2013]? ?(?:i{1,3}|iv|lgp|lt|wt|xlt|ltd|ll|ck|cab|ser|series)(?![a-z0-9])|' +  // same machine, a version of it
                '\\/(?!\\d{1,2}(?!\\d))|' +
                '(?![\\-\\u2013][a-z0-9])(?! super\\b)(?:[^a-z0-9./]|\\.(?!\\d)))');
        }
        return patterns[model];
    }
    // names and text both already normalized
    function hasModel(names, text) {
        return names.some(function (n) { return pattern(n).test(text) || inRange(n, text); });
    }
    // The "Fits Models At A Glance" section as [{ brands, text }], one per line.
    function fitLines(description) {
        var html = String(description || ''), at = html.search(/fits models?/i);
        if (at === -1) return [];
        html = html.slice(at).replace(/^fits models?[^<:]*:?/i, '');
        var opened = html.search(/<(ul|ol|li|p|table)\b/i);
        var end = html.slice(opened > 0 ? opened : 0).search(/<h[1-6]\b|key notes|why choose/i);
        if (end !== -1) html = html.slice(0, (opened > 0 ? opened : 0) + end);
        var parent = [], out = [];
        html.split(/<\/li>|<\/p>|<\/tr>|<br\s*\/?>|<ul\b[^>]*>/i).forEach(function (piece) {
            var t = plain(piece), colon = t.indexOf(':');
            if (!t) return;
            var label = colon !== -1 && colon < 70 ? t.slice(0, colon) : '';
            if (NOT_MODELS.test(label)) return;
            var body = label ? t.slice(colon + 1).trim() : t;
            var brands = brandsIn(label || t);
            if (brands.length) parent = body ? [] : brands;      // "Case Dozers:" with its models listed under it
            else brands = parent;
            if (body) out.push({ brands: brands, text: expand(norm(body)) });
        });
        return out;
    }
    // Reads a part once; test any number of machines against the result.
    function part(p) {
        var lines = fitLines(p.description), own = brandsIn(p.brand), all = own.concat(brandsIn(p.fitsModel));
        lines.forEach(function (l) { all = all.concat(l.brands); });
        return { lines: lines, own: own, all: all, field: expand(norm(p.fitsModel)), limited: (LIMITED[p.id] || []).map(norm), limitedAll: (LIMITED[p.id] || [])[0] === '*' };
    }
    // machine = { brand, names: [model + its other spellings] }. Leave brand out (a model typed in the
    // search box) to match the model on any brand.
    // False for a machine the part fits only some versions of; fitsSome is true for those.
    function matches(machine, read) {
        return !isLimited(machine, read) && fitsSome(machine, read);
    }
    function isLimited(machine, read) {
        return read.limitedAll || machine.names.map(norm).some(function (n) { return read.limited.indexOf(n) !== -1; });
    }
    function fitsSome(machine, read) {
        var names = machine.names.map(norm).filter(Boolean);
        var brand = machine.brand ? brandsIn(machine.brand)[0] : null;
        if (machine.brand && !brand) return false;
        var listed = read.lines.filter(function (l) { return hasModel(names, l.text); });
        if (!brand) return listed.length > 0 || hasModel(names, read.field);
        if (listed.some(function (l) { return (l.brands.length ? l.brands : read.own).indexOf(brand) !== -1; })) return true;
        // The page gives this model to another brand only.
        if (listed.length && listed.every(function (l) { return l.brands.length; })) return false;
        return read.all.indexOf(brand) !== -1 && hasModel(names, read.field);
    }
    // ── "Filter by Model" box on category pages (pages/category.html) ──
    // Looser than the badge on purpose: a model STARTS with what was typed, so "480" finds 480B, 480C
    // and 480CK (Chance, Nov 2026), but never 4800 or 2480. Spelling and brand words don't matter:
    // "Case 580C", "580 c", "580SD" and "580 Super D" all find their machine.
    // pageName is the category name. Its brand can be typed freely, every part on the page counts as that
    // brand; another brand has to be the part's own. aliases(model) = other names (580E is the 580SE).
    function modelFilter(typed, pageName, aliases) {
        var literal = String(typed || '').trim().toLowerCase().replace(/\s+/g, ' ');
        var rest = literal.replace(/\b(jd|cat|ih)(?=\d)/g, '$1 ');
        var brands = brandsIn(rest), pageBrands = brandsIn(pageName);
        rest = rest.replace(/\bjohn (?=deere\b)/g, '');
        // zaxis stays: it is part of the model name
        BRANDS.forEach(function (b) { rest = rest.replace(new RegExp(b[1].source.replace('|zaxis', ''), 'g'), ' '); });
        // "450 crawler" is the 450, also while it is still being typed ("450 cra"). "450 c" is the 450C
        // and "314C CR" is a real Cat model, so it takes three letters.
        rest = dropWords(rest).replace(/ ([a-z]{3,})$/, function (all, w) {
                return ['backhoe', 'loader', 'dozer', 'crawler', 'excavator', 'tractor'].some(function (t) { return t.indexOf(w) === 0; }) ? '' : all;
            })
            .replace(/^[^a-z0-9]+|[^a-z0-9+]+$/g, '');
        // still typing "580 Super ..."
        var model = norm(rest).replace(/(\d) ?s(?:u(?:p(?:er?)?)?)?$/, '$1s');
        var start = squash(model);
        var names = model ? [model].concat((aliases ? aliases(start.toUpperCase()) : []).map(norm)) : [];
        var anyBrand = !brands.length || brands.some(function (b) { return pageBrands.indexOf(b) !== -1; });

        // Machine words are not part of a model: without this "450C" matched "450 Crawler" (Dec 30 2026).
        function dropWords(s) {
            return s.replace(/\b(backhoes?|loaders?|dozers?|crawlers?|excavators?|tractors?|parts?|models?)\b/g, ' ');
        }
        // "TD-8" and "TD 8" are the TD8
        function squash(s) { return s.replace(/ /g, '').replace(/^([a-z]+)-(?=\d)/, '$1'); }
        function starts(code, search) {
            return !!search && code.indexOf(search) === 0 &&
                !(/\d$/.test(search) && /\d/.test(code.charAt(search.length)));
        }
        function hasText(text) {
            // As typed. Split before dropping brackets, so "(401D, 480C After Serial ...)" still finds the 480C.
            if (String(text || '').toLowerCase().split(/[,\/]/).some(function (c) {
                c = c.replace(/\([^)]*\)/g, '').trim();
                return starts(/\d [a-z]$/.test(literal) ? dropWords(c).trim() : c, literal);
            })) return true;
            var bare = dropWords(String(text || '').toLowerCase().replace(/\([^)]*\)/g, ' '));
            if (!model) return false;
            return expand(norm(bare)).split(/[,\/]/).some(function (c) { return starts(squash(c), start); }) ||
                hasModel(names, expand(norm(text)));
        }
        return {
            // false when only a brand was typed. The diagram pages' box (custom/category-table-body.html) also
            // searches descriptions, where "case" can mean a transfer case, so it skips the model rule then.
            hasModel: !!model,
            // p = { brand, fitsModel }
            shows: function (p) {
                if (!literal) return true;
                if (!anyBrand) {
                    var own = brandsIn(p.brand).concat(brandsIn(p.fitsModel));
                    if (own.length && !brands.some(function (b) { return own.indexOf(b) !== -1; })) return false;
                }
                return (!model && brands.length > 0) || hasText(p.fitsModel);
            },
            // The Fits Model text cut into [{ text, hit }], hit = a model that matched.
            pieces: function (text) {
                var out = [];
                String(text || '').split(/(,)/).forEach(function (item) {
                    var parts = item.split(/(\/)/), hits = parts.map(hasText);
                    if (hits.indexOf(true) === -1 && hasText(item)) { parts = [item]; hits = [true]; }  // "928G/H/HZ"
                    parts.forEach(function (t, i) {
                        var m = hits[i] && /^(\s*)([^(]*[^(\s])([\s\S]*)$/.exec(t);
                        if (m) out.push({ text: m[1], hit: false }, { text: m[2], hit: true }, { text: m[3], hit: false });
                        else out.push({ text: t, hit: !!hits[i] });
                    });
                });
                return out.filter(function (x) { return x.text; });
            }
        };
    }
    return { part: part, matches: matches, fitsSome: fitsSome, brandsIn: brandsIn, modelFilter: modelFilter };
})();
