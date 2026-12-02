/* ════════════════════════════════════════════════════════════════════
   Donate page — GoCardless flow.

   The visitor picks an amount and one-off/monthly. The form posts to
   POST /api/donation on our server, which creates a GoCardless
   billing request and returns the hosted authorisation URL. The
   visitor is redirected to GoCardless to confirm with their bank,
   then lands back here with ?status=return (or =cancelled).

   No keys live in this file — the server holds the access token.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── Return from GoCardless ──────────────────────────────────────── */
  var status = new URLSearchParams(window.location.search).get('status');
  var result = document.getElementById('donateResult');
  if (result && status) {
    var title = document.getElementById('donateResultTitle');
    var text = document.getElementById('donateResultText');
    if (status === 'return') {
      if (title) title.innerHTML = 'Thank <span class="accent">You</span>';
      if (text) text.textContent = 'Your bank is confirming the payment — you’ll receive confirmation from your bank, and the club will be notified by GoCardless. Thank you for supporting the akhara.';
    } else if (status === 'cancelled') {
      if (title) title.innerHTML = 'Payment <span class="accent">Not Completed</span>';
      if (text) text.textContent = 'Nothing has been taken. You’re welcome to try again whenever suits — and thank you for thinking of the club.';
    }
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ── The donation form ───────────────────────────────────────────── */
  var form = document.getElementById('donateForm');
  if (!form) return;
  var err = document.getElementById('donateError');
  var btn = document.getElementById('donateBtn');

  function showErr(msg) {
    if (!err) return;
    err.textContent = msg;
    err.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (err) err.hidden = true;

    var amountPence = Math.round(parseFloat(form.amount.value || '') * 100);
    if (!Number.isInteger(amountPence) || amountPence < 100 || amountPence > 1000000) {
      showErr('Please enter a donation between £1 and £10,000.');
      return;
    }
    var frequency = form.frequency.value;

    if (btn) btn.disabled = true;
    fetch('/api/donation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountPence: amountPence, frequency: frequency }),
    })
      .then(function (r) {
        return r.json().catch(function () { return { ok: false, error: 'Could not reach the club server.' }; });
      })
      .then(function (d) {
        if (d.ok && d.authorisation_url) {
          window.location.href = d.authorisation_url;   // off to GoCardless
        } else {
          showErr(d.error || 'Something went wrong — please try again.');
          if (btn) btn.disabled = false;
        }
      })
      .catch(function () {
        showErr('Could not reach the club server — please try again, or give by bank transfer.');
        if (btn) btn.disabled = false;
      });
  });
})();
