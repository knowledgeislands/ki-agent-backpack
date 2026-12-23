#!/usr/bin/env bash
# Stop: hold a coordinating reply back only when its footer has lost its structure,
# and warn on anything else unusual. A Summary or a Status, a Bootstrap or a Stop,
# a reply that already opens a banner, and every other reply in a coordinating session,
# one in a checkout declaring [skills.ki-coordination] that has already closed a reply
# with its thread line, must close with a banner: a ### state heading and the thread
# line, last: <role glyph> 🔑 <work-id>, <role glyph> <package>@<role> for a seat
# without the package's keys, or 🧵 <work-id> for a session with
# no role yet, either seat form written <Name> (<form>) where the seat's actor is named:
# a bare seat line whose actor the Cairn store names is held back with the
# named line, and an unnamed or unresolved seat passes. A seat line in the earlier
# <work-id>+<role> form, an unrecognised state heading, a missing or odd counts line, a meeting line in an earlier
# form, 👂 listening, 🔇 not listening or 👂 in <meeting>, which the standard replaces with 🤝 in
# <meeting> · with <names> or no line at all, ⭐, 🔧 or 🧵 in the role glyph's place, and in a
# Summary or Status missing art, roadmap or package line pass with a warning, so the owner can confirm the form was intended. The
# hook holds no copy of the role catalogue, which ki-work-package owns.
# A report heading that is not one link covering its whole text, the package's name as
# <Territory> › <rest of the id>, a run report's › <run name> aside, or
# whose link is not a package's _index.md in the Cairn store, warns too.
# A banner item pairing an agreed glyph with a bracketed state word warns too: an item
# takes an agreed glyph alone, a provisional glyph with its word in brackets, or the
# bracketed word alone.
# A reply with no heading block and no form line, an Update or an Answer, may close instead with
# the one-line footer, <glyph state> · <thread line>, as 🤖 With worker · 🧵 <work-id>, its thread
# line read as the banner's; whether the short banner was due is not checked.
# In every session, coordinating or not, a reply that asks the owner to decide, a
# fenced text block holding <TAG> <letter> lines, is held back unless the block opens
# with a `1 · ` group heading and every such line reads <TAG> <letter> (high|medium|low)
# followed by `: <gloss>`, each tag on one line only, the recommended option's; a line giving
# ? in place of the letter carries no recommendation and is held back. In every session too, a reply that gives a medium or low
# confidence, in a reply-block line or a query's recommended option, without the words Confidence checks, To raise
# confidence or What would raise it anywhere in it warns, never holds back. In every session too, a first line **Reply HH:MM** more than
# 2 minutes from the clock's UTC time, or a reply with no such first line, is held back, once, and then warns. A reply that is NO_REPLY alone, whitespace
# aside, which Orca takes as nothing to report, passes on any turn; a last line NO_REPLY after
# other text is set aside and the rest checked as usual. Otherwise quiet for
# conversational replies; never blocks twice in a row, only warning then; fails open on
# unusable input.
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

# The owner's last prompt, read only when needed: typed text or a /ki-coordination
# argument, skipping tool results, meta lines and task notifications.
owner_prompt() {
  [ -n "$transcript" ] || return 1
  recent | LC_ALL=C grep -F '"type":"user"' | LC_ALL=C grep -vF '"tool_result"' | tail -n 20 |
    jq -rRn '[inputs | fromjson? | select(.isMeta != true) | .message.content
      | if type == "string" then . elif type == "array" then (map(select(.type == "text") | .text) | join("\n")) else "" end
      | select(test("\\S")) | select(startswith("<task-notification>") | not)] | last // empty
      | if test("<command-name>/ki-coordination</command-name>") then ((capture("<command-args>(?<a>[^<]*)</command-args>").a) // "") else . end
      | ascii_downcase | gsub("\\s+"; " ") | sub("^ "; "") | sub(" $"; "") | sub("[.!]+$"; "")' 2>/dev/null
}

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

# The footer, for coordinating replies only: sets form, then missing, the structural parts whose
# loss holds the reply back, unusual, the parts that only warn, closing, the closing thread line
# read alone, and minimal, set where the reply has no heading block, form line or Summary.
form=
missing=
unusual=
closing=
minimal=
# Every glyph of ki-coordination's one table of glyphs, retired ones included;
# coordinator-footer.test.ts holds this copy to the table.
agreed='🤖 👤 🎯 ⏸️ 💤 🏁 → ↪️ ⏳ ⛔ 📥 🪟 ⏰ 🧹 🗺️ 📦 🤝 📍 💳 🧵 🔑 🌐 👂 🔇 🔄 🧑 ⭐ 🔧'
footer() {
  form=$(printf '%s\n' "$reply" | LC_ALL=C awk '
    /^(```|~~~)/ { fence = !fence; next }
    fence { next }
    /^## Summary$/ || /^## Summary since / || /^\*\*(.* · )?(Summary|Status) at / { print "summary"; exit }
    /^\*\*(.* · )?(Bootstrap|Stop|Re-bootstrap|Hold report|Finish report) at / || /^### .*(With worker|Handoff to|With supervisor|Finished)/ || /^[^ -~].*(With worker|Handoff to|With supervisor|Finished).* · ([A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \()?(🧵 [^ ]+|[^ -~]+ 🔑 [^ ]+|[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)*)\)? *$/ || /^(🧵|[^ -~]+ 🔑) [^ ]+ *$/ || /^[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)* *$/ || /^[A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \(([^ -~]+ 🔑 [^ ]+|[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)*)\) *$/ { other = 1 }
    END { if (other) print "banner" }')

  if [ -z "$form" ]; then
    # No footer form of its own: every reply in a coordinating session, a checkout declaring
    # [skills.ki-coordination] whose session has already closed a reply with a thread line in
    # either form, asks for the banner, whatever the owner's last prompt.
    [ -n "$transcript" ] && [ -d "$cwd" ] || return 0
    capable() { [ -f "$1/.ki.toml" ] && grep -Eq '^\[skills\.ki-coordination\]' "$1/.ki.toml" 2>/dev/null; }
    if ! capable "$cwd"; then
      top=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null) || return 0
      capable "$top" || return 0
    fi
    [ -n "$(recent | own_thread)" ] || return 0
    form=banner
  fi

  art=0
  roadmap=0
  if [ "$form" = summary ]; then
    art=1
    if ! printf '%s\n' "$reply" | grep -Fq 'KNOWLEDGE  ISLANDS'; then
      # `no art` leaves the art out; an unreadable prompt leaves the art unasked.
      prompt=$(owner_prompt) || prompt='no art'
      case "$prompt" in '' | *'no art'*) art=0 ;; esac
    fi
    # The roadmap line shows always, `🗺️ roadmap · none` where there is no roadmap.
    roadmap=1
  fi

  # Two lists, separated by a unit separator: the structural parts whose loss holds the
  # reply back, then the unusual parts that only warn.
  found=$(printf '%s\n' "$reply" | LC_ALL=C awk -v long="$([ "$form" = summary ] && echo 1 || echo 0)" -v art="$art" -v roadmap="$roadmap" \
    -v agreed="$agreed" -v vs="$(printf '\357\270\217')" -v sep=' · ' '
    function join(list, n,   i, out) {
      out = ""
      for (i = 1; i <= n; i++) out = out (i > 1 ? (i == n ? " and " : ", ") : "") list[i]
      return out
    }
    # The agreed glyphs, without their variation selectors.
    BEGIN { n = split(agreed, list, " "); for (i = 1; i <= n; i++) { g = list[i]; gsub(vs, "", g); glyph_set[g] = 1 } }
    { sub(/\r$/, "") }
    # The art sits in a fence of its own; nothing else in a fence counts.
    index($0, "KNOWLEDGE  ISLANDS") { art_at = NR }
    /^(```|~~~)/ { fence = !fence; last = NR; next }
    /^[[:space:]]*$/ { next }
    fence { last = NR; next }
    {
      last = NR
      # The report heading: the first # line, read for its links.
      if (!h1 && $0 ~ /^# /) h1 = $0
      if ($0 ~ /^\*\*(.* · )?(Summary|Status|Bootstrap|Stop|Re-bootstrap|Hold report|Finish report|Run report) at /) formline = 1
      # An Update or Answer may close with the one-line footer, <glyph state> · <thread line>, read for the
      # thread line after its last ` · `.
      line = $0
      one = line ~ /^[^ -~].*(With worker|Handoff to|With supervisor|Finished).* · ./
      # The quiet-seat line, 💤 waiting for work, belongs to a seat With worker and to no other state.
      if (one && index($0, "💤 waiting for work") && !index($0, "With worker")) quietbad = 1
      if (one) while ((p = index(line, sep)) > 0) line = substr(line, p + length(sep))
      # A named seat writes <Name> (<seat form>); the form inside the brackets is read as the bare line.
      inner = line
      named = line ~ /^[A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \(.*\) *$/
      if (named) { sub(/^[A-Za-z][A-Za-z0-9.-]*( [A-Za-z][A-Za-z0-9.-]*)* \(/, "", inner); sub(/\) *$/, "", inner) }
      key = inner ~ /^[^ -~]+ 🔑 [^ ]+ *$/
      keyless = inner ~ /^[^ -~]+ [a-z0-9-]+([.][a-z0-9-]+)+([+][a-z0-9-]+)*[@+][a-z]+(-[a-z]+)* *$/
      is_thread = key || keyless || (!named && line ~ /^🧵 [^ ]+ *$/)
      # The one-line footer closes only a reply with no heading block, form line or state heading above it.
      if (one && (h1 || formline || long || (heading && known))) is_thread = 0
      # A state heading opens with its glyph or names a state; a query or finding heading opens with its tag.
      state = $0 ~ /^### .*(With worker|Handoff to|With supervisor|Finished)/
      if (state || $0 ~ /^### [^ -~]/) { heading = NR; known = state; withworker = index($0, "With worker") > 0; finished = index($0, "Finished") > 0; counts_seen = 0; counts = 0; odd = 0; oldcounts = 0; badcounts = 0; nodo = 0; road = 0; pack = 0; oldlisten = 0; next }
      if (heading && !counts_seen) {
        counts_seen = 1
        if (!is_thread && $0 !~ /^(- |🧵|🗺|📦|🤝|👂|🔇|↪)/) {
          counts = 1
          odd = $0 !~ /^(🤖|👤|⛔|⏸|💤|📥|🎯|⏳)/
          # A live counts line gives each actor its do and defer, then blocked, and 📥 only from 1;
          # the earlier running, queued and with you form warns on its own.
          c = $0
          gsub(vs, "", c)
          if (c ~ /^🤖 [0-9]+ running · ⏳ [0-9]+ queued · 👤 [0-9]+ with you/) oldcounts = 1
          else if (c ~ /^(🤖|👤|⏳)/ && c !~ /^🤖 [0-9]+ do · [0-9]+ defer · 👤 [0-9]+ do · [0-9]+ defer · ⛔ [0-9]+ blocked( · 📥 [1-9][0-9]* to accept)?$/) badcounts = 1
        }
      }
      # An item of a robot or of the owner reads do or defer straight after its glyph.
      if (heading && $0 ~ /^- (🤖|👤) / && $0 !~ /^- (🤖|👤) (do|defer) · / && $0 !~ /^- (🤖|👤) [0-9]+ more in the change documents( · |$)/) nodo = 1
      if (heading && $0 ~ /^💤 waiting for work *$/ && !withworker) quietbad = 1
      if (heading && $0 ~ /^🗺/ && index($0, "roadmap")) road = 1
      if (heading && $0 ~ /^📦/ && index($0, "package")) pack = 1
      # The meeting line names the meetings the session is in and who it works with there, and is left off in
      # none; an earlier listening line warns.
      if (heading && $0 ~ /^(👂 listening|🔇 not listening|👂 in )/) oldlisten = 1
      # An agreed glyph stands alone; only a provisional glyph carries its word in brackets.
      if (heading && $0 ~ /^- [^ -~]+ \[/) {
        g = substr($0, 3)
        g = substr(g, 1, index(g, " ") - 1)
        gsub(vs, "", g)
        if (g in glyph_set) paired = 1
      }
      if (is_thread) {
        thread = NR
        oneline = one
        closing = line
        sub(/[ \t]+$/, "", closing)
        glyphs = key ? substr(inner, 1, index(inner, " 🔑") - 1) : keyless ? substr(inner, 1, index(inner, " ") - 1) : ""
        marks = index(glyphs, "⭐") || index(glyphs, "🔧")
        spun = index(glyphs, "🧵") > 0
        oldseat = keyless && !index(inner, "@")
      }
    }
    END {
      b = 0; w = 0
      if (!heading && !(oneline && thread == last)) block[++b] = "the banner\047s ### state heading"
      if (!thread) block[++b] = "the thread line, <role glyph> 🔑 <work-id> or 🧵 <work-id>, last"
      else if (thread != last) block[++b] = "the thread line as the very last line"
      if (thread && marks) warn[++w] = "⭐ or 🔧 beside the role glyph, which the role standard retires"
      if (thread && oldseat) warn[++w] = "a seat line in the earlier <work-id>+<role> form, which the current form replaces with <package>@<role>"
      if (thread && spun) warn[++w] = "🧵 in the role glyph\047s place; a seat with a role closes <role glyph> 🔑 <work-id>"
      if (heading && !known) warn[++w] = "a state heading the table of states does not name"
      if (heading && !finished && !counts) warn[++w] = "no counts line beneath the state heading"
      if (heading && counts && odd) warn[++w] = "a counts line opening with none of the counts glyphs"
      if (heading && oldcounts) warn[++w] = "a counts line in the earlier running, queued and with you form, which do and defer replace: 🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked"
      if (heading && badcounts) warn[++w] = "a counts line not in the form 🤖 <n> do · <n> defer · 👤 <n> do · <n> defer · ⛔ <n> blocked, with · 📥 <n> to accept last only from 1"
      if (quietbad) warn[++w] = "the quiet-seat line 💤 waiting for work under a state other than 🤖 With worker, where it shows only for a seat With worker with no work in hand, nothing running and nothing for the owner; 💤 waiting for a message is the resting session\047s line"
      if (nodo) warn[++w] = "a 🤖 or 👤 item reading neither do nor defer after its glyph, as - 👤 do · <what> · owner · at <time> or - 👤 defer · <what> · owner · <release>, or a rest line, - 👤 <n> more in the change documents, its · <holder> optional"
      if (heading && oldlisten) warn[++w] = "a meeting line in an earlier form, 👂 listening, 🔇 not listening or 👂 in <meeting>, which the current form replaces with 🤝 in <meeting> · with <names>, or no line in no meeting"
      # The whole heading is one link, the package name, to its _index.md in the Cairn store;
      # a run report adds › <run name> after it.
      if (h1) {
        target = match(h1, /\]\([^)]*\)/) ? substr(h1, RSTART + 2, RLENGTH - 3) : ""
        if (target == "") warn[++w] = "a report heading that links no package, where the whole heading links to its package\047s _index.md in the Cairn store"
        else {
          if (h1 !~ /^# \[[^\]]* › [^\]]*\]\([^)]+\)( › [a-z0-9-]+)?[ \t]*$/) warn[++w] = "a report heading that is not one link covering its whole text, written # [<Territory> › <rest of the id>](<package _index.md>)"
          if (target !~ /^\/.*\/work\/[a-z0-9-]+\/[^\/]+\/_index[.]md$/) warn[++w] = "a report heading whose link is not its package\047s _index.md in the Cairn store, never a repository, README or theme page"
        }
      }
      if (paired) warn[++w] = "a banner item pairing an agreed glyph with a bracketed state word, where the agreed glyph stands alone, keeping brackets for a provisional glyph or a word alone"
      if (long && art && (!art_at || (heading && art_at > heading))) warn[++w] = "no Knowledge Islands art above the banner"
      if (long && roadmap && !road) warn[++w] = "no 🗺️ roadmap line"
      if (long && !pack) warn[++w] = "no 📦 package line"
      printf "%s\037%s\037%s\037%s\n", join(block, b), join(warn, w), closing, (h1 || formline || long) ? "" : "minimal"
    }')
  IFS=$'\x1f' read -r missing unusual closing minimal <<<"$found"
}
footer

# A bare seat line, last, whose actor is named is held back with the named line.
# The thread line is read alone, from a banner's last line or after a one-line footer's state.
if [ -n "$form" ] && [ -z "$missing" ] && [ -n "$closing" ]; then
  named=$(seat_named "$closing")
  case $named in
    *" ($closing)") missing="the thread line in its named form, $named, since the seat's actor is named" ;;
  esac
fi

shape="under ki-coordination's owner report, a reply block opens with a 1 · <what the group is> heading and gives each tag one line, its recommended option only, reading <TAG> <letter> (high), (medium) or (low): <gloss>, every query carrying one recommended option"
blockwarn=
# Already continuing because of a Stop hook: warn, never block again.
if [ "$active" = true ]; then
  if [ -n "$missing" ]; then
    unusual="a footer without $missing${unusual:+, and }$unusual"
    missing=
  fi
  [ -z "$blockfix" ] || blockwarn="Reply block check: this reply's reply block $blockfix; $shape. It was let through, since the hook never holds a reply back twice in a row."
  blockfix=
  # A reply id still off the clock is let through the second time, with its note.
  [ -z "$idhold" ] || idwarn="$idhold; it was let through, since the hook never holds a reply back twice in a row."
  idhold=
fi
[ -n "$missing$unusual$blockfix$blockwarn$idwarn$idhold$raisewarn" ] || exit 0

if [ "$form" = summary ]; then what="Summary's footer"; else what="reply's banner"; fi
if [ -n "$missing$blockfix$idhold" ]; then
  reason=
  fix='with the reply block put right'
  if [ -n "$missing" ]; then
    reason="This $what lacks $missing, under ki-coordination's Banner section."
    fix='with them'
    case $missing in
      'the thread line in its named form'*) fix='with it' ;;
      # An Update or Answer may close with the one-line footer instead.
      *) [ -z "$minimal" ] || reason="$reason An Update or Answer may close instead with the one-line footer, <glyph state> · <thread line>, as 🤖 With worker · 🧵 <work-id>, giving the short banner where its state, counts or items have changed." ;;
    esac
  fi
  [ -z "$blockfix" ] || reason="${reason:+$reason }This reply's reply block $blockfix; $shape."
  note=
  if [ -n "$unusual" ]; then
    if [ -n "$missing" ]; then note=" It also has $unusual"; else note=" The $what also has $unusual"; fi
    note="$note; keep that only where the owner asked for it."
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
  [ -z "$unusual" ] || message="Footer check: this $what has $unusual. It was let through; confirm it was intended, since ki-coordination's Banner section sets the usual form."
  [ -z "$blockwarn" ] || message="${message:+$message }$blockwarn"
  [ -z "$idwarn" ] || message="${message:+$message }$idwarn"
  [ -z "$raisewarn" ] || message="${message:+$message }$raisewarn"
  jq -cn --arg message "$message" '{systemMessage: $message}' 2>/dev/null || exit 0
fi

exit 0
