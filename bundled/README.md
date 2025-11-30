# Bundled Reproduction (Matches Quarto Setup)

This demonstrates the esbuild var hoisting bug using the same setup as Quarto:
- `@luca/esbuild-deno-loader` plugin
- CommonJS entry requiring TypeScript/ESM
- Imports from JSPM CDN
- Produces `__esm` wrappers with the bug

## Files

- `entry-hybrid.js` - CommonJS entry that requires the TypeScript file
- `entry-deno-export.ts` - TypeScript/ESM file importing from JSPM CDN
- `bundle-with-deno-loader.ts` - Bundler script using esbuild-deno-loader
- `bundle-hybrid.js` - Buggy bundled output

## Reproduce

### 1. Install dependencies
```bash
npm install
```

### 2. Bundle with Deno and esbuild-deno-loader
```bash
# Use quarto's deno, or install deno separately
/path/to/deno run -A bundle-with-deno-loader.ts
```

### 3. Run ESLint to see the errors
```bash
npx eslint bundle-hybrid.js
```

Expected: 18 errors (12 for `b`, 1 for `w`, 1 for `v`, 4 for `self`)

## Why this matches Quarto

Quarto uses:
1. `@luca/esbuild-deno-loader` to handle Deno imports
2. Mixed CommonJS/ESM modules
3. Transitive dependencies that import from JSPM CDN
4. ESM output format

This combination triggers `__esm` wrappers even with the deno-loader plugin, exposing the var hoisting bug.

## The Bug

When esbuild creates `__esm` lazy initialization wrappers, it fails to hoist `var` declarations from inline `if (cond) var x = ...;` patterns to module scope, causing:
- Functions at module scope reference variables
- Variables declared inside `__esm` init function
- Different scopes = ReferenceError
