// Glass that can only ship to the lower 48: what counts as glass, where it can ship, the red message,
// and the block on the checkout buttons in the header cart and the "Added to your cart" pop-up.
// Loaded on every page (components/common/footer.html), and by the cart and checkout glass blocks
// through components/common/glass-rules.html. Change the glass list or rules here only.
// Tests: node assets/js/test-unit/bt-glass.test.js
window.btGlass = window.btGlass || (function () {
  var GLASS_IDS = {854:1,855:1,7157:1,7678:1,7679:1,9901:1,21244:1,29551:1,29910:1,856:1,857:1,858:1,859:1,860:1,861:1,862:1,863:1,864:1,865:1,866:1,867:1,868:1,869:1,870:1,952:1,954:1,955:1,958:1,959:1,960:1,961:1,962:1,963:1,964:1,966:1,967:1,968:1,969:1,970:1,971:1,972:1,973:1,974:1,975:1,976:1,977:1,978:1,979:1,980:1,981:1,1569:1,1574:1,1577:1,1583:1,1588:1,1589:1,1590:1,1591:1,1594:1,1595:1,1596:1,1597:1,1598:1,1599:1,1600:1,1601:1,1602:1,2563:1,2564:1,2565:1,2567:1,2568:1,2596:1,2597:1,2598:1,2604:1,2648:1,2732:1,2733:1,2734:1,3160:1,3165:1,3166:1,3352:1,4458:1,4473:1,4474:1,4475:1,4476:1,4477:1,5866:1,5867:1,5868:1,5869:1,5870:1,5871:1,7248:1,7410:1,7505:1,7519:1,7632:1,7891:1,7897:1,7898:1,7899:1,7900:1,7901:1,7902:1,7903:1,7977:1,7979:1,7980:1,7981:1,7982:1,7983:1,7984:1,7985:1,7986:1,7987:1,7988:1,7989:1,7990:1,7991:1,7992:1,7993:1,8042:1,8043:1,8175:1,8176:1,8198:1,8534:1,8838:1,8839:1,8986:1,9018:1,9059:1,9560:1,9561:1,9562:1,9563:1,9564:1,9566:1,9571:1,9573:1,9574:1,9575:1,9576:1,9577:1,9578:1,9581:1,9582:1,9902:1,9903:1,9904:1,9975:1,10310:1,10312:1,10313:1,12397:1,12550:1,12558:1,12578:1,12589:1,12592:1,12603:1,14889:1,15208:1,15240:1,15241:1,15242:1,15246:1,15247:1,15251:1,15252:1,15253:1,15254:1,15255:1,15256:1,15257:1,15258:1,15290:1,15291:1,15294:1,15295:1,15296:1,15298:1,15302:1,15304:1,15305:1,15306:1,15307:1,15308:1,15311:1,15312:1,15350:1,15351:1,15352:1,15353:1,15356:1,15389:1,15390:1,15391:1,15392:1,15393:1,15394:1,15395:1,15396:1,15397:1,15398:1,15399:1,15400:1,15401:1,15409:1,15411:1,15412:1,15414:1,15415:1,15419:1,15421:1,15423:1,15425:1,15426:1,15427:1,15429:1,15431:1,15432:1,15434:1,15435:1,15437:1,15440:1,15441:1,15442:1,15478:1,15479:1,15480:1,15481:1,15482:1,15483:1,15485:1,15486:1,15487:1,15488:1,15489:1,15490:1,15492:1,15493:1,15494:1,15495:1,15496:1,15497:1,15498:1,15499:1,15500:1,15501:1,15502:1,15503:1,15504:1,15505:1,15506:1,15507:1,15508:1,15509:1,15510:1,15513:1,15514:1,15515:1,15516:1,15517:1,15518:1,15519:1,15520:1,15521:1,15522:1,15523:1,15524:1,15525:1,15527:1,15528:1,15529:1,15530:1,15532:1,15533:1,15534:1,15535:1,15536:1,15537:1,15538:1,15539:1,15540:1,15541:1,15542:1,15543:1,15544:1,15545:1,15546:1,15548:1,15550:1,15551:1,15552:1,15553:1,15555:1,15556:1,15557:1,15559:1,15560:1,15562:1,15563:1,15564:1,15565:1,17508:1,17509:1,17510:1,17511:1,17512:1,17513:1,17514:1,17515:1,17516:1,17517:1,17518:1,17519:1,17524:1,17525:1,17526:1,17527:1,17528:1,17529:1,17530:1,17531:1,17532:1,17533:1,17534:1,17536:1,17537:1,17538:1,17539:1,17540:1,17542:1,17543:1,17545:1,17548:1,17552:1,17553:1,17554:1,17556:1,17557:1,17559:1,17561:1,17563:1,17566:1,17567:1,17585:1,17586:1,17587:1,17588:1,17589:1,17590:1,17591:1,17592:1,17593:1,17594:1,17595:1,17596:1,17597:1,17598:1,17599:1,17600:1,17601:1,17602:1,17604:1,17605:1,17606:1,17607:1,17608:1,17609:1,17610:1,17611:1,17612:1,21108:1,21137:1,21177:1,21179:1,21180:1,21181:1,21182:1,21183:1,21184:1,21185:1,21186:1,21187:1,21188:1,21189:1,21190:1,21191:1,21192:1,21193:1,21194:1,21195:1,21196:1,21245:1,21246:1,21255:1,21301:1,21421:1,21425:1,21426:1,21427:1,21428:1,23215:1,23216:1,23217:1,23223:1,23745:1,23746:1,23747:1,23748:1,23749:1,23751:1,23752:1,23753:1,23754:1,23755:1,23756:1,23757:1,23758:1,23760:1,23761:1,23762:1,23763:1,23764:1,23765:1,23766:1,23767:1,23768:1,23769:1,23770:1,23772:1,23773:1,23774:1,23775:1,23776:1,23777:1,23778:1,23779:1,23780:1,23781:1,23782:1,23783:1,23784:1,23785:1,23786:1,23787:1,23788:1,23789:1,23791:1,23792:1,23793:1,23794:1,23795:1,23796:1,23797:1,23798:1,23803:1,23804:1,23805:1,23806:1,23809:1,23810:1,23811:1,23988:1,24031:1,24032:1,24178:1,24192:1,24244:1,24862:1,27016:1,27902:1,27903:1,27904:1,27905:1,27906:1,27907:1,27908:1,27909:1,27910:1,27911:1,28156:1,28157:1,28158:1,28159:1,28160:1,28161:1,28162:1,28163:1,28164:1,28165:1,28166:1,28167:1,28168:1,28169:1,28170:1,28171:1,28172:1,28173:1,28174:1,28175:1,28176:1,28177:1,28178:1,28179:1,28180:1,28181:1,28182:1,28183:1,28184:1,28185:1,28186:1,28189:1,28190:1,28192:1,28193:1,28194:1,28195:1,28196:1,28197:1,28198:1,28199:1,28200:1,28201:1,28203:1,28204:1,28206:1,28207:1,28208:1,28209:1,28210:1,28211:1,28212:1,28213:1,28214:1,28215:1,28216:1,28217:1,28218:1,28219:1,28220:1,28221:1,28222:1,28223:1,28224:1,28225:1,28226:1,28227:1,28228:1,28229:1,28230:1,28231:1,28232:1,28233:1,28234:1,28235:1,28236:1,28237:1,28238:1,28239:1,28240:1,28241:1,28242:1,28243:1,28244:1,28245:1,28246:1,28247:1,28248:1,28249:1,28250:1,28251:1,28252:1,28253:1,28254:1,28255:1,28256:1,28257:1,28258:1,28259:1,28260:1,28261:1,28262:1,28263:1,28264:1,28265:1,28266:1,28267:1,28268:1,28269:1,28270:1,28271:1,28272:1,28273:1,28274:1,28275:1,28276:1,28277:1,28278:1,28279:1,28280:1,28281:1,28282:1,28283:1,28284:1,29888:1,29889:1,29890:1,29891:1,29892:1,29894:1,29895:1,29896:1,29897:1,29898:1,29899:1,29900:1,29901:1,29903:1,29904:1,29905:1,29906:1,29907:1,29908:1,29911:1,29912:1,29913:1,29914:1,29915:1,29916:1,29917:1,29918:1,29919:1,29921:1,29922:1,29923:1,29924:1,29925:1,29926:1,29927:1,29929:1,29930:1,29931:1,29932:1,29933:1,29934:1,29935:1,29936:1,29937:1,29938:1,29939:1,29940:1,29941:1,29942:1,29943:1,29944:1,29945:1,29946:1,29947:1,29948:1,29949:1,29950:1,29951:1,29952:1,29953:1,29954:1,29955:1,29956:1,29957:1,29958:1,29959:1,29960:1,29961:1,29962:1,29963:1,29964:1,29965:1,29966:1,29967:1,29968:1,29969:1,29970:1,29971:1,29972:1,29973:1,29974:1,29975:1,29976:1,29977:1,29978:1,29979:1,29980:1,29981:1,29982:1,29983:1,29984:1,29985:1,29986:1,29987:1,29988:1,29990:1,29991:1,29992:1,29993:1,29994:1,29995:1,29997:1,29998:1,29999:1,30000:1,30001:1,30538:1,30539:1,30540:1,30541:1,30542:1,30543:1,30544:1,30545:1,30546:1,30547:1,32328:1,32346:1,32369:1,32385:1,32395:1,32397:1,32398:1,32401:1,32406:1,32408:1,32409:1,32410:1,32411:1,32412:1};
  // Same rules used to build the glass list. NOT_GLASS / WINDOW_PART keep out wipers,
  // mirrors, seals, struts, latches, sight glasses, fuel bowls and polycarbonate.
  var GLASS = /glass|windshield|windscreen/i;
  var WINDOW = /window/i;
  var NOT_GLASS = /wiper|washer|mirror|switch|sight glass|fuel|bowl|sediment|receiver drier|lens|seal\b|moulding|gas spring|strut|hour-glass|pump|wiper motor|polycarbonate|weather|channel|slipper|seal bar/i;
  var WINDOW_PART = /latch|handle|seal|frame|bracket|lock|pin\b|roller|strut|spring|damper|catch|moulding|wiper|kit|polycarbonate/i;
  var NOT_LISTED = /cab with glass|^cab for|door assembly|complete door/i;
  // Lower 48 + DC
  var OK_STATES = {AL:1,AZ:1,AR:1,CA:1,CO:1,CT:1,DE:1,DC:1,FL:1,GA:1,ID:1,IL:1,IN:1,IA:1,KS:1,KY:1,
    LA:1,ME:1,MD:1,MA:1,MI:1,MN:1,MS:1,MO:1,MT:1,NE:1,NV:1,NH:1,NJ:1,NM:1,NY:1,NC:1,ND:1,OH:1,
    OK:1,OR:1,PA:1,RI:1,SC:1,SD:1,TN:1,TX:1,UT:1,VT:1,VA:1,WA:1,WV:1,WI:1,WY:1};

  function isGlass(item) {
    if (GLASS_IDS[item.productId]) return true;
    var n = item.name || '';
    if (NOT_LISTED.test(n)) return false;
    if (GLASS.test(n) && !NOT_GLASS.test(n)) return true;
    return WINDOW.test(n) && !WINDOW_PART.test(n);
  }
  function blockedAddress(country, state) {
    if (!country) return false;                 // not entered yet
    if (country !== 'US') return true;          // outside the US
    if (!state) return false;
    return !OK_STATES[String(state).toUpperCase()];  // Alaska, Hawaii, territories, military
  }

  function buildMsg(glassItems, removeHtml) {
    var box = document.createElement('div');
    box.id = 'bt-glass-msg';
    box.setAttribute('role', 'alert');
    var t = document.createElement('strong'); t.className = 'bt-glass-title';
    t.textContent = "We can't ship glass to this address";
    var p1 = document.createElement('p');
    p1.textContent = "Cab glass can only ship to the lower 48 United States. We can't send it to Alaska, Hawaii or outside the US because it breaks too easily on the long trip.";
    var p2 = document.createElement('p'); p2.textContent = 'Please remove these items to continue:';
    var ul = document.createElement('ul');
    glassItems.forEach(function (i) {
      var li = document.createElement('li');
      li.textContent = i.name + (i.sku ? ' (' + i.sku + ')' : '');
      ul.appendChild(li);
    });
    var p3 = document.createElement('p');
    p3.innerHTML = removeHtml + ' Questions? Call us at <a href="tel:+18009097060">(800) 909-7060</a>.';
    box.appendChild(t); box.appendChild(p1); box.appendChild(p2); box.appendChild(ul); box.appendChild(p3);
    box.setAttribute('data-key', JSON.stringify(glassItems));
    return box;
  }

  return { isGlass: isGlass, blockedAddress: blockedAddress, buildMsg: buildMsg };
})();

// ---- Header cart and pop-up buttons (Dec 30 2026, Michael) ----
// The cart page and /checkout note whether the shopper's latest address is outside the lower 48
// (for this browser tab). While it is, and the cart has glass, every checkout and PayPal-style button in
// the header cart and the pop-up is swapped for a short note. If the cart can't be read the buttons stay,
// so regular customers are never stopped; /checkout has its own glass block.
(function () {
  var G = window.btGlass;
  if (G.setAddress) return;
  var KEY = 'bt_glass_address', AREAS = '#cart-preview-dropdown, .modal';
  var hasGlass = null, asked = 0;

  function saved() {
    try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  // blocked: true / false for a full address. where: what to call it, e.g. "Ontario, Canada".
  G.setAddress = function (blocked, where) {
    var now = saved();
    if (now && now.blocked === !!blocked && now.where === (where || '')) return;
    try { sessionStorage.setItem(KEY, JSON.stringify({ blocked: !!blocked, where: where || '' })); } catch (e) {}
    check();
  };
  G.savedAddress = saved;
  // The cart page and /checkout already know what is in the cart.
  G.setHasGlass = function (yes) {
    if (hasGlass === !!yes) return;
    asked++; hasGlass = !!yes; paint();
  };

  function paint() {
    var a = saved(), away = !!(a && a.blocked), root = document.documentElement;
    root.classList.toggle('bt-glass-stop', away && hasGlass === true);
    root.classList.toggle('bt-glass-wait', away && hasGlass === null);
    var stop = away && hasGlass === true;
    [].forEach.call(document.querySelectorAll('.previewCartAction, .bt-atc'), function (box) {
      var note = box.querySelector('.bt-glass-note');
      if (!stop) { if (note) box.removeChild(note); return; }
      if (note) return;
      note = document.createElement('p');
      note.className = 'bt-glass-note';
      note.setAttribute('role', 'alert');
      note.innerHTML = 'We can\'t ship the glass in your cart to this address. <a href="/cart.php">View your cart</a> to fix it.';
      box.insertBefore(note, box.querySelector('.bt-atc-links') || box.firstChild);
    });
  }
  // Ask what is in the cart, but only when the address is one glass can't go to.
  function check() {
    var a = saved();
    if (!a || !a.blocked) { paint(); return; }
    var me = ++asked;
    hasGlass = null; paint();
    var done = function (yes) { if (me === asked) { asked++; hasGlass = yes; paint(); } };
    setTimeout(function () { done(false); }, 5000);
    fetch('/api/storefront/carts', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (c) {
        var li = (c && c[0] && c[0].lineItems) || {};
        done((li.physicalItems || []).some(G.isGlass));
      }).catch(function () { done(false); });
  }

  var css = document.createElement('style'), hide = [], states = ['bt-glass-stop', 'bt-glass-wait'];
  states.forEach(function (s) {
    AREAS.split(', ').forEach(function (area) {
      ['a[href*="/checkout"]', '.bt-atc-help', '.previewCartAction-checkout', '.CheckoutButton', '[id*="CheckoutButton"]',
        '[class*="paypal-button"]', '[id*="paypal-button"]', 'apple-pay-button', '.gpay-button', '[id*="AmazonPay"]'
      ].forEach(function (b) { hide.push('.' + s + ' ' + area + ' ' + b); });
    });
  });
  css.textContent = hide.join(',') + '{display:none !important}' +
    '.bt-glass-note{border:2px solid #b00000;background:#fff3f3;color:#1d2226;border-radius:4px;padding:10px 12px;' +
    'margin:0 0 12px;font-size:16px;line-height:1.4;text-align:left;white-space:normal}' +
    '.bt-glass-note a{display:inline !important;padding:0 !important;margin:0 !important;color:#8a6100 !important;font-weight:700;text-decoration:underline}';
  document.head.appendChild(css);

  // The drop-down and the pop-up are filled in after the page loads, each time they open.
  function watch() {
    new MutationObserver(function (list) {
      var fresh = list.some(function (m) {
        return [].some.call(m.addedNodes, function (n) {
          return n.nodeType === 1 && (n.matches('.previewCart, .bt-atc') || n.querySelector('.previewCart, .bt-atc'));
        });
      });
      if (fresh) check();
    }).observe(document.body, { childList: true, subtree: true });
    check();
  }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
  window.addEventListener('pageshow', function (e) { if (e.persisted) check(); });   // Back button
})();
