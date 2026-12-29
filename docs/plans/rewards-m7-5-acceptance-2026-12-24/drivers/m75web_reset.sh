#!/bin/bash
# Fresh isolated simulation database + synthetic people; restarts ONLY my own backend on port 4475.
S=/private/tmp/claude-501/s/441663584169/scratchpad; DB=fitflex_e2e_m75web_1224
[[ "$(sed -E 's#.*/##' $S/dburl_m75web)" == "$DB" ]] || exit 1
PID=$(lsof -tiTCP:4475 -sTCP:LISTEN); if [[ -n "$PID" ]]; then lsof -a -p $PID -d cwd -Fn | grep -q "/.wt-fn-m75acc-1224$" || { echo "port 4475 is not mine"; exit 1; }; PP=$(ps -o ppid= -p $PID | tr -d " "); kill $PID 2>/dev/null; if [[ "$PP" -gt 1 ]] && ps -o command= -p $PP | grep -q "bfast"; then kill $PP 2>/dev/null; fi; sleep 2; fi
dropdb --if-exists --force $DB || exit 1; createdb $DB || exit 1
cd /Users/chollo/FitFlex/.wt-fn-m75acc-1224 || exit 1
. $S/m75web_env.sh
npx knex --knexfile knexfile.cjs migrate:latest 2>&1 | tail -1 | cut -c1-40
FITFLEX_FUNCTIONS_DIR=$PWD node $S/m75web_seed.mjs $S/m75web_demo.json 2>&1 | tail -1 | cut -c1-120
nohup /usr/local/bin/bfast fs serve --port 4475 --static > $S/m75web_backend.log 2>&1 &
for i in $(seq 1 30); do sleep 1; curl -s -m 2 http://localhost:4475/health | grep -q '"ok"' && { echo "backend up"; exit 0; }; done; echo "backend did not start"; exit 1
