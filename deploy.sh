#!/usr/bin/env bash
# Deploy to Cloudflare Pages: https://adam-merry.pages.dev
#   Home:            customize_data/customize.json
#   Public letters:  ?name=<file>         from customize_data/<file>.json
#   Private letters: ?name=<secret token> from customize_data/private/<name>.json
# Private letters (gitignored) are uploaded only under a random name kept in .tokens/<name>,
# so nobody can guess the link. Their real name is never uploaded.
set -euo pipefail
cd "$(dirname "$0")"

DIST=$(mktemp -d)
trap 'rm -rf "$DIST"' EXIT

cp -R index.html style script img "$DIST"/
mkdir "$DIST/customize_data"
cp customize_data/*.json "$DIST/customize_data/"

mkdir -p .tokens
links=""
for f in customize_data/private/*.json; do
  [ -e "$f" ] || continue
  name=$(basename "$f" .json)
  [ -f ".tokens/$name" ] || openssl rand -hex 12 > ".tokens/$name"
  token=$(cat ".tokens/$name")
  cp "$f" "$DIST/customize_data/$token.json"
  # self-check: the private letter is not reachable by its real name
  [ ! -e "$DIST/customize_data/$name.json" ]
  links+="  $name: https://adam-merry.pages.dev/?name=$token"$'\n'
done

npx -y wrangler@3 pages deploy "$DIST" --project-name adam-merry --branch main --commit-dirty=true

echo
echo "Home: https://adam-merry.pages.dev/"
printf "Private links (send only to that person):\n%s" "$links"
