/* My Bill Desk - password OTP mail service (Google Apps Script) */

// Only these addresses can receive an OTP. Add every user's e-mail ID, in small letters.
const ALLOWED_EMAILS = [
  'energypackolkata@gmail.com'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const req = JSON.parse(e.postData.contents);
    const email = String(req.email || '').trim().toLowerCase();
    if (ALLOWED_EMAILS.indexOf(email) < 0) return reply(false, 'This e-mail ID is not listed in the mail script.');
    const cache = CacheService.getScriptCache();

    if (req.action === 'send') {
      if (cache.get('wait_' + email)) return reply(false, 'Wait one minute before asking for another OTP.');
      const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid());
      const number = bytes.slice(0, 4).reduce(function (a, b) { return a * 256 + (b & 255); }, 0);
      const otp = ('00000' + (number % 1000000)).slice(-6);
      MailApp.sendEmail(email, 'My Bill Desk - password OTP',
        'Your OTP is ' + otp + '. It is valid for 10 minutes.\nIf you did not ask for it, tell your Admin.\n\nEnergypac Engineering Limited');
      cache.put('otp_' + email, JSON.stringify({ otp: otp, tries: 0, until: Date.now() + 600000 }), 600);
      cache.put('wait_' + email, '1', 60);
      return reply(true);
    }

    if (req.action === 'verify') {
      const saved = JSON.parse(cache.get('otp_' + email) || 'null');
      if (!saved || Date.now() > saved.until) return reply(false, 'The OTP has expired. Ask for a new one.');
      if (saved.tries >= 5) return reply(false, 'Too many wrong attempts. Ask for a new OTP.');
      if (String(req.otp) !== saved.otp) {
        saved.tries++;
        cache.put('otp_' + email, JSON.stringify(saved), Math.max(1, Math.ceil((saved.until - Date.now()) / 1000)));
        return reply(false, 'The OTP is wrong.');
      }
      cache.remove('otp_' + email);
      return reply(true);
    }
    return reply(false, 'Unknown request.');
  } catch (err) {
    return reply(false, 'Mail service error: ' + err.message);
  } finally {
    lock.releaseLock();
  }
}

function reply(ok, error) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, error: error || '' }))
    .setMimeType(ContentService.MimeType.JSON);
}
