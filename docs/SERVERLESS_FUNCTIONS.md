# Serverless Function Architecture

## Overview

This document describes the serverless function architecture for the AOS (Aura OS) backend API deployed on Vercel.

## Current Deployment (Verified 2025-11-29)

### Deployed Functions: **1 Total**

Vercel allows up to 12 serverless functions on the Hobby plan. We are currently using **1 function**, leaving us with significant headroom.

#### 1. api/server.ts - Main Express Application
- **Purpose**: Handles ALL API routes through a single Express.js application
- **Memory**: 1024 MB
- **Max Duration**: 60 seconds
- **Routes Handled**:
  - `/api/auth/*` - Authentication (signup, login, logout)
  - `/api/practices/*` - Practice personalization and customization
  - `/api/user/*` - User sync and session management
  - `/api/insights/*` - Insight generation and pattern analysis
  - `/api/shadow/*` - Shadow work and memory reconsolidation
  - `/api/mind/*` - Eight Zones framework
  - `/api/coach/*` - AI coaching (streaming responses)
  - `/api/images/*` - Image handling
  - `/api/health` - Health check endpoint

## Architecture Design

### Single Express App Pattern

All routes are handled by a single Express.js application (`api/server.ts`) which imports functionality from modular subdirectories:

```
api/
├── server.ts              # Main Express app (deployed as serverless function)
├── stub-router.ts         # Stub router module (imported, not deployed)
├── auth/                  # Auth modules (imported, not deployed)
│   ├── login.ts
│   ├── signup.ts
│   └── logout.ts
├── coach/                 # Coach modules
│   └── generate-response.ts
├── insights/              # Insights modules
│   ├── generate.ts
│   └── explain.ts
├── recommendations/       # Recommendation modules
│   └── personalized.ts
├── practices/             # Practice modules
│   └── personalize.ts
├── user/                  # User modules
│   └── sync.ts
├── shadow/                # Shadow work modules
│   └── memory-reconsolidation.ts
├── mind/                  # Mind framework modules
│   └── eight-zones.ts
├── lib/                   # Shared utilities
├── middleware/            # Middleware functions
└── rag/                   # RAG utilities
```

### Why Single Function?

**Advantages:**
1. **Simpler deployment** - Only one function to configure and monitor
2. **Shared memory** - All routes share the same process, reducing cold starts
3. **Easier state management** - Database connections and services initialized once
4. **Cost effective** - Single function incurs lower overhead
5. **Well below limits** - Uses only 1 of 12 allowed functions

**Trade-offs:**
1. **Timeout limit** - All routes share the 60-second max duration
2. **Memory limit** - All routes share 1024 MB memory allocation
3. **Cold start impact** - If the function goes cold, all routes are affected

### Route Rewrites

All API routes are rewritten to `api/server.ts` via `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/api/auth/:path*", "destination": "/api/server.ts" },
    { "source": "/api/practices/:path*", "destination": "/api/server.ts" },
    { "source": "/api/user/:path*", "destination": "/api/server.ts" },
    { "source": "/api/insights/:path*", "destination": "/api/server.ts" },
    { "source": "/api/shadow/:path*", "destination": "/api/server.ts" },
    { "source": "/api/mind/:path*", "destination": "/api/server.ts" },
    { "source": "/api/coach/:path*", "destination": "/api/server.ts" },
    { "source": "/api/images/:path*", "destination": "/api/server.ts" },
    { "source": "/api/health", "destination": "/api/server.ts" }
  ]
}
```

## File Organization Rules

### Serverless Functions (api/*.ts)
Only TypeScript files at the **root** of the `api/` directory can become Vercel serverless functions:
- Files must have a `default export` that matches Vercel's handler signature
- Currently only `api/server.ts` is deployed as a function

### Modules (api/**/*.ts)
Files in **subdirectories** are treated as modules:
- Imported by `api/server.ts` or other modules
- NOT deployed as separate serverless functions
- Can export named functions, types, utilities

### Ignored Files
Files listed in `.vercelignore` are excluded from deployment entirely:
- `api/generate-image.ts` - Unused image generation functionality

## Recent Consolidation History

The codebase has undergone significant consolidation to reduce function count:

- **bdb2db3** - Removed redundant api/coach/generate-response.ts function definition
- **23d8b82** - Consolidated stub routers into single file to reduce function count
- **9c829c7** - Removed image generation function and related code
- **1d4bf5d** - Expanded .vercelignore to block all non-essential serverless functions
- **6366c7e** - Removed unused image generation serverless functions

## Future Considerations

### When to Split Functions

Consider creating separate serverless functions if:

1. **Timeout issues** - A specific route consistently needs >60 seconds
2. **Memory issues** - A specific route needs >1024 MB memory
3. **Isolation needed** - A route should be isolated for security or stability
4. **Different scaling** - A route has vastly different traffic patterns

### Example: Streaming Endpoint

The coach streaming endpoint (`api/coach/generate-response.ts`) was previously a separate function but has been consolidated into `api/server.ts`. If streaming performance becomes an issue, it could be split out again:

```json
{
  "functions": {
    "api/server.ts": {
      "memory": 1024,
      "maxDuration": 60
    },
    "api/coach/generate-response.ts": {
      "memory": 1024,
      "maxDuration": 30
    }
  }
}
```

## Monitoring

Key metrics to monitor:
- **Function cold start time** - Should be <2 seconds
- **Response times** - Should be <5 seconds for most endpoints
- **Timeout rate** - Should be <1% of requests
- **Memory usage** - Should stay below 800 MB consistently

## Summary

✅ **Current**: 1 serverless function
✅ **Limit**: 12 serverless functions
✅ **Headroom**: 11 functions
✅ **Status**: Well optimized and below limits
