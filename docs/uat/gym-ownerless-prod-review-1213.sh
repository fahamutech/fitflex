#!/bin/bash
# Gym directory: READ-ONLY facts about the seven gyms with no owner. NOT YET APPROVED for production: run it only after
# the owner approves this run.
# You paste the production database address; it is not shown, not saved and not sent anywhere but that database.
# The session is read-only and is rolled back. Prints gym business details, counts, dates and yes/no.
# No people's names, contacts, documents, payout details or amounts are printed.
set -u
CODE=/Users/chollo/FitFlex/.wt-fn-gym-dir-phase2-ready-1213
OUT=/Users/chollo/FitFlex/docs/uat/gym-ownerless-prod-review-result-1213.txt
[ -f "$CODE/scripts/gym-ownerless-review.mjs" ] || { echo "Script not found in $CODE"; exit 1; }
printf 'Paste the production DATABASE_URL (hidden), then press Enter: '
read -rs URL; echo
case "$URL" in
  postgres://*|postgresql://*) ;;
  *) echo "That does not look like a Postgres address. Nothing was run."; exit 1 ;;
esac
case "$URL" in
  *@localhost*|*@127.0.0.1*|*://localhost*|*://127.0.0.1*|*://\[::1\]*|*@\[::1\]*|*:///*) [ "${ALLOW_LOCAL_TEST:-0}" = 1 ] || { echo "That is a database on this computer, not production. Nothing was run."; exit 1; } ;;
esac
cd "$CODE" || exit 1
TMP=$(mktemp) || exit 1
trap 'rm -f "$TMP"' EXIT
if FITFLEX_USE_CI_DB=0 DATABASE_URL="$URL" PGOPTIONS='-c default_transaction_read_only=on' \
   node scripts/gym-ownerless-review.mjs --i-have-approval >"$TMP" 2>/dev/null; then
  if [ "${ALLOW_LOCAL_TEST:-0}" = 1 ]; then cat "$TMP"; else tee "$OUT" <"$TMP"; echo; echo "Saved to $OUT"; fi
else
  # The error text is not printed: it could contain the address.
  echo "It did not finish. Check the address and that this computer can reach the database. Nothing was changed."
  exit 1
fi
