# esbuild var hoisting bug reproduction

This demonstrates a bug in esbuild 0.25.10 where `var` declarations inside `if` blocks are not properly hoisted when using `__esm` wrappers.

## The Bug

When bundling ESM files that are `require()`d from CommonJS, esbuild uses `__esm` wrappers for lazy initialization. However, it fails to hoist `var` declarations from inside `if` blocks to the proper scope, causing:

1. **ESLint errors**: `no-undef` errors for variables referenced before declaration
2. **Runtime errors**: `ReferenceError` when code tries to use these variables

## Files

- `jspm-core-util.js` - Real source from `@jspm/core@2.0.1` with inline `if (cond) var x = ...;` declarations
- `633ae550.js` - Dependency of jspm-core-util
- `entry-cjs-real-jspm.js` - CommonJS entry that `require()`s the ESM module
- `bundle-cjs-real-jspm.js` - Buggy bundled output from esbuild

## Reproduce the bug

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

Expected output:
```
✖ 16 problems (16 errors, 0 warnings)
  - 12 errors for 'b' is not defined
  - 1 error for 'w' is not defined
  - 1 error for 'v' is not defined
  - 2 errors for 'self' is not defined
```

### 4. Run the bundle to see runtime error
```bash
node bundle-cjs-real-jspm.js
```

Expected error:
```
ReferenceError: b is not defined
```

## What's happening

### In the source (jspm-core-util.js):
```javascript
// Minified code with inline var declarations in if blocks
if (l$1 && y) var b = c$1(...);
if (s) var w = c$1(...);
if (p) var v = c$1(...);
```

### In the buggy bundle (bundle-cjs-real-jspm.js):

**Functions at module scope (line ~156):**
```javascript
function S(e3) {
  return l$1 && y ? void 0 !== b(e3) : B(e3) || ...;
}
```

**Var declaration list (line ~365) - missing b, w, v:**
```javascript
var t2, e2, o2, ..., l$1, d2, m2, h2, j, A, ...; // b, w, v are NOT here!
```

**Init function (line ~366) with vars inside:**
```javascript
var init_jspm_core_util = __esm({
  "jspm-core-util.js"() {
    // ... initialization code ...
    if (l$1 && y) var b = c$1(...);  // Line ~420
    if (s2) var w = c$1(...);
    if (p2) var v = c$1(...);
  }
});
```

**The problem:**
- Functions at module scope (line ~156) try to reference `b`, `w`, `v`
- But these variables are declared inside `init_jspm_core_util` function (line ~420)
- Different scopes = ReferenceError

## Expected behavior

esbuild should hoist the `var` declarations to module scope:

```javascript
var b, w, v;  // Declared at module scope

var init_jspm_core_util = __esm({
  "jspm-core-util.js"() {
    if (l$1 && y) b = c$1(...);  // Assignment only, no var
    if (s2) w = c$1(...);
    if (p2) v = c$1(...);
  }
});
```

## Related

This bug was supposedly fixed in esbuild 0.14.0 for `for` loop initializers:
- Changelog: https://github.com/evanw/esbuild/blob/main/CHANGELOG.md#0140

However, the fix doesn't cover inline `if (cond) var x = ...;` patterns.

## Impact

This affects:
- Projects bundling ESM files with CommonJS entry points
- Libraries like @jspm/core that use minified inline var declarations
- Any code using the `__esm` wrapper pattern

The bug is often masked by:
- Defensive programming (checking conditions before using variables)
- Lazy evaluation (variables are used after init runs)
- JavaScript's `var` hoisting within the same scope
