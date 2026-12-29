/* Compatibility for supported Android WebViews with older built-in APIs. */
(function () {
  if (!window.structuredClone) window.structuredClone = function (v) { return JSON.parse(JSON.stringify(v)); };
  if (!window.queueMicrotask) window.queueMicrotask = function (fn) { Promise.resolve().then(fn); };
  if (!Object.fromEntries) Object.fromEntries = function (entries) { var result = {}; for (var pair of entries) Object.defineProperty(result, pair[0], {value:pair[1],enumerable:true,configurable:true,writable:true}); return result; };
  if (window.crypto && !window.crypto.randomUUID && window.crypto.getRandomValues) {
    window.crypto.randomUUID = function () {
      var b = window.crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      return Array.from(b, function(x) { return ('0'+x.toString(16)).slice(-2); }).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
    };
  }
})();
