#!/usr/bin/env bash
set -euo pipefail

# Build script for personal portfolio site (single-page)
# Uses pandoc to convert markdown to HTML with a layout template

SRC_DIR="src"
BUILD_DIR="build"
PAGES_DIR="$SRC_DIR/pages"
PARTIALS_DIR="$SRC_DIR/partials"
ASSETS_DIR="$SRC_DIR/assets"
LAYOUT="$PARTIALS_DIR/layout.html"

mkdir -p "$BUILD_DIR"

# Copy static assets
cp "$ASSETS_DIR"/styles.css "$BUILD_DIR"/
cp "$ASSETS_DIR"/script.js "$BUILD_DIR"/

# Current year for footer
YEAR=$(date +%Y)

# Convert each markdown page to HTML fragment
projects_html=$(pandoc "$PAGES_DIR/projects.md" -t html --strip-comments --standalone=false)

# Title from projects page frontmatter
title=$(grep -m1 '^title:' "$PAGES_DIR/projects.md" | sed 's/^title:[[:space:]]*//' | sed 's/^"//' | sed 's/"$//' | sed "s/^'//" | sed "s/'$//")
[ -z "$title" ] && title="Portfolio"

# Write HTML fragments to temp files for safe sed replacement
tmpdir=$(mktemp -d)
printf '%s' "$projects_html" > "$tmpdir/projects.html"

# Apply layout template using temp files (avoids sed escaping issues)
sed \
  -e "s|{{TITLE}}|$title|g" \
  -e "/{{PROJECTS_CONTENT}}/r $tmpdir/projects.html" \
  -e "/{{PROJECTS_CONTENT}}/d" \
  "$LAYOUT" > "$BUILD_DIR/index.html"

# Cleanup
rm -rf "$tmpdir"

echo "Built: $BUILD_DIR/index.html"
echo "Build complete! Output in $BUILD_DIR/"
