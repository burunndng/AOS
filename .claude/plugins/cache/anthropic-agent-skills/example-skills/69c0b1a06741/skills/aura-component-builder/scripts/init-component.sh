#!/bin/bash
set -e

# init-component.sh - Initialize a new AOS component scaffold

if [ $# -lt 2 ]; then
    echo "Usage: bash scripts/init-component.sh <component-name> <component-type>"
    echo "Types: wizard, tab, component"
    exit 1
fi

COMPONENT_NAME=$1
COMPONENT_TYPE=$2
PROJECT_DIR=$COMPONENT_NAME

# Validate component type
case $COMPONENT_TYPE in
    wizard|tab|component) ;;
    *)
        echo "Error: component-type must be 'wizard', 'tab', or 'component'"
        exit 1
        ;;
esac

# Create project directory
mkdir -p "$PROJECT_DIR/src"

# Copy boilerplate files
if [ -d "assets/boilerplate/$COMPONENT_TYPE" ]; then
    cp -r "assets/boilerplate/$COMPONENT_TYPE/"* "$PROJECT_DIR/src/" 2>/dev/null || true
fi

# Generate Component.tsx
cat > "$PROJECT_DIR/src/Component.tsx" << 'EOF'
import React, { useState, useEffect } from 'react';
import type { COMPONENT_TYPE } from './types';

interface Props {
  onSave?: (data: COMPONENT_TYPE) => void;
}

export const Component: React.FC<Props> = ({ onSave }) => {
  const [state, setState] = useState<COMPONENT_TYPE>({
    // Initialize component state
  });

  useEffect(() => {
    // Load from localStorage on mount
  }, []);

  const handleSave = () => {
    // Save to localStorage
    onSave?.(state);
  };

  return (
    <div className="p-6">
      <h1>Component Name</h1>
      {/* Component UI here */}
      <button onClick={handleSave}>Save</button>
    </div>
  );
};
EOF

# Generate types.ts
cat > "$PROJECT_DIR/src/types.ts" << 'EOF'
export interface COMPONENT_TYPE {
  id: string;
  createdAt: Date;
  // Add component-specific fields
}

export interface ComponentState {
  data: COMPONENT_TYPE[];
  loading: boolean;
  error: string | null;
}
EOF

# Generate storage.ts
cat > "$PROJECT_DIR/src/storage.ts" << 'EOF'
import type { COMPONENT_TYPE } from './types';

const STORAGE_KEY = 'aura-component-name';

export const loadFromStorage = (): COMPONENT_TYPE[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load from storage:', e);
    return [];
  }
};

export const saveToStorage = (data: COMPONENT_TYPE[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    if ((e as DOMException).name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded');
      return false;
    }
    throw e;
  }
};
EOF

# Generate schemas.ts (for LLM integration)
cat > "$PROJECT_DIR/src/schemas.ts" << 'EOF'
import { z } from 'zod';

export const ComponentResponseSchema = z.object({
  analysis: z.string(),
  insights: z.array(z.string()),
  recommendations: z.array(z.string()),
});

export type ComponentResponse = z.infer<typeof ComponentResponseSchema>;
EOF

# Generate index.ts
cat > "$PROJECT_DIR/src/index.ts" << 'EOF'
export { Component } from './Component';
export type { COMPONENT_TYPE, ComponentState } from './types';
export { loadFromStorage, saveToStorage } from './storage';
export { ComponentResponseSchema } from './schemas';
EOF

echo "✅ Component scaffold created at: $PROJECT_DIR"
echo ""
echo "Next steps:"
echo "1. cd $PROJECT_DIR"
echo "2. Edit src/Component.tsx to build your component"
echo "3. Update src/types.ts with component-specific types"
echo "4. Update src/storage.ts storage key name"
echo "5. Run: bash ../scripts/integrate-component.sh"
