/**
 * The backup for messages, and the email notice. Lives in the PRIVATE Google Sheet.
 * Extensions > Apps Script, paste this, then fill in the three lines below.
 * Deploy > New deployment > Web app. Run as: Me. Who has access: Anyone.
 */
const CLUB_EMAIL = '';        // where notices are sent
const SECRET = '';            // the same text as MESSAGE_SCRIPT_SECRET on Render
const PUBLIC_SHEET_ID = '';   // only needed if the site cannot read the public sheet directly

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const m = JSON.parse(e.postData.contents), ok = (s, max) => typeof s === 'string' && s.trim() && s.length <= max;
    if (m.website) return reply({ ok: true });
    if (!ok(m.id, 60) || !ok(m.name, 120) || !ok(m.email, 200) || !ok(m.message, 4000) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) return reply({ ok: false });
    const known = SECRET && m.notify === SECRET;
    if (!known) {
      const cache = CacheService.getScriptCache(), n = Number(cache.get('count') || 0); if (n >= 40) return reply({ ok: false }); cache.put('count', String(n + 1), 3600);
      const book = SpreadsheetApp.getActive(), sheet = book.getSheetByName('messages') || book.insertSheet('messages'), rows = sheet.getLastRow();
      if (rows && sheet.getRange(1, 1, rows, 1).getValues().some((r) => r[0] === m.id)) return reply({ ok: true });
      // Plain-text cells, so nothing a visitor types can run as a formula.
      sheet.getRange(rows + 1, 1, 1, 6).setNumberFormat('@').setValues([[m.id, new Date().toISOString(), m.name, m.email, m.message, 'new']]);
    }
    // The message is already safe, so a full mail quota must not look like a failure.
    if (CLUB_EMAIL) try { MailApp.sendEmail({ to: CLUB_EMAIL, replyTo: m.email, subject: 'New message from the website', body: m.name + ' (' + m.email + ') wrote:\n\n' + m.message }); } catch (err) { console.error(err); }
    return reply({ ok: true });
  } catch (err) { return reply({ ok: false }); } finally { lock.releaseLock(); }
}
/** Only for the case where the browser is not allowed to read the public sheet itself. */
function doGet() {
  const sheet = SpreadsheetApp.openById(PUBLIC_SHEET_ID).getSheetByName('snapshot');
  const cells = sheet.getRange(1, 1, Math.max(1, sheet.getLastRow()), 1).getValues();
  return ContentService.createTextOutput(cells.map((r) => '"' + String(r[0]).replace(/"/g, '""') + '"').join('\n')).setMimeType(ContentService.MimeType.CSV);
}
function reply(v) { return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON); }
