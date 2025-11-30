# Flat File Reproduction

This demonstrates the esbuild var hoisting bug using plain esbuild on pre-downloaded JSPM CDN files.

## Files

- `jspm-core-util.js` - Real source from `@jspm/core@2.0.1` with inline `if (cond) var x = ...;` declarations
- `633ae550.js` - Dependency (process polyfill)
- `entry-cjs-real-jspm.js` - CommonJS entry that `require()`s the ESM module
- `bundle-cjs-real-jspm.js` - Buggy bundled output from esbuild

## Reproduce

### 1. Install dependencies
```bash
npm install
```

### 2. Bundle with esbuild 0.25.10
```bash
npx esbuild entry-cjs-real-jspm.js --bundle --outfile=bundle-cjs-real-jspm.js
```

### 3. Run ESLint to see the errors
```bash
npx eslint bundle-cjs-real-jspm.js
```

Expected: 16 errors (12 for `b`, 2 for `w`, 2 for `v`)

### 4. Run the bundle to see runtime error
```bash
node bundle-cjs-real-jspm.js
```

Expected: `ReferenceError: b is not defined`

## What's happening

The source files have inline var declarations like:
```javascript
if (l$1 && y) var b = c$1(...);
```

esbuild wraps these in `__esm` functions but fails to hoist the vars to module scope, causing reference errors.
