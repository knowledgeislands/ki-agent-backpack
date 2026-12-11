#!/usr/bin/env bash
# PreToolUse on Bash: refuse a `git commit` whose staged changes add a decision line timed later than the
# commit itself (DELIVER-TIME a, Kris, 11 December 2026). A decision line carries its time in the written
# form `11 December 2026, 11:27 UTC`; a time ahead of the UTC clock was written from memory or an estimate,
# which the clock rule in ki-coordination (4.8.3) bars. Only added lines are read, and only a time inside a
# parenthesis opened by a name, as (Kris, <time>), so window ends and deadlines are left alone. A time up to one
# minute ahead passes, and anything unreadable passes. A commit reads the staged diff, or the working tree against
# HEAD where the command stages as it goes (-a, --only, a chained git add); `git -C <path>` names the repository.
set -u
export LC_ALL=C

command -v jq >/dev/null 2>&1 || exit 0
input=$(cat 2>/dev/null) || exit 0
[ -n "$input" ] || exit 0

command=$(printf '%s' "$input" | jq -r 'select(type == "object" and .hook_event_name == "PreToolUse" and .tool_name == "Bash") | .tool_input.command | strings' 2>/dev/null) || exit 0
cwd=$(printf '%s' "$input" | jq -r '.cwd | strings' 2>/dev/null) || exit 0
[ -n "$command" ] || exit 0
# Quoted text (a message, a path) is not a flag: drop it before reading the command's shape.
bare=$(printf '%s' "$command" | tr '\n' ' ' | sed -E "s/\"[^\"]*\"//g; s/'[^']*'//g")
commit_re='git( +-c +[^ ]+| +-C +[^ ]+)* +commit( |$)'
[[ $bare =~ $commit_re ]] || exit 0
dir=$cwd
c_re='git +(-c +[^ ]+ +)*-C +([^ ]+)'
[[ $bare =~ $c_re ]] && dir=${BASH_REMATCH[2]}
[ -d "$dir" ] || exit 0

now=$(date -u +%s 2>/dev/null) || exit 0
[[ $now =~ ^[0-9]+$ ]] || exit 0

staging_re='( -[a-zA-Z]*a[a-zA-Z]* | --all | --only |git add )'
if [[ " $bare " =~ $staging_re ]]; then
  diff=$(git -C "$dir" diff HEAD -U0 --no-color 2>/dev/null)
else
  diff=$(git -C "$dir" diff --cached -U0 --no-color 2>/dev/null)
fi
[ -n "$diff" ] || exit 0

stamp_re='\(([A-Z][A-Za-z]*)[^()0-9]*(([0-9]{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) ([0-9]{4}), ([01][0-9]|2[0-3]):([0-5][0-9]) UTC)'
late=
while IFS= read -r line; do
  [[ $line == +* && $line != +++* ]] || continue
  rest=$line
  while [[ $rest =~ $stamp_re ]]; do
    text=${BASH_REMATCH[2]}
    parse="${BASH_REMATCH[3]} ${BASH_REMATCH[4]} ${BASH_REMATCH[5]} ${BASH_REMATCH[6]}:${BASH_REMATCH[7]}:00"
    rest=${rest#*"$text"}
    at=$(date -u -j -f '%d %B %Y %H:%M:%S' "$parse" +%s 2>/dev/null) || at=$(date -u -d "$parse" +%s 2>/dev/null) || continue
    back=$(date -u -r "$at" '+%-d %B %Y %H:%M:%S' 2>/dev/null) || back=$(date -u -d "@$at" '+%-d %B %Y %H:%M:%S' 2>/dev/null) || continue
    [ "$back" = "${parse#0}" ] || [ "$back" = "$parse" ] || continue
    [ "$at" -gt $((now + 60)) ] && late=${late:+$late; }$text
  done
done <<<"$diff"
[ -n "$late" ] || exit 0

clock=$(date -u '+%-d %B %Y, %H:%M UTC' 2>/dev/null)
jq -cn --arg reason "This commit adds a decision timed later than the commit: $late, against the clock's $clock. Read the time with date -u at the moment of writing, under ki-coordination's recording-times rule, correct the line and commit again." \
  '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $reason}}' 2>/dev/null || exit 0
exit 0
