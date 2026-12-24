#!/bin/bash
S=/private/tmp/claude-501/s/441663584169/scratchpad; cd /Users/chollo/FitFlex/.wt-fn-m75acc-1224 || exit 1; . $S/m75web_env.sh
FITFLEX_FUNCTIONS_DIR=$PWD node $S/m75d135_world.mjs "$@" 2>/dev/null | tail -1
