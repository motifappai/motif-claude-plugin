#!/usr/bin/env bash
# Builds the OpenAI plugin directory package (ChatGPT and Codex): dist/motif-markets-openai.zip.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
stage="$work/motif-markets"
mkdir -p "$stage/assets" "$root/dist"
cp "$root/openai/plugin.json" "$root/openai/mcp.json" "$stage/"
cp -R "$root/skills" "$stage/skills"
skill="$stage/skills/market-update/SKILL.md"
grep -q '^argument-hint: ' "$skill" && grep -q '^Regional section requested: [$]ARGUMENTS (none when empty)[.]$' "$skill" || { echo "market-update skill changed: update the OpenAI rewrite" >&2; exit 1; }
sed -i.bak -e '/^argument-hint: /d' -e 's/^Regional section requested: [$]ARGUMENTS (none when empty)[.]$/Add a regional section only when the user asks for one: Australia (`au`), New Zealand (`nz`) or Switzerland (`ch`)./' "$skill"
mv -f "$skill.bak" "$work/SKILL.md.orig"
cp "$root/.claude-plugin/icon.png" "$stage/assets/icon.png"
if grep -rqiE 'claude|[$]ARGUMENTS|argument-hint|twelve' "$stage/skills"; then echo "skills mention Claude-only or vendor text" >&2; exit 1; fi
(cd "$work" && zip -qr package.zip motif-markets)
mv -f "$work/package.zip" "$root/dist/motif-markets-openai.zip"
echo "$root/dist/motif-markets-openai.zip"
