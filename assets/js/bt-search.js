// Storefront search helpers, loaded by components/common/footer.html on every page.
// Kept out of the footer on purpose: BigCommerce packages a copy of the footer into every page
// template, and the theme hit its 100 MB size limit (TR-301) on Dec 29 2026.

// Checked search (Dec 29 2026). Klevu is asked BEFORE a search is changed:
//  - any number typed (part number, model, year, size): search exactly what was typed
//  - words only ("window latch"): add the saved My Machine model, but only when Klevu finds
//    products matching every word. Otherwise Klevu shows anything matching ANY word
//    ("311292 590SM" returned 758 products).
//  - two groups of digits ("478 32496"): join them only when the joined number is a real SKU.
// If Klevu is slow or down, the search runs as typed.
window.btSearch = (function () {
    var cache = {};      // search -> { term, model, joined }
    var pending = {};    // search -> Promise
    function squash(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
    function clean(q) { return String(q || '').trim().replace(/\s+/g, ' '); }
    function savedModel() {
        try { return String((JSON.parse(localStorage.getItem('bt_machines') || '[]')[0] || {}).model || ''); }
        catch (e) { return ''; }
    }
    function digitGroups(q) { return clean(q).match(/^(\d+) (\d+)$/); }
    function wantsModel(q, model) {
        return !!q && !!model && !/\d/.test(q) && q.toLowerCase().indexOf(model.toLowerCase()) === -1;
    }
    function ask(terms) {
        return fetch('https://uscs33v2.ksearchnet.com/cs/v2/search', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ context: { apiKeys: ['klevu-171839235759717388'] },
                recordQueries: terms.map(function (t, i) {
                    return { id: 'bt' + i, typeOfRequest: 'SEARCH',
                        settings: { query: { term: t }, limit: 10, typeOfRecords: ['KLEVU_PRODUCT'] } };
                }) })
        }).then(function (r) { return r.json(); }).then(function (d) {
            return terms.map(function (t, i) {
                return d.queryResults.filter(function (x) { return x.id === 'bt' + i; })[0];
            });
        });
    }
    function key(q) { return clean(q).toLowerCase() + '|' + savedModel(); }
    // Answer already known (or no question to ask)? Returns it, else null.
    function known(q) {
        q = clean(q);
        if (!digitGroups(q) && !wantsModel(q, savedModel())) return { term: q };
        return cache[key(q)] || null;
    }
    function plan(q) {
        q = clean(q);
        var ready = known(q);
        if (ready) return Promise.resolve(ready);
        var k = key(q);
        if (pending[k]) return pending[k];
        var groups = digitGroups(q), model = savedModel(), work;
        if (groups) {
            var joined = groups[1] + groups[2];
            work = ask([joined, groups[1] + '-' + groups[2]]).then(function (res) {
                for (var i = 0; i < res.length; i++) {
                    var recs = res[i].records || [];
                    for (var j = 0; j < recs.length; j++) {
                        if (squash(recs[j].sku) === joined) return { term: i === 0 ? joined : recs[j].sku, joined: true };
                    }
                }
                return { term: q };
            });
        } else {
            work = ask([q + ' ' + model]).then(function (res) {
                var m = res[0].meta;
                var everyWord = m.totalResultsFound > 0 && /^(WILDCARD_)?AND$/.test(m.typeOfSearch);
                return everyWord ? { term: q + ' ' + model, model: model } : { term: q };
            });
        }
        pending[k] = work.then(function (r) { cache[k] = r; delete pending[k]; return r; },
            function () { delete pending[k]; return { term: q }; });
        return pending[k];
    }
    // Same as plan(), but never holds a shopper up for more than about a second.
    function planSoon(q) {
        return Promise.race([plan(q), new Promise(function (done) {
            setTimeout(function () { done({ term: clean(q) }); }, 1200);
        })]);
    }
    return { plan: plan, planSoon: planSoon, known: known, digitGroups: digitGroups, squash: squash };
})();

(function () {
    // Klevu swaps the #search node after load and adds a second one on the results page,
    // so the box is always looked up from the event instead of being captured here.
    function boxOf(form) { return form && form.querySelector ? form.querySelector('#search') : null; }
    var approved = null;   // form whose search text has already been checked

    // Enter and the magnifier both end in a submit.
    window.addEventListener('submit', function (e) {
        var form = e.target, box = boxOf(form);
        if (!box || !box.value.trim()) return;
        if (approved === form) { approved = null; return; }
        function apply(r) {
            if (r.term !== box.value) box.value = r.term;
            if (r.model) btMMTrack('mm_search_append', { mm_model: r.model });
        }
        var ready = window.btSearch.known(box.value);
        if (ready) { apply(ready); return; }
        e.preventDefault();
        e.stopImmediatePropagation();
        if (form.btChecking) return;
        form.btChecking = true;
        window.btSearch.planSoon(box.value).then(function (r) {
            form.btChecking = false;
            apply(r);
            if (form.requestSubmit) { approved = form; form.requestSubmit(); approved = null; } else form.submit();
        });
    }, true);

    // Look the answer up while the shopper types, so submitting rarely has to wait.
    var timer = null;
    document.addEventListener('input', function (e) {
        var box = e.target;
        if (!box || box.id !== 'search') return;
        clearTimeout(timer);
        timer = setTimeout(function () {
            var typed = box.value;
            if (typed.trim().length < 3 || window.btSearch.known(typed)) return;
            window.btSearch.plan(typed).then(function (r) {
                // Redraw the quick results with the joined part number.
                if (r.joined && box.value === typed) box.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
            });
        }, 250);
    }, true);

    // Quick results: search the joined part number once it is known to be real.
    var tries = 0;
    var wait = setInterval(function () {
        var boxes = (window.klevu && klevu.search && klevu.search.extraSearchBox) || [];
        for (var i = 0; i < boxes.length; i++) {
            var chain = null;
            try { chain = boxes[i].getScope().chains.processors.inputString; } catch (e) {}
            if (!chain || boxes[i].btJoinHook) continue;
            boxes[i].btJoinHook = true;
            chain.add({ name: 'btJoinPartNumber', fire: function (data) {
                var r = window.btSearch.digitGroups(data.context.term) && window.btSearch.known(data.context.term);
                if (r && r.joined) data.context.term = r.term;
            } });
        }
        if (++tries > 40) clearInterval(wait);
    }, 250);
})();

// Zero-result retry (Nov 2026). Klevu needs every word to match, so one extra word
// ("1997 case 580 super l fuel pump") empties a search we have parts for. ONLY when a
// 3+ word search finds nothing, retry without years/filler words, then without generic
// words (backhoe, assembly, case...). Accept a retry only if it finds 1-60 products (a
// focused set, not fuzzy junk); otherwise leave the normal "no results" page alone.
// Searches that already return results are never touched.
(function () {
    var landing = document.querySelector('.klevuLanding');
    if (!landing) return;
    var params = new URLSearchParams(window.location.search);
    var q = (params.get('search_query') || '').trim();
    var from = params.get('bt_from');

    // Help box shown when a search still finds nothing (after any retry): points the
    // customer to call/text or the Parts Request form so a dead-end search can become a lead.
    var helpShown = false;
    function showHelp() {
        if (helpShown || !q) return;
        helpShown = true;
        var box = document.createElement('div');
        box.className = 'bt-noresults-help';
        box.style.cssText = 'font-size:17px;line-height:1.5;color:#222;background:#fff8e1;border:1px solid #e0c060;padding:14px 18px;margin:0 0 16px;';
        box.innerHTML = '<p style="margin:0 0 6px;font-size:19px;font-weight:700;">Can\'t find your part? We may still be able to get it.</p>' +
            '<p style="margin:0;">Call or text <a class="bt-help-phone" href="tel:+18009097060" style="font-weight:700;color:#8a6100;text-decoration:underline;">(800) 909-7060</a> with the part number, or send us a ' +
            '<a class="bt-help-request" href="/pages/parts-request/" style="font-weight:700;color:#8a6100;text-decoration:underline;">Parts Request</a>.</p>';
        landing.parentNode.insertBefore(box, landing);
        btMMTrack('search_no_results_help_shown', { search_term: q });
        box.querySelector('.bt-help-phone').addEventListener('click', function () { btMMTrack('search_no_results_help_call', { search_term: q }); });
        box.querySelector('.bt-help-request').addEventListener('click', function () { btMMTrack('search_no_results_help_request', { search_term: q }); });
    }

    if (from) {
        var note = document.createElement('p');
        note.className = 'bt-retry-note';
        note.style.cssText = 'font-size:16px;line-height:1.5;color:#222;background:#fff8e1;border:1px solid #e0c060;padding:10px 14px;margin:0 0 16px;';
        note.textContent = 'We could not find an exact match for "' + from + '". Showing results for "' + q + '" instead.';
        landing.parentNode.insertBefore(note, landing);
        btMMTrack('search_zero_retry_shown', { search_original: from, search_retry: q });
        return;
    }
    // Part numbers typed with dashes/dots/slashes/spaces ("338-1462", "jd4219t-ce") that find
    // nothing get one retry with those characters removed ("3381462").
    var qWords = q.split(/\s+/);
    var isPn = qWords.length <= 2 && /[-.\/\s]/.test(q) && qWords.every(function (w) { return /\d/.test(w); });
    if (!isPn && qWords.length < 3) {
        // No retry for short searches: just watch Klevu's results for its "no results" message.
        var watch = new MutationObserver(function () {
            if (/no results found/i.test(landing.textContent)) { watch.disconnect(); showHelp(); }
        });
        watch.observe(landing, { childList: true, subtree: true });
        setTimeout(function () { watch.disconnect(); }, 15000);
        return;
    }

    var STOP = ['for','a','an','the','on','of','to','my','with','and','in','at','from','fits','fit','fitting','that','this','is','am','are','i','im','need','needs','looking','find','trying','want','part','parts','number','num','no','oem','new','used','please','price','precio','sale','right','left','side','sides','both','hand','rh','lh','year','model','serial','equipment','machine','what','where','which','does','do','you','have','compatible'];
    var GENERIC = ['backhoe','backhoes','loader','loaders','tractor','tractors','dozer','dozers','crawler','excavator','assembly','assy','set','complete','replacement','series','ii','2wd','4wd','case'];
    function candidates(s) {
        var words = s.toLowerCase()
            .replace(/[^a-z0-9\s-]/g, ' ')
            .replace(/\b(19|20)\d{2}\b/g, ' ')
            .replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
        var out = [];
        function push(arr) {
            var c = arr.join(' ');
            if (arr.length >= 2 && c !== s.toLowerCase() && out.indexOf(c) === -1) out.push(c);
        }
        var a = words.filter(function (w) { return STOP.indexOf(w) === -1; });
        push(a);
        push(a.filter(function (w) { return GENERIC.indexOf(w) === -1; }));
        return out;
    }
    // Part words the shopper typed (no model numbers, years, or filler). Nov 2026: a
    // retry is only used if its top results actually name the part they asked for,
    // e.g. "wire harness 580L" must not turn into a control cable or AC blower.
    var FILLER = ['kit','kits','rebuild','rebuilt','repair','replace','genuine','original','heavy','duty','upper','lower','front','rear','inner','outer','one','two','three','super','nseries','john','deere','ford','holland','cat','caterpillar','bobcat','kubota','komatsu','international','farmall','landscaper','landscapers','landscrapers','forklift','forklifts','wheel'];
    function keyWords(s) {
        var out = [];
        s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\b(19|20)\d{2}\b/g, ' ')
          .split(/\s+/).forEach(function (w) {
            if (w.length < 3 || /\d/.test(w) || STOP.indexOf(w) > -1 || GENERIC.indexOf(w) > -1 || FILLER.indexOf(w) > -1) return;
            w = w.replace(/(es|s)$/, '');
            if (out.indexOf(w) === -1) out.push(w);
        });
        return out;
    }
    // Main noun (last part word) must appear in a top-5 result name, plus at least half the part words.
    function namesMatch(names, keys) {
        if (!keys.length) return true;
        var head = keys[keys.length - 1], need = Math.ceil(keys.length / 2);
        return names.some(function (nm) {
            if (nm.indexOf(head) === -1) return false;
            return keys.filter(function (k) { return nm.indexOf(k) > -1; }).length >= need;
        });
    }
    function look(term) {
        return fetch('https://uscs33v2.ksearchnet.com/cs/v2/search', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ context: { apiKeys: ['klevu-171839235759717388'] },
                recordQueries: [{ id: 'bt', typeOfRequest: 'SEARCH',
                    settings: { query: { term: term }, limit: 5, typeOfRecords: ['KLEVU_PRODUCT'] } }] })
        }).then(function (r) { return r.json(); })
          .then(function (d) {
              var res = d.queryResults[0];
              return { n: res.meta.totalResultsFound || 0,
                       names: (res.records || []).map(function (x) { return (x.name || '').toLowerCase(); }) };
          });
    }
    function count(term) { return look(term).then(function (r) { return r.n; }); }
    // A link or bookmark with a spaced part number ("478 32496") goes to the joined number
    // when that is a real SKU. Searches from the box are already joined by btSearch.
    var joinCheck = window.btSearch.digitGroups(q) ? window.btSearch.plan(q) : Promise.resolve({});
    joinCheck.then(function (r) {
        if (!r.joined) return count(q);
        params.set('search_query', r.term);
        window.location.replace(window.location.pathname + '?' + params.toString());
        return 1;
    }).then(function (n) {
        if (n > 0) return;
        var list = isPn ? [q.toLowerCase().replace(/[-.\/\s]/g, '')] : candidates(q);
        var keys = isPn ? [] : keyWords(q);
        (function next(i) {
            if (i >= list.length) { showHelp(); return; }
            look(list[i]).then(function (r) {
                var m = r.n;
                if (m > 0 && m <= 60 && namesMatch(r.names, keys)) {
                    window.location.replace('/search.php?search_query=' + encodeURIComponent(list[i]) +
                        '&bt_from=' + encodeURIComponent(q));
                } else { next(i + 1); }
            }).catch(function () { showHelp(); });
        })(0);
    }).catch(function () {});
})();
