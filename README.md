# Bug: `@mastra/schema-compat` broken `@internal/ai-sdk-v5` import breaks `createTool` type inference

## Description

`@mastra/schema-compat@1.2.1` ships a `.d.ts` file that imports `@internal/ai-sdk-v5` as a bare package specifier, but does not bundle the corresponding type declarations. The v4 and v6 AI SDK types are correctly bundled as relative imports, but v5 is left as an unresolvable private monorepo package reference.

This causes `SchemaV5` to be unresolvable, which poisons the `PublicSchema` union type. As a result, `InferPublicSchema` fails and **all `createTool` `inputData` parameters silently resolve to `any`** instead of the inferred schema type.

**Expected:** `inputData` in `createTool`'s `execute` callback should be `{ name: string }`
**Actual:** `inputData` is `any`

## Steps to reproduce

```bash
git clone https://github.com/sunnyysetia/mastra-schema-compat-v5-types-bug.git
cd mastra-schema-compat-v5-types-bug
npm install
npm run typecheck
```

### Expected output

If types were correct, `tsc` would report:

```
Type '{ name: string }' is not assignable to type 'never'
```

### Actual output

```
src/mastra/tools/index.ts(27,11): error TS2322: Type 'any' is not assignable to type 'never'.
```

The error message `Type 'any'` (not `Type '{ name: string }'`) proves that `inputData` has lost its type and resolved to `any`.

## Root cause

In the published `@mastra/schema-compat@1.2.1` package:

```typescript
// node_modules/@mastra/schema-compat/dist/schema.types.d.ts
import type { Schema as SchemaV4 } from './_types/@internal_ai-sdk-v4/dist/index.js';  // ✅ bundled
import type { Schema as SchemaV5 } from '@internal/ai-sdk-v5';                          // ❌ NOT bundled
import type { Schema as SchemaV6 } from './_types/@internal_ai-v6/dist/index.js';       // ✅ bundled
```

And `dist/_types/` only contains `@internal_ai-sdk-v4` and `@internal_ai-v6` - no v5 directory.

You can verify the unresolvable import with:

```bash
npx tsc --noEmit --traceResolution 2>&1 | grep "ai-sdk-v5.*not resolved"
# ======== Module name '@internal/ai-sdk-v5' was not resolved. ========
```

## Why most users don't notice

- `skipLibCheck: true` (the default) suppresses errors in `.d.ts` files
- `noImplicitAny: false` allows `any` without complaint
- Runtime behavior is unaffected since zod still validates inputs

## Environment

```
OS: macOS (Darwin 25.3.0)
Node.js: v22.x
typescript: 5.x
@mastra/core: 1.12.0
@mastra/schema-compat: 1.2.1 (transitive dependency)
zod: 4.x
```
