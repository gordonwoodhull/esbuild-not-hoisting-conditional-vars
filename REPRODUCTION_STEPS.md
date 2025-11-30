# Steps to Reproduce esbuild var hoisting bug

## Prerequisites
```bash
cd ~/src/esbuild-repro
npm install
```

## Step 1: Build the bundle
```bash
npx esbuild entry-cjs-real-jspm.js --bundle --outfile=bundle-cjs-real-jspm.js
```

Expected: Bundle succeeds (24.5kb output)

## Step 2: Check with ESLint
```bash
npx eslint bundle-cjs-real-jspm.js
```

Expected output:
```
✖ 16 problems (16 errors, 0 warnings)

/Users/gordon/src/esbuild-repro/bundle-cjs-real-jspm.js
   80:88  error  'self' is not defined  no-undef
  157:34  error  'b' is not defined     no-undef
  160:40  error  'b' is not defined     no-undef
  163:47  error  'b' is not defined     no-undef
  166:41  error  'b' is not defined     no-undef
  169:41  error  'b' is not defined     no-undef
  172:39  error  'b' is not defined     no-undef
  175:40  error  'b' is not defined     no-undef
  178:40  error  'b' is not defined     no-undef
  181:42  error  'b' is not defined     no-undef
  184:42  error  'b' is not defined     no-undef
  187:43  error  'b' is not defined     no-undef
  190:44  error  'b' is not defined     no-undef
  232:24  error  'w' is not defined     no-undef
  235:24  error  'v' is not defined     no-undef
  458:88  error  'self' is not defined  no-undef
```

## Step 3: Run the bundle
```bash
node bundle-cjs-real-jspm.js
```

Expected: Runtime error
```
ReferenceError: b is not defined
    at Object.S [as isTypedArray] (/path/to/bundle-cjs-real-jspm.js:157:19)
```

## What the bug demonstrates

1. **ESLint correctly identifies the problem**: Variables `b`, `w`, `v` are used but not declared in the accessible scope
2. **Node.js throws a ReferenceError**: Confirms this is a real runtime bug, not just a linting issue
3. **Root cause**: esbuild failed to hoist `var` declarations from inside `if` blocks when using `__esm` wrappers

## Files involved

- `entry-cjs-real-jspm.js` - CommonJS entry point that requires an ESM module
- `jspm-core-util.js` - Real ESM source from @jspm/core with problematic var declarations
- `633ae550.js` - Dependency
- `bundle-cjs-real-jspm.js` - Buggy output from esbuild
