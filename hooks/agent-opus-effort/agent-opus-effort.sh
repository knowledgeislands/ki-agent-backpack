#!/usr/bin/env bash
# PreToolUse on Agent (and its older name Task): refuse a launch that sets model opus without effort high.
# MODEL-TIER a and b (Kris, 8 and 11 December 2026): a Home chat on Sonnet only dispatches, and every job
# needing judgement goes to an Opus run at high effort, set on the launch; a run launched from a Sonnet
# parent otherwise inherits medium effort. Only an explicit model naming opus is checked: a launch that
# names no model, or another model, passes, and so does a launch whose input cannot be read.
set -u

command -v jq >/dev/null 2>&1 || exit 0
input=$(cat 2>/dev/null) || exit 0
[ -n "$input" ] || exit 0

verdict=$(printf '%s' "$input" | jq -r '
  select(type == "object" and .hook_event_name == "PreToolUse" and (.tool_name == "Agent" or .tool_name == "Task"))
  | (.tool_input // {}) as $in
  | (($in.model // "") | if type == "string" then ascii_downcase else "" end) as $model
  | (($in.effort // "") | if type == "string" then ascii_downcase else "" end) as $effort
  | if ($model | test("opus")) and $effort != "high" then
      "deny\u001f" + (if $effort == "" then "sets no effort" else "sets effort " + $effort end)
    else empty end' 2>/dev/null) || exit 0
[ -n "$verdict" ] || exit 0

IFS=$'\x1f' read -r _ what <<<"$verdict"
jq -cn --arg reason "This Opus run $what. Opus runs launch at high effort under the estate's model tiers: set effort to high on the launch and launch it again." \
  '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $reason}}' 2>/dev/null || exit 0
exit 0
