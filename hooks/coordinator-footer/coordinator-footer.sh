#!/usr/bin/env bash
# Stop: hold a reply back only when it breaks the owner's reading rules, and warn on
# the rest. In every session: a reply that is NO_REPLY alone passes with no other check
# (a last line NO_REPLY after other text is set aside); a reply with no **Reply HH:MM**
# first line, or one more than 2 minutes from the clock's UTC time, is held back once and
# then warns; a fenced text reply block of <TAG> <letter> lines is held back unless it
# opens with a `1 · ` group heading and every line reads <TAG> <letter> (high|medium|low)
# followed by `: <gloss>`, each tag on one line only; a medium or low confidence without
# Confidence checks, To raise confidence or What would raise it warns, never holds back.
# In a coordinating session, one whose reply's own last line is a footer,
# <glyph state> · <thread line>, or whose checkout declares [skills.ki-coordination] and
# which has already closed a reply with one (read from the transcript's last 8 MiB), the
# last line must be the footer, with at most 📍 reading on <where> and 💳 <alias> between the
# state and the thread line, else the reply is held back once and then warns; a bare thread
# line whose actor the Cairn store names is held back with the named line, and an unnamed or
# unresolved seat passes; a footer state outside the six warns. A conversational session is
# never held to a footer. Never blocks twice in a row, only warning then; fails open on
# unusable input; no network call; the hook holds no copy of the role catalogue, which
# ki-work-package owns.
# own_thread belongs to the resolver block the reminder hook shares and uses; this hook reads own_footer instead.
# shellcheck disable=SC2329
set -u

command -v jq >/dev/null 2>&1 || exit 0
input=$(cat 2>/dev/null) || exit 0
[ -n "$input" ] || exit 0

fields=$(printf '%s' "$input" | jq -r '
  select(type == "object" and .hook_event_name == "Stop")
  | [(.stop_hook_active // false | if . == false then "false" elif . == true then "true" else error end),
     (.cwd | strings // ""),
     (.transcript_path | strings // "")]
  | join("\u001f")' 2>/dev/null) || exit 0
[ -n "$fields" ] || exit 0
# A non-whitespace separator keeps an empty field in its place.
IFS=$'\x1f' read -r active cwd transcript <<<"$fields"
[ -n "$cwd" ] || cwd=$PWD
[ -f "$transcript" ] || transcript=

# The transcript's last 8 MiB or so, skipped to in whole blocks: `tail -c` reads
# the whole file first, and a transcript can run to hundreds of megabytes.
recent() {
  size=$(wc -c <"$transcript" 2>/dev/null) || return 1
  blocks=$((size / 1048576))
  dd if="$transcript" bs=1048576 skip=$((blocks > 8 ? blocks - 8 : 0)) 2>/dev/null
}

# Claude Code hands over the reply's text; older versions only the transcript.
reply=$(printf '%s' "$input" | jq -r '.last_assistant_message | strings' 2>/dev/null) || exit 0
if [ -z "$reply" ] && [ -n "$transcript" ]; then
  reply=$(recent | LC_ALL=C grep -F '"type":"assistant"' | tail -n 1 |
    jq -rR 'fromjson? | .message.content | arrays | map(select(.type == "text") | .text) | join("\n")' 2>/dev/null)
fi
[ -n "$reply" ] || exit 0

# Orca tells nobody of a reply whose last line is NO_REPLY, though its chat still shows any text
# before the line, so a turn may end quietly. A reply that is NO_REPLY alone, whitespace aside, shows
# nothing and passes on any turn, in every session: whether the turn needed a reply is the session's
# judgement, never this hook's. A last line NO_REPLY after other text is set aside and the rest of
# the reply checked as usual, so it may follow a well-formed footer; any other text, the marker
# dressed or worded round included, is read as the reply.
trail=${reply%"${reply##*[![:space:]]}"}
case ${trail#"${trail%%[![:space:]]*}"} in
  NO_REPLY) exit 0 ;;
  *$'\n'NO_REPLY)
    rest=${trail%NO_REPLY}
    reply=${rest%"${rest##*[![:space:]]}"}
    ;;
esac

# The reply id, in every session: a reply with no first line **Reply HH:MM**, or one more than
# 2 minutes from the clock's UTC time, is held back once, and let through with a warning the second time, since the hook never
# holds a reply back twice in a row. The gap is taken round the clock face, so an id at 23:59
# read at 00:01 is 2 minutes out, and the 2 minutes cover a reply that was slow to write.
idwarn=
idhold=
idline=$(printf '%s\n' "$reply" | LC_ALL=C awk 'NF { sub(/\r$/, ""); print; exit }')
id_re='^\*\*Reply ([01][0-9]|2[0-3]):([0-5][0-9])\*\*'
clock_re='^([01][0-9]|2[0-3]):([0-5][0-9])$'
if [[ $idline =~ $id_re ]]; then
  id="${BASH_REMATCH[1]}:${BASH_REMATCH[2]}"
  at=$((10#${BASH_REMATCH[1]} * 60 + 10#${BASH_REMATCH[2]}))
  now=$(date -u +%H:%M 2>/dev/null) || now=
  if [[ $now =~ $clock_re ]]; then
    gap=$(((10#${BASH_REMATCH[1]} * 60 + 10#${BASH_REMATCH[2]} - at + 1440) % 1440))
    [ "$gap" -le 720 ] || gap=$((1440 - gap))
    [ "$gap" -le 2 ] ||
      idhold="Reply id check: this reply's id, Reply $id, is $gap minutes from the clock's $now UTC. Read it with date -u +%H:%M as the reply is written, under ki-coordination's reply id rule"
  fi
else
  idhold="Reply id check: this reply has no **Reply HH:MM** id opening it. Every reply to the owner opens with its id as a bold first line, the UTC time read with date -u +%H:%M as the reply is written, under ki-coordination's reply id rule"
fi

# The reply block, in every session: read only where the reply has a fenced text block.
# A top-level ```text or ~~~text block holding a <TAG> <letter> line, the tag two or more
# capitals, digits and hyphens, the letter, or a ? in its place, followed by the line's
# end, a space or a colon, is a decision request; anything else in a fence is passed over.
# Each line needs its recommended option's letter, never a ?, its confidence and its gloss,
# and a tag given twice in one block offers alternatives.
blockfix=
case $reply in
  *'```text'* | *'~~~text'*)
    blockfix=$(printf '%s\n' "$reply" | LC_ALL=C awk '
      function trim(s) { sub(/^[ \t]+/, "", s); sub(/[ \t\r]+$/, "", s); return s }
      function tagline(s,   t) {
        if (s !~ /^[A-Z0-9]+(-[A-Z0-9]+)* ([a-z]|[?])($|[ :])/) return 0
        t = substr(s, 1, index(s, " ") - 1)
        return length(t) > 1 && t ~ /[A-Z]/
      }
      function closed() { if (text && tags && first !~ /^1 · ./) unheaded = 1 }
      function listed(list, n,   i, out) {
        out = list[1]
        for (i = 2; i <= n; i++) out = out ", " list[i]
        return out
      }
      {
        line = $0
        sub(/\r$/, "", line)
        if (!open) {
          if (match(line, /^ ? ? ?(````*|~~~~*)/)) {
            fence = substr(line, RSTART, RLENGTH)
            sub(/^ */, "", fence)
            mark = substr(fence, 1, 1); width = length(fence)
            open = 1; text = trim(substr(line, RSTART + RLENGTH)) == "text"; first = ""; tags = 0; split("", seen)
          }
          next
        }
        if (line ~ /^ ? ? ?(````*|~~~~*)[ \t]*$/) {
          fence = line
          gsub(/[ \t]/, "", fence)
          if (substr(fence, 1, 1) == mark && length(fence) >= width) { closed(); open = 0; next }
        }
        if (!text) next
        s = trim(line)
        if (s == "") next
        if (first == "") first = s
        if (!tagline(s)) next
        tags = 1
        tag = substr(s, 1, index(s, " ") - 1)
        # One line per tag: a second line for the same tag offers an alternative.
        if (tag in seen) { if (!(tag in twice) && dup < 5) { twice[tag] = 1; dups[++dup] = tag } }
        else seen[tag] = 1
        # Every query carries one recommendation: a ? in place of the letter gives none.
        if (s ~ /^[^ ]+ [?]/) { if (open_q < 5) unasked[++open_q] = substr(s, 1, index(s, " ") + 1) }
        else if (s !~ /^[^ ]+ [a-z] \((high|medium|low)\)/) { if (bad < 5) list[++bad] = substr(s, 1, index(s, " ") + 1) }
        else if (s !~ /^[^ ]+ [a-z] \((high|medium|low)\): [^ ]/ && bare < 5) glossless[++bare] = substr(s, 1, index(s, " ") + 1)
      }
      END {
        if (open) closed()
        n = 0
        if (unheaded) part[++n] = "does not open with its first group heading, 1 · <what the group is>"
        if (bad) part[++n] = "has " (bad > 1 ? "lines" : "a line") " without (high), (medium) or (low) after the letter: " listed(list, bad)
        if (open_q) part[++n] = "has " (open_q > 1 ? "lines" : "a line") " with ? in place of the recommended letter: " listed(unasked, open_q)
        if (bare) part[++n] = "has " (bare > 1 ? "lines" : "a line") " without : <gloss> after the confidence: " listed(glossless, bare)
        if (dup) part[++n] = "gives " (dup > 1 ? "tags" : "a tag") " more than once, offering alternatives: " listed(dups, dup)
        out = ""
        for (i = 1; i <= n; i++) out = out (i > 1 ? (i == n ? " and " : ", ") : "") part[i]
        if (n) print out
      }') || blockfix=
    ;;
esac

# Confidence checks, in every session: a reply that gives a medium or low confidence, in a reply-block line
# (<TAG> <letter> (medium|low)) or in a query's recommended option ((recommended, confidence medium - ...) or
# (recommended, medium confidence), either case), needs its confidence checks somewhere in it, naming what
# check, fact, document or answer would move the confidence up a level. The part is found by its label, Confidence
# checks or Confidence check, or by To raise confidence or What would raise it, in any case. Its absence only warns, never holds back.
raisewarn=
if { printf '%s\n' "$reply" | LC_ALL=C grep -Eq '^[[:space:]]*[A-Z0-9]+(-[A-Z0-9]+)* [a-z] \((medium|low)\)' ||
  printf '%s\n' "$reply" | LC_ALL=C grep -Eiq '\(recommended, (confidence (medium|low)|(medium|low) confidence)'; } &&
  ! printf '%s\n' "$reply" | LC_ALL=C grep -Eiq 'confidence checks?|to raise( the)? confidence|what would raise (it|the confidence)([^[:alnum:]]|$)'; then
  raisewarn="Confidence checks missing: this reply gives a medium or low confidence but no Confidence checks, which say what check, fact, document or answer would move the confidence up a level. It was let through; ki-coordination's queries standard, 4.1.1, asks for them with every medium or low confidence, and with a high one wherever anything would raise it."
fi

# >>> seat-name: the same in both coordinator hooks, which coordinator-reminder.test.ts holds alike.
# A thread line's named form, <Name> (<seat form>), from the ki-name of the actor its seat's ki-workers
# entry points at: the entry holding the package's ki-role for the keyholder, its role for
# a keyless seat. Reads only the Cairn store that Cairn's config.toml names; prints nothing where the
# seat is unnamed, ambiguous or anything is unresolved.
seat_named() {
  local inner=$1 id role conf store actors actor name names=
  local named_re='^[A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \((.*)\)$'
  local name_re='^[A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)*$'
  local key_re='^[^ ]+ 🔑 ([a-z0-9][a-z0-9.+-]*)$'
  local seat_re='^[^ ]+ ([a-z0-9-]+(\.[a-z0-9-]+)+(\+[a-z0-9-]+)*)@([a-z]+(-[a-z]+)*)$'
  [[ $inner =~ $named_re ]] && inner=${BASH_REMATCH[2]}
  if [[ $inner =~ $key_re ]]; then
    id=${BASH_REMATCH[1]} role=
  elif [[ $inner =~ $seat_re ]]; then
    id=${BASH_REMATCH[1]} role=${BASH_REMATCH[4]}
  else
    return 0
  fi
  conf=${XDG_CONFIG_HOME:-}
  case $conf in /*) ;; *) conf=${HOME:-}/.config ;; esac
  store=$(sed -n '/^\[store\]/,/^\[/s/^path[[:space:]]*=[[:space:]]*"\([^"]*\)".*/\1/p' "$conf/cairn/config.toml" 2>/dev/null | head -n 1)
  case $store in \~/*) store=${HOME:-}/${store#\~/} ;; esac
  case $store in /*) ;; *) return 0 ;; esac
  set -- "$store"/work/*/"$id"/_index.md
  [ $# -eq 1 ] && [ -f "$1" ] || return 0
  actors=$(awk -v want="$role" '
    function val(s) { sub(/^[^:]*:[ \t]*/, "", s); gsub(/["\047]/, "", s); sub(/[ \t]+$/, "", s); return s }
    function field(s) { sub(/^[ \t]+/, "", s); if (s ~ /^id:/) ids[n] = val(s); else if (s ~ /^role:/) roles[n] = val(s) }
    { sub(/\r$/, "") }
    NR == 1 { if ($0 != "---") exit; next }
    /^---[ \t]*$/ { exit }
    /^[^ \t-]/ { inw = $0 ~ /^(ki-)?workers:/; if ($0 ~ /^(ki-)?role:/) lead = val($0); next }
    inw && /^[ \t]*- / { n++; s = $0; sub(/^[ \t]*- /, "", s); field(s); next }
    inw && /^[ \t]+[a-z_]+:/ { field($0) }
    END {
      if (want == "") want = lead
      for (i = 1; want != "" && i <= n; i++) if (roles[i] == want && ids[i] ~ /^actor:[a-z0-9][a-z0-9-]*$/) print substr(ids[i], 7)
    }' "$1" 2>/dev/null) || return 0
  for actor in $actors; do
    name=$(awk '
      { sub(/\r$/, "") }
      NR == 1 { if ($0 != "---") exit; next }
      /^---[ \t]*$/ { exit }
      /^ki-name:/ { sub(/^ki-name:[ \t]*/, ""); gsub(/["\047]/, ""); sub(/[ \t]+$/, ""); print; exit }' "$store/roster/actors/$actor/_index.md" 2>/dev/null)
    [[ $name =~ $name_re ]] || continue
    [ -z "$names" ] || [ "$names" = "$name" ] || return 0
    names=$name
  done
  [ -z "$names" ] || printf '%s (%s)\n' "$names" "$inner"
}

# The thread line the session's own last reply closed with, from Claude Code transcript lines on
# standard input: the last line of the last text of the session's own assistant messages that ends
# with one, alone or after the state in a one-line footer, <glyph state> · <thread line>, which gives
# the thread line after its last ` · `, a last line NO_REPLY set aside.
# Tool calls such as a SendMessage to a peer,
# a peer's message, tool results, notifications and a subagent's replies never count, so another
# seat's line is never read as the session's own.
own_thread() {
  local inner='((🧵|[^ -~]+ 🔑) [A-Za-z0-9][A-Za-z0-9._+-]*|[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)*)'
  LC_ALL=C grep -F '"type":"assistant"' |
    jq -rR --arg re "^([A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \\($inner\\)|$inner)\$" '
      fromjson? | select(type == "object" and .type == "assistant" and .isSidechain != true)
      | .message.content
      | if type == "string" then . elif type == "array" then (map(select(type == "object" and .type == "text") | .text | strings) | join("\n")) else empty end
      | sub("\\s+$"; "") | sub("\\s*\nNO_REPLY$"; "") | split("\n") | last // empty | sub("\\s+$"; "")
      | if test("^[^ -~].*(With worker|Handoff to|With supervisor|Finished).* · .") then sub("^.* · "; "") else . end
      | select(test($re))' 2>/dev/null |
    tail -n 1
}
# <<< seat-name

# Whether the session's own last text in any earlier reply closed with a footer, from Claude Code
# transcript lines on standard input: the last line of the last text of the session's own assistant
# messages, <glyph state> · <thread line>. Peers' messages, tool calls, tool results, notifications
# and a subagent's replies never count, so another seat's line is never read as the session's own.
own_footer() {
  local inner='((🧵|[^ -~]+ 🔑) [A-Za-z0-9][A-Za-z0-9._+-]*|[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)*)'
  LC_ALL=C grep -F '"type":"assistant"' |
    jq -rR --arg re "^[^ -~].* · ([A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \\($inner\\)|$inner)\$" '
      fromjson? | select(type == "object" and .type == "assistant" and .isSidechain != true)
      | .message.content
      | if type == "string" then . elif type == "array" then (map(select(type == "object" and .type == "text") | .text | strings) | join("\n")) else empty end
      | sub("\\s+$"; "") | sub("\\s*\nNO_REPLY$"; "") | split("\n") | last // empty | sub("\\s+$"; "")
      | select(test($re))' 2>/dev/null |
    tail -n 1
}

# The footer, for coordinating replies only: missing, the lost footer that holds the reply back,
# unusual, what only warns, and closing, the footer's thread line read alone.
form=
missing=
unusual=
closing=
footer() {
  local kind shape state thread parts top
  # The reply's last line, read as bytes: a footer, a bare thread line or neither. A footer starts
  # with a glyph, joins its parts with ` · ` and ends with a thread line, <role glyph> 🔑 <work-id>,
  # <role glyph> <package>@<role> or 🧵 <work-id>, either seat form as <Name> (<seat form>). Only
  # 📍 reading on <where> and then 💳 <alias> may stand between the state and the thread line.
  parts=$(printf '%s\n' "$reply" | LC_ALL=C awk '
    BEGIN {
      inner = "((🧵|[^ -~]+ 🔑) [A-Za-z0-9][A-Za-z0-9._+-]*|[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)*)"
      thread = "^([A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \\(" inner "\\)|" inner ")$"
      split("🤖 With worker|🤖 → 👤 Handoff to supervisor|👤 With supervisor|👤 → 🤖 Handoff to worker|🏁 Finished", names, "|")
      for (i in names) six[names[i]] = 1
    }
    { sub(/\r$/, ""); if ($0 ~ /[^ \t]/) last = $0 }
    END {
      sub(/[ \t]+$/, "", last)
      n = split(last, p, " · ")
      kind = "none"; shape = "ok"; state = "ok"
      if (n == 1 && last ~ thread) kind = "bare"
      else if (n >= 2 && p[1] ~ /^[^ -~]/ && p[n] ~ thread) {
        kind = "footer"
        if (!(p[1] in six) && p[1] !~ /^→ 🎯 Handoff to ./) state = p[1]
        stage = 0
        for (i = 2; i < n; i++) {
          if (p[i] ~ /^📍 reading on ./ && stage < 1) stage = 1
          else if (p[i] ~ /^💳 ./ && stage < 2) stage = 2
          else shape = "bad"
        }
      }
      printf "%s\037%s\037%s\037%s\n", kind, shape, state, (kind == "none" ? "" : p[n])
    }')
  IFS=$'\x1f' read -r kind shape state thread <<<"$parts"

  # A reply closing with a footer is a coordinating reply; otherwise only a session in a checkout
  # declaring [skills.ki-coordination] that has already closed a reply with one is held to it.
  if [ "$kind" != footer ]; then
    [ -n "$transcript" ] && [ -d "$cwd" ] || return 0
    capable() { [ -f "$1/.ki.toml" ] && grep -Eq '^\[skills\.ki-coordination\]' "$1/.ki.toml" 2>/dev/null; }
    if ! capable "$cwd"; then
      top=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null) || return 0
      capable "$top" || return 0
    fi
    [ -n "$(recent | own_footer)" ] || return 0
  fi
  form=footer
  if [ "$kind" != footer ] || [ "$shape" = bad ]; then
    missing="its footer as the last line, <glyph state> · <thread line>, with at most 📍 reading on <where> and 💳 <alias> between the state and the thread line"
    return 0
  fi
  [ "$state" = ok ] || unusual="a footer state outside the six in the table of states: $state"
  closing=$thread
}
footer

# A bare seat line in the footer, whose actor is named, is held back with the named line.
if [ -n "$form" ] && [ -z "$missing" ] && [ -n "$closing" ]; then
  named=$(seat_named "$closing")
  case $named in
    *" ($closing)") missing="the thread line in its named form, $named, since the seat's actor is named" ;;
  esac
fi

shape="under ki-coordination's owner report, a reply block opens with a 1 · <what the group is> heading and gives each tag one line, its recommended option only, reading <TAG> <letter> (high), (medium) or (low): <gloss>, every query carrying one recommended option"
blockwarn=
footwarn=
# Already continuing because of a Stop hook: warn, never block again.
if [ "$active" = true ]; then
  [ -z "$missing" ] || footwarn="this reply lacks $missing; it was let through, since the hook never holds a reply back twice in a row"
  missing=
  [ -z "$blockfix" ] || blockwarn="Reply block check: this reply's reply block $blockfix; $shape. It was let through, since the hook never holds a reply back twice in a row."
  blockfix=
  # A reply id still off the clock is let through the second time, with its note.
  [ -z "$idhold" ] || idwarn="$idhold; it was let through, since the hook never holds a reply back twice in a row."
  idhold=
fi
[ -n "$missing$unusual$blockfix$blockwarn$idwarn$idhold$raisewarn$footwarn" ] || exit 0

if [ -n "$missing$blockfix$idhold" ]; then
  reason=
  fix='with the reply block put right'
  if [ -n "$missing" ]; then
    reason="This reply lacks $missing, under ki-coordination's Footer section."
    fix='with it'
  fi
  [ -z "$blockfix" ] || reason="${reason:+$reason }This reply's reply block $blockfix; $shape."
  note=
  if [ -n "$unusual" ]; then
    note=" It also has $unusual; keep that only where the owner asked for it."
  fi
  [ -z "$idwarn" ] || note="$note $idwarn"
  if [ -n "$idhold" ]; then
    if [ -z "$missing$blockfix" ]; then
      reason="$idhold. Read the clock and give the reply again in full with the right id, since the last text is what the owner reads."
      fix=
    else
      reason="$reason $idhold."
      fix="$fix and the id read from the clock"
    fi
  fi
  [ -z "$fix" ] || reason="$reason Give the reply again in full $fix, since the last text is what the owner reads."
  jq -cn --arg reason "$reason$note" \
    '{decision: "block", reason: $reason}' 2>/dev/null || exit 0
else
  message=
  [ -z "$footwarn" ] || message="Footer check: $footwarn."
  [ -z "$unusual" ] || message="${message:+$message }Footer check: this reply has $unusual. It was let through; confirm it was intended, since ki-coordination's Footer section sets the usual form."
  [ -z "$blockwarn" ] || message="${message:+$message }$blockwarn"
  [ -z "$idwarn" ] || message="${message:+$message }$idwarn"
  [ -z "$raisewarn" ] || message="${message:+$message }$raisewarn"
  jq -cn --arg message "$message" '{systemMessage: $message}' 2>/dev/null || exit 0
fi

exit 0
