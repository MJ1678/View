/** ตัวช่วยอ่านชื่อ Web App: deploy ครั้งเดียว (Execute as: Me, Who has access: Anyone) */
function doGet(e) {
  var url = String((e && e.parameter && e.parameter.url) || '');
  var allowed = /^https:\/\/script\.google\.com\/(?:macros|a\/macros\/[A-Za-z0-9.-]+|a\/[A-Za-z0-9.-]+\/macros)\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
  var title = allowed.test(url) ? readTitle(url) : '';
  return ContentService.createTextOutput(JSON.stringify({ title: title }))
    .setMimeType(ContentService.MimeType.JSON);
}

function readTitle(url) {
  var cache = CacheService.getScriptCache();
  var key = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, url));
  var title = cache.get(key);
  if (title) return title;
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return '';
  var m = res.getContentText().match(/<title[^>]*>([^<]*)<\/title>/i);
  if (!m) return '';
  title = decodeEntities(m[1]).trim().slice(0, 80);
  if (title) cache.put(key, title, 600);
  return title;
}

function decodeEntities(s) {
  var named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (all, c) {
    if (c.charAt(0) !== '#') return named[c.toLowerCase()] || all;
    var hex = c.charAt(1).toLowerCase() === 'x';
    return String.fromCodePoint(parseInt(c.slice(hex ? 2 : 1), hex ? 16 : 10));
  });
}
