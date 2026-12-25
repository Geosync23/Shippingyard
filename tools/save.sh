#!/bin/bash
# tools/save.sh "message" path...: commits only these paths and pushes the working branch. Safe while others work in the same folder.
cd "$(dirname "$0")/.." || exit 1; M="$1"; shift; [ $# -gt 0 ] || { echo "name your paths"; exit 1; }
exec 9>/tmp/port-git.lock; flock 9; git add -- "$@" && git commit -q -m "$M" -m "Co-Authored-By: Claude <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01GKuymjj1odq7W2dBGWaB7Q" -- "$@" || exit 1
B=$(git branch --show-current); for i in 1 2 3; do git push -q -u origin "$B" && exit 0; sleep $((i * 3)); done; echo "saved here, push failed"
