#!/bin/bash
set -e

# integrate-component.sh - Integrate component into AOS codebase

# Assumes this script is run from the component directory
if [ ! -f "src/Component.tsx" ]; then
    echo "Error: src/Component.tsx not found. Run this from component root."
    exit 1
fi

COMPONENT_NAME=$(basename "$(pwd)")
AOS_ROOT=$(cd "../.." && pwd)

echo "Integrating $COMPONENT_NAME into AOS..."

# Determine component type and target directory
if grep -q "wizard" "src/Component.tsx" 2>/dev/null || [ -f "src/Component.tsx" ] && grep -q "step\|Step" "src/Component.tsx" 2>/dev/null; then
    TARGET_DIR="$AOS_ROOT/components/wizards"
    COMPONENT_TYPE="wizard"
elif grep -q "tab\|Tab" "src/Component.tsx" 2>/dev/null; then
    TARGET_DIR="$AOS_ROOT/components/tabs"
    COMPONENT_TYPE="tab"
else
    TARGET_DIR="$AOS_ROOT/components"
    COMPONENT_TYPE="component"
fi

echo "Detected type: $COMPONENT_TYPE"
echo "Target directory: $TARGET_DIR"

# Copy component files
mkdir -p "$TARGET_DIR"
cp "src/Component.tsx" "$TARGET_DIR/${COMPONENT_NAME}.tsx"
echo "✅ Copied component to $TARGET_DIR/${COMPONENT_NAME}.tsx"

# Copy storage manager
if [ -f "src/storage.ts" ]; then
    mkdir -p "$AOS_ROOT/lib/storage"
    cp "src/storage.ts" "$AOS_ROOT/lib/storage/${COMPONENT_NAME}Storage.ts"
    echo "✅ Copied storage to lib/storage/${COMPONENT_NAME}Storage.ts"
fi

# Copy schemas
if [ -f "src/schemas.ts" ]; then
    mkdir -p "$AOS_ROOT/lib/schemas"
    cp "src/schemas.ts" "$AOS_ROOT/lib/schemas/${COMPONENT_NAME}.schema.ts"
    echo "✅ Copied schema to lib/schemas/${COMPONENT_NAME}.schema.ts"
fi

# Type check
echo ""
echo "Running type check..."
cd "$AOS_ROOT"
npm run type-check || {
    echo "❌ Type check failed. Fix errors above before integrating."
    exit 1
}

echo ""
echo "✅ Component integrated successfully!"
echo ""
echo "Next steps:"
echo "1. Import component in App.tsx or relevant parent"
echo "2. Run 'npm run dev' to test"
echo "3. Run 'npm run type-check' to verify"
echo ""
echo "For >50KB components, add lazy loading:"
echo "  const YourComponent = React.lazy(() => import('./YourComponent'));"
