// entry-cjs-real-jspm.js - Require the ESM @jspm/core module
const { X } = require('./jspm-core-util.js');

console.log('Testing X.types.isTypedArray:', X.types.isTypedArray(new Uint8Array(10)));
console.log('Testing X.types.isBigIntObject:', X.types.isBigIntObject(Object(42n)));
console.log('Testing X.types.isSymbolObject:', X.types.isSymbolObject(Object(Symbol('test'))));
