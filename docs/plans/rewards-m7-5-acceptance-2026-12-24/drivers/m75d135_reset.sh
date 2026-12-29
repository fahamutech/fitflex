#!/bin/bash
# Fresh isolated simulation database + D-R135 synthetic data; restarts ONLY my own backend on port 4475.
S=/private/tmp/claude-501/s/441663584169/scratchpad; DB=fitflex_e2e_m75web_1224
[[ "$(sed -E 's#.*/##' $S/dburl_m75web)" == "$DB" ]] || exit 1
PID=$(lsof -tiTCP:4475 -sTCP:LISTEN); if [[ -n "$PID" ]]; then lsof -a -p $PID -d cwd -Fn | grep -q "/.wt-fn-m75acc-1224$" || { echo "port 4475 is not mine"; exit 1; }; kill $PID; sleep 2; fi
dropdb --if-exists --force $DB || exit 1; createdb $DB || exit 1
cd /Users/chollo/FitFlex/.wt-fn-m75acc-1224 || exit 1
. $S/m75web_env.sh
[[ -n "$1" ]] && export $1
npx knex --knexfile knexfile.cjs migrate:latest 2>&1 | tail -1 | cut -c1-40
rm -f $S/m75d135_state.json
FITFLEX_FUNCTIONS_DIR=$PWD node $S/m75d135_world.mjs seed 2>/dev/null | tail -1 | cut -c1-200
nohup /usr/local/bin/bfast fs serve --port 4475 --static > $S/m75web_backend.log 2>&1 &
for i in $(seq 1 30); do sleep 1; curl -s -m 2 http://localhost:4475/health | grep -q '"ok"' && { echo "backend up"; exit 0; }; done; echo "backend did not start"; exit 1
