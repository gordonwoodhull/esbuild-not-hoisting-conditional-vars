// Deno TypeScript file that exports after importing from JSPM
import util from "https://dev.jspm.io/npm:@jspm/core@2.0.1/nodelibs/util";

console.log('Testing util.types.isTypedArray:', util.types.isTypedArray(new Uint8Array(10)));

export {};
