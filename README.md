# esbuild var hoisting bug reproduction

This demonstrates a bug in esbuild 0.25.10 where `var` declarations inside `if` blocks are not properly hoisted when using `__esm` wrappers.

## Two Reproductions

### 1. `flat/` - Plain esbuild (simpler)
Uses plain esbuild on pre-downloaded JSPM CDN files to demonstrate the standalone bug without additional tooling.

**Pros:** Simple, minimal dependencies, shows the core esbuild bug
**Cons:** Requires manual file download, doesn't match real-world usage

### 2. `bundled/` - With esbuild-deno-loader (matches Quarto)
Uses `@luca/esbuild-deno-loader` plugin with mixed CommonJS/ESM setup, matching how Quarto and other Deno projects bundle code.

**Pros:** Matches real-world usage, shows the bug in actual tooling setup
**Cons:** Requires Deno, slightly more complex

## The Bug

When bundling ESM files that are `require()`d from CommonJS, esbuild uses `__esm` wrappers for lazy initialization. However, it fails to hoist `var` declarations from inside `if` blocks to the proper scope, causing:

1. **ESLint errors**: `no-undef` errors for variables referenced before declaration
2. **Runtime errors**: `ReferenceError` when code tries to use these variables

### Source pattern (in @jspm/core):
```javascript
if (l$1 && y) var b = c$1(...);  // Inline var in if block
```

### Buggy output (functions at module scope):
```javascript
function S(e3) {
  return l$1 && y ? void 0 !== b(e3) : B(e3) || ...;  // Uses b
}
```

### Buggy output (vars inside __esm function):
```javascript
var init_jspm_core_util = __esm({
  "jspm-core-util.js"() {
    if (l$1 && y) var b = c$1(...);  // b declared here, wrong scope!
  }
});
```

### Expected output:
```javascript
var b;  // Declared at module scope

var init_jspm_core_util = __esm({
  "jspm-core-util.js"() {
    if (l$1 && y) b = c$1(...);  // Assignment only, no var
  }
});
```

## Quick Start

Choose either reproduction:

### Flat (simpler):
```bash
cd flat/
npm install
npx esbuild entry-cjs-real-jspm.js --bundle --outfile=bundle-cjs-real-jspm.js
npx eslint bundle-cjs-real-jspm.js  # See errors
node bundle-cjs-real-jspm.js        # See runtime error
```

### Bundled (matches Quarto):
```bash
cd bundled/
npm install
deno run -A bundle-with-deno-loader.ts
npx eslint bundle-hybrid.js  # See errors
```

## Related

This bug was supposedly fixed in esbuild 0.14.0 for `for` loop initializers:
- Changelog: https://github.com/evanw/esbuild/blob/main/CHANGELOG.md#0140

However, the fix doesn't cover inline `if (cond) var x = ...;` patterns.

## Impact

This affects:
- Projects bundling ESM files with CommonJS entry points (or mixed module systems)
- Libraries like @jspm/core that use minified inline var declarations
- Any code using the `__esm` wrapper pattern

The bug is often masked by:
- Defensive programming (checking conditions before using variables)
- Lazy evaluation (variables are used after init runs)
- JavaScript's `var` hoisting within the same scope
