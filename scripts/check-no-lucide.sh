#!/usr/bin/env bash
set -e
# Guardrail: CLAUDE.md bans lucide-react — use sacred geometry instead
hits=$(grep -R --include="*.tsx" --include="*.ts" "from 'lucide-react'" components/ 2>/dev/null || true)
if [ -n "$hits" ]; then
  echo "❌ Lucide imports still present (CLAUDE.md ban — use SacredGeometryIcons / SacredNavIcons):"
  echo "$hits"
  echo ""
  echo "Allowed sacred alternatives: AOSArrow, AOSConfirm, AOSReject, CelestialRoseIcon, EngramArchiveIcon, SeedOfLifeIcon, etc."
  exit 1
fi
echo "✅ No lucide-react imports in components/"
