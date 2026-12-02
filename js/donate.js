/* ════════════════════════════════════════════════════════════════════
   Donate page — GoCardless link.

   When the club has created a GoCardless payment link (dashboard →
   "Create payment" → one-off payment → Pay by Bank for new GBP
   customers, or a Payment Page for recurring direct debits), paste
   the link below. The Donate button appears automatically — nothing
   else to change.

   Example:
     var GOCARDLESS_DONATE_URL = 'https://pay.gocardless.com/flow/…';
   ════════════════════════════════════════════════════════════════════ */
var GOCARDLESS_DONATE_URL = '';

(function () {
  'use strict';
  var btn = document.getElementById('gcDonateBtn');
  var note = document.getElementById('gcDonateNote');
  if (!btn || !note) return;
  if (GOCARDLESS_DONATE_URL) {
    btn.href = GOCARDLESS_DONATE_URL;
    btn.hidden = false;
    note.hidden = true;
  }
})();
