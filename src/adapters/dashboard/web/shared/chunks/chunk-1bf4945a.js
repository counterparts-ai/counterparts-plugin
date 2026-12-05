var __defProp = Object.defineProperty;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined")
    return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});

// src/adapters/dashboard/web/mechanisms/regions.js
var REGIONS = [
  {
    key: "prefrontal",
    name: "Prefrontal cortex",
    role: "Sense of self",
    col: [0.16, 0.8, 1],
    anchor: [0, 0.35, 1.2],
    active: true,
    mechanisms: ["reconsolidation", "prospective", "schema"]
  },
  {
    key: "amygdala",
    name: "Amygdala",
    role: "What matters",
    col: [1, 0.42, 0.52],
    anchor: [0.42, -0.42, 0.42],
    active: true,
    mechanisms: ["salience", "emotional"]
  },
  {
    key: "hippocampus",
    name: "Hippocampus",
    role: "Making memories last",
    col: [0.72, 0.53, 1],
    anchor: [0.38, -0.3, -0.2],
    active: true,
    mechanisms: ["consolidation", "dreaming", "association", "interference"]
  },
  {
    key: "thalamus",
    name: "Thalamus",
    role: "What comes to mind",
    col: [1, 0.8, 0.32],
    anchor: [0, 0.05, 0.05],
    active: true,
    mechanisms: ["retrieval"]
  },
  {
    key: "brainstem",
    name: "Brainstem",
    role: "The body clock",
    col: [0.55, 0.66, 0.85],
    anchor: [0, -0.8, -0.35],
    active: true,
    mechanisms: ["decay"]
  },
  {
    key: "cortex",
    name: "Cortex",
    role: "Where memories live",
    col: [0.25, 1, 0.72],
    anchor: [-0.7, 0.55, -0.2],
    active: true,
    mechanisms: ["episodic-semantic"]
  },
  {
    key: "cerebellum",
    name: "Cerebellum",
    role: "Movement and timing",
    col: [0.3, 0.42, 0.5],
    anchor: [0, -0.6, -0.85],
    active: false,
    mechanisms: []
  }
];
function regionOf(mechanismId) {
  return REGIONS.find((r) => r.mechanisms.includes(mechanismId)) || null;
}

export { __export, __require, REGIONS, regionOf };
