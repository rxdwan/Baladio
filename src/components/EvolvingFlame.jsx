// src/components/EvolvingFlame.jsx
// Three.js procedural evolving flame shader: infinite golden-angle weekly evolutions,
// upward sweep evolution animation, and organic flame-y click reaction (no ripple/smoke).
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function hslToRgb(hDeg, s, l) {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  if (s === 0) return [l, l, l];
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    hue2rgb(p, q, h + 1 / 3),
    hue2rgb(p, q, h),
    hue2rgb(p, q, h - 1 / 3),
  ];
}

function rgbToHex([r, g, b]) {
  const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0');
  return `#${clamp255(r)}${clamp255(g)}${clamp255(b)}`;
}

const HUE_FAMILY_NAMES = [
  { maxHue: 18, name: 'Crimson' },
  { maxHue: 38, name: 'Amber' },
  { maxHue: 58, name: 'Solar' },
  { maxHue: 95, name: 'Citrine' },
  { maxHue: 155, name: 'Emerald' },
  { maxHue: 192, name: 'Teal' },
  { maxHue: 225, name: 'Cobalt' },
  { maxHue: 262, name: 'Indigo' },
  { maxHue: 295, name: 'Violet' },
  { maxHue: 332, name: 'Magenta' },
  { maxHue: 360, name: 'Ruby' },
];

const ARCHETYPE_NOUNS = [
  'Spark',
  'Flare',
  'Spire',
  'Crown',
  'Trident',
  'Nova',
];

const STARTER_EVOLUTIONS = [
  {
    stage: 1,
    name: 'Amber Spark',
    accent: '#ff8a00',
    outer: [0.98, 0.36, 0.04],
    outerDeep: [0.76, 0.16, 0.02],
    midTop: [1.0, 0.84, 0.2],
    midBottom: [1.0, 0.44, 0.06],
    core: [1.0, 1.0, 1.0],
    shadow: [0.98, 0.42, 0.1],
    speed: 1.35,
    archetype: 0,
    prismatic: 0.0,
    coreFacet: 0.0,
  },
  {
    stage: 2,
    name: 'Crimson Flare',
    accent: '#ff2438',
    outer: [0.98, 0.13, 0.2],
    outerDeep: [0.58, 0.04, 0.14],
    midTop: [1.0, 0.74, 0.16],
    midBottom: [0.98, 0.26, 0.12],
    core: [1.0, 1.0, 1.0],
    shadow: [0.98, 0.25, 0.35],
    speed: 1.5,
    archetype: 1,
    prismatic: 0.0,
    coreFacet: 0.0,
  },
  {
    stage: 3,
    name: 'Violet Inferno',
    accent: '#a855f7',
    outer: [0.56, 0.18, 0.96],
    outerDeep: [0.29, 0.06, 0.62],
    midTop: [1.0, 0.62, 0.86],
    midBottom: [0.76, 0.22, 0.95],
    core: [1.0, 1.0, 1.0],
    shadow: [0.68, 0.32, 0.98],
    speed: 1.65,
    archetype: 2,
    prismatic: 0.0,
    coreFacet: 0.15,
  },
  {
    stage: 4,
    name: 'Cobalt Plasma',
    accent: '#06b6d4',
    outer: [0.09, 0.42, 0.98],
    outerDeep: [0.04, 0.18, 0.58],
    midTop: [0.52, 0.96, 1.0],
    midBottom: [0.08, 0.68, 0.98],
    core: [1.0, 1.0, 1.0],
    shadow: [0.16, 0.72, 0.98],
    speed: 1.8,
    archetype: 3,
    prismatic: 0.0,
    coreFacet: 0.35,
  },
  {
    stage: 5,
    name: 'Emerald Wildfire',
    accent: '#10b981',
    outer: [0.05, 0.68, 0.45],
    outerDeep: [0.02, 0.32, 0.24],
    midTop: [0.68, 1.0, 0.52],
    midBottom: [0.08, 0.84, 0.56],
    core: [1.0, 1.0, 1.0],
    shadow: [0.14, 0.84, 0.56],
    speed: 1.92,
    archetype: 4,
    prismatic: 0.0,
    coreFacet: 0.55,
  },
  {
    stage: 6,
    name: 'Prismatic Nova',
    accent: '#e879f9',
    outer: [0.78, 0.24, 0.96],
    outerDeep: [0.34, 0.08, 0.58],
    midTop: [0.64, 0.96, 1.0],
    midBottom: [0.98, 0.42, 0.74],
    core: [1.0, 1.0, 1.0],
    shadow: [0.85, 0.46, 0.98],
    speed: 2.05,
    archetype: 5,
    prismatic: 1.0,
    coreFacet: 0.85,
  },
];

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export function formatEvolutionLabel(stage) {
  return ROMAN_NUMERALS[stage - 1] || `E${stage}`;
}

/**
 * Procedural Golden-Angle Flame Evolution Algorithm:
 * Generates deterministic, distinct colors, names, and geometric styles for ANY evolution stage (1..∞)
 * without exposing unlock dates or countdowns.
 */
export function generateFlameEvolution(stageInput) {
  const stage = Math.max(1, Math.floor(Number(stageInput) || 1));
  if (stage <= STARTER_EVOLUTIONS.length) {
    return STARTER_EVOLUTIONS[stage - 1];
  }

  // Golden-angle hue stepping (~137.508 deg) ensures every evolution contrasts cleanly with prior ones
  const hue = (24 + (stage - 1) * 137.508) % 360;
  const warmShift = hue > 160 && hue < 290 ? -42 : 42;
  const midHue = (hue + warmShift * 0.55 + 360) % 360;
  const topHue = (hue + warmShift + 360) % 360;

  const outer = hslToRgb(hue, 0.9, 0.51);
  const outerDeep = hslToRgb((hue - 10 + 360) % 360, 0.92, 0.24);
  const midBottom = hslToRgb(midHue, 0.95, 0.56);
  const midTop = hslToRgb(topHue, 0.96, 0.76);
  const accent = rgbToHex(hslToRgb(hue, 0.92, 0.6));

  const archetype = (stage - 1) % 6;
  const prismatic = stage % 6 === 0 || stage >= 24 ? (stage % 3 === 0 ? 1.0 : 0.45) : 0.0;
  const coreFacet = Math.min(1.0, ((stage - 1) % 4) * 0.33);
  const hueName = (HUE_FAMILY_NAMES.find((h) => hue <= h.maxHue) || HUE_FAMILY_NAMES[0]).name;
  const noun = ARCHETYPE_NOUNS[archetype];

  return {
    stage,
    name: `${hueName} ${noun}`,
    accent,
    outer,
    outerDeep,
    midTop,
    midBottom,
    core: [1.0, 1.0, 1.0],
    shadow: outer,
    speed: Math.min(2.35, 1.45 + stage * 0.04),
    archetype,
    prismatic,
    coreFacet,
  };
}

const EVOLUTION_DAYS = [1, 3, 7, 14, 25, 45, 75, 115, 175, 250, 365];
export function getFlameEvolutionForDays(days) {
  if (!days || days <= 0) return generateFlameEvolution(1);
  let tier = 1;
  for (let i = 0; i < EVOLUTION_DAYS.length; i++) {
    if (days >= EVOLUTION_DAYS[i]) tier = i + 1;
  }
  if (days > 365) {
    tier = EVOLUTION_DAYS.length + Math.floor((days - 365) / 100);
  }
  return generateFlameEvolution(tier);
}

const FLAME_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Crisp vector-sharp Duolingo-style flame shader with algorithmic silhouette archetypes,
// vertical sweep evolution animation (old -> new flame), and flame-y click updraft whip.
const FLAME_FRAG = `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform float uDormant;
uniform float uFrozen;
uniform float uPixelScale;

// Previous & target weekly flame states for clean sweep-morph evolution
uniform float uPrevArch;
uniform float uNextArch;
uniform float uPrevSpeed;
uniform float uNextSpeed;
uniform float uPrevPrismatic;
uniform float uNextPrismatic;
uniform float uPrevFacet;
uniform float uNextFacet;

uniform vec3 uPrevOuter;
uniform vec3 uPrevOuterDeep;
uniform vec3 uPrevMidTop;
uniform vec3 uPrevMidBottom;
uniform vec3 uPrevShadow;

uniform vec3 uNextOuter;
uniform vec3 uNextOuterDeep;
uniform vec3 uNextMidTop;
uniform vec3 uNextMidBottom;
uniform vec3 uNextShadow;

// Animation uniforms
uniform float uEvolve;     // 0 -> 1 sweep transition
uniform float uClickTime;  // time since last click (for flame whip)
uniform float uClickAmp;   // decaying click intensity

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float sdEllipse(vec2 p, vec2 r) {
  return (length(p / max(r, vec2(0.001))) - 1.0) * min(r.x, r.y);
}

// Procedural silhouette generator supporting 6 evolving flame archetypes
float archetypeOuterSDF(vec2 q, float t, float arch, float clickWhip) {
  float h = clamp((q.y + 0.54) / 1.14, 0.0, 1.0);
  float sway = sin(t * 2.2 - q.y * 2.8) * 0.025 * h * h;
  // Click traveling heat whip from base -> tip
  float whip = sin(q.y * 7.5 - uClickTime * 16.0) * 0.055 * uClickAmp * h;
  q.x -= sway + whip;

  // Slightly slimmer waist + taller spire during click updraft
  float clickStretch = 1.0 + uClickAmp * 0.14 * h;
  vec2 bq = vec2(q.x * (1.0 + uClickAmp * 0.06 * (1.0 - h * 0.5)), (q.y + 0.02) / clickStretch);

  float taper = mix(1.0, 0.15, pow(h, 1.38));
  float body = sdEllipse(bq, vec2(0.44 * taper, 0.55));

  // Signature left shoulder flame tongue (always present)
  float lH = 0.06 + 0.016 * sin(t * 2.7 + 0.9) + uClickAmp * 0.05;
  float leftFlick = sdEllipse(vec2(q.x + 0.22, q.y - lH), vec2(0.165, 0.24));
  float d = smin(body, leftFlick, 0.088);

  // Archetype 1+: Companion right shoulder tongue
  float wRight = smoothstep(0.4, 1.1, arch);
  if (wRight > 0.01) {
    float rH = 0.015 + 0.015 * cos(t * 2.5) + uClickAmp * 0.04;
    float rightFlick = sdEllipse(vec2(q.x - 0.225, q.y - rH), vec2(0.155 * wRight, 0.225 * wRight));
    d = smin(d, rightFlick, 0.085);
  }

  // Archetype 2+: Elevated central flame spire
  float wSpire = smoothstep(1.4, 2.2, arch);
  if (wSpire > 0.01) {
    float spire = sdEllipse(vec2(q.x - 0.018 * sin(t * 3.0), q.y - 0.44), vec2(0.115 * wSpire, 0.22 * wSpire));
    d = smin(d, spire, 0.075);
  }

  // Archetype 3+: Twin horned crown tips
  float wTwin = smoothstep(2.4, 3.2, arch);
  if (wTwin > 0.01) {
    float hL = sdEllipse(vec2(q.x + 0.15, q.y - 0.34 - 0.018 * sin(t * 3.3)), vec2(0.085 * wTwin, 0.19 * wTwin));
    float hR = sdEllipse(vec2(q.x - 0.15, q.y - 0.32 - 0.018 * cos(t * 3.1)), vec2(0.085 * wTwin, 0.19 * wTwin));
    d = smin(d, min(hL, hR), 0.07);
  }

  // Archetype 4+: Tri-flame trident crown flare
  float wTri = smoothstep(3.6, 4.4, arch);
  if (wTri > 0.01) {
    float centerCrown = sdEllipse(vec2(q.x - 0.02 * sin(t * 3.5), q.y - 0.50), vec2(0.105 * wTri, 0.22 * wTri));
    d = smin(d, centerCrown, 0.07);
  }

  return d;
}

float innerFlameSDF(vec2 q, float t) {
  float h = clamp((q.y + 0.42) / 0.86, 0.0, 1.0);
  float sway = sin(t * 2.2 - q.y * 2.6 + 0.4) * 0.024 * h * h;
  float whip = sin(q.y * 7.5 - uClickTime * 16.0) * 0.045 * uClickAmp * h;
  q.x -= sway + whip;

  float rTaper = mix(1.0, 0.24, pow(h, 1.25));
  float mainTongue = sdEllipse(vec2(q.x - 0.01, q.y + 0.03), vec2(0.32 * rTaper, 0.41));
  float lTongue = sdEllipse(vec2(q.x + 0.16, q.y - 0.03 - 0.012 * sin(t * 2.9)), vec2(0.135, 0.22));
  return smin(mainTongue, lTongue, 0.06);
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float aa = max(0.004, 1.35 * uPixelScale);

  // Evolution choreography curve:
  // 0.00..0.22 compress charge-up, 0.22..0.72 upward ignition sweep, 0.72..1.00 spring settle
  float isEvolving = step(0.001, uEvolve) * step(uEvolve, 0.999);
  float charge = sin(clamp(uEvolve / 0.26, 0.0, 1.0) * 3.14159);
  float sweepT = clamp((uEvolve - 0.18) / 0.56, 0.0, 1.0);
  float settleBounce = sin(clamp((uEvolve - 0.62) / 0.38, 0.0, 1.0) * 3.14159);

  // Upward sweep boundary in flame Y space (-0.70 -> +0.72)
  float sweepLine = mix(-0.74, 0.78, smoothstep(0.0, 1.0, sweepT));
  float morphMask = uEvolve <= 0.001 ? 1.0 : smoothstep(sweepLine + 0.1, sweepLine - 0.1, p.y);
  float frontierGlow = isEvolving * exp(-abs(p.y - sweepLine) * 14.0) * sin(sweepT * 3.14159);

  float activeSpeed = mix(uPrevSpeed, uNextSpeed, morphMask);
  float activeArch = mix(uPrevArch, uNextArch, morphMask);
  float activePrismatic = mix(uPrevPrismatic, uNextPrismatic, morphMask);
  float activeFacet = mix(uPrevFacet, uNextFacet, morphMask);

  float t = uTime * activeSpeed;

  // Clean flat shadow disc under base
  vec2 shP = vec2(p.x / (0.36 + uClickAmp * 0.03), (p.y + 0.59) / 0.078);
  float shadowMask = (1.0 - smoothstep(0.92, 1.0, length(shP))) * (uDormant > 0.5 ? 0.14 : 0.26);

  vec2 q = p;
  q.y -= 0.02;

  // Organic breath + click vertical flare + evolution charge squash & surge
  float clickLift = 1.0 + sin(min(uClickTime * 9.0, 3.14159)) * 0.06 * uClickAmp;
  float evoScale = 1.0 - charge * 0.11 + settleBounce * 0.11;
  q.x /= (1.0 + 0.012 * sin(t * 2.0) - uClickAmp * 0.04) * evoScale;
  q.y /= (1.0 + 0.014 * sin(t * 2.0)) * clickLift * evoScale;

  float dOuter = archetypeOuterSDF(q, t, activeArch, uClickAmp);
  float outerMask = 1.0 - smoothstep(-aa, aa, dOuter);

  float dInner = innerFlameSDF(q, t);
  float innerMask = (1.0 - smoothstep(-aa, aa, dInner)) * outerMask;

  // Sculpted 3D lower bowl crescent inside outer rim
  float bowlOffset = sdEllipse(vec2(q.x, q.y + 0.01), vec2(0.36, 0.44));
  float bottomCup = smoothstep(-0.14, -0.44, q.y) * smoothstep(-0.02, 0.06, bowlOffset);

  // Inner white core (morphs subtly toward sleek diamond facet at higher weekly evolutions)
  float cH = clamp((q.y + 0.36) / 0.44, 0.0, 1.0);
  float cTaper = mix(1.0, 0.15, pow(cH, 1.25));
  vec2 cPos = vec2(q.x - 0.008 * sin(t * 2.2), q.y + 0.16);
  float roundCore = sdEllipse(cPos, vec2(0.165 * cTaper * (1.0 + uClickAmp * 0.14), 0.215 * (1.0 + uClickAmp * 0.16)));
  float diamondCore = (abs(cPos.x) / (0.17 * cTaper) + abs(cPos.y) / 0.24 - 1.0) * 0.14;
  float dCore = mix(roundCore, diamondCore, activeFacet * 0.55);
  float coreMask = (1.0 - smoothstep(-aa, aa, dCore)) * outerMask;
  float coreInnerGlow = exp(-max(dCore, 0.0) * 14.0) * innerMask;

  vec3 outerCol = mix(uPrevOuter, uNextOuter, morphMask);
  vec3 outerDeepCol = mix(uPrevOuterDeep, uNextOuterDeep, morphMask);
  vec3 midTopCol = mix(uPrevMidTop, uNextMidTop, morphMask);
  vec3 midBottomCol = mix(uPrevMidBottom, uNextMidBottom, morphMask);
  vec3 shadowCol = mix(uPrevShadow, uNextShadow, morphMask);
  vec3 coreCol = vec3(1.0);

  if (activePrismatic > 0.05) {
    float hue = fract(uTime * 0.16 + q.y * 0.22);
    vec3 prismA = hsv2rgb(vec3(hue, 0.88, 0.98));
    vec3 prismB = hsv2rgb(vec3(fract(hue + 0.18), 0.78, 1.0));
    outerCol = mix(outerCol, prismA, activePrismatic * 0.75);
    outerDeepCol = mix(outerDeepCol, prismA * 0.48, activePrismatic * 0.7);
    midTopCol = mix(midTopCol, prismB, activePrismatic * 0.75);
    shadowCol = mix(shadowCol, prismA, activePrismatic * 0.75);
  }

  if (uFrozen > 0.5) {
    outerCol = vec3(0.08, 0.56, 0.98);
    outerDeepCol = vec3(0.03, 0.24, 0.58);
    midTopCol = vec3(0.68, 0.96, 1.0);
    midBottomCol = vec3(0.16, 0.74, 0.98);
    shadowCol = vec3(0.24, 0.72, 0.98);
  } else if (uDormant > 0.5) {
    outerCol = vec3(0.32, 0.34, 0.40);
    outerDeepCol = vec3(0.20, 0.21, 0.26);
    midTopCol = vec3(0.54, 0.54, 0.60);
    midBottomCol = vec3(0.40, 0.40, 0.46);
    coreCol = vec3(0.84, 0.84, 0.88);
    shadowCol = vec3(0.28, 0.28, 0.34);
  }

  float gradT = clamp((q.y + 0.38) / 0.76 + 0.04 * sin(t * 2.4 + q.y * 4.0), 0.0, 1.0);
  vec3 innerGrad = mix(midBottomCol, midTopCol, gradT);

  vec3 outerPainted = mix(outerCol, outerDeepCol, bottomCup * 0.65);
  outerPainted += smoothstep(0.05, 0.5, q.y) * 0.12 * (uDormant > 0.5 ? 0.3 : 1.0);

  vec3 fireColor = mix(outerPainted, innerGrad, innerMask);
  fireColor = mix(fireColor, outerDeepCol, bottomCup * innerMask * 0.85);

  // Flame-y click energy pulse: inner gold/white heat flashes cleanly inside flame
  float clickHeat = uClickAmp * (0.35 + 0.45 * smoothstep(0.5, -0.4, q.y));
  fireColor += midTopCol * (coreInnerGlow * (uDormant > 0.5 ? 0.12 : 0.32) + clickHeat * innerMask * 0.55);

  // Evolution ignition sweep line (crisp glowing band transforming the flame bottom-to-top)
  fireColor = mix(fireColor, vec3(1.0, 0.98, 0.9), frontierGlow * 0.92);
  fireColor += midTopCol * (charge * 0.45 * innerMask);

  fireColor = mix(fireColor, coreCol, coreMask);

  vec3 col = shadowCol;
  float alpha = shadowMask;
  col = mix(col, fireColor, outerMask);
  alpha = max(alpha, outerMask);

  if (uDormant > 0.5) {
    alpha *= 0.8;
  }

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`;

export default function EvolvingFlame({
  stageConfig,
  dormant = false,
  frozen = false,
  size = 186,
  onClick,
}) {
  const hostRef = useRef(null);
  const [glFailed, setGlFailed] = useState(false);

  const stage = stageConfig || generateFlameEvolution(1);

  const animRef = useRef({
    currentStage: stage,
    prevStage: stage,
    nextStage: stage,
    evolveProgress: 0, // 0 = idle (showing nextStage), >0 && <1 = running evolution sweep
    evolveActive: false,
    dormant: dormant ? 1 : 0,
    frozen: frozen ? 1 : 0,
    clickTime: 99,
    clickAmp: 0,
    mouseX: 0,
    mouseY: 0,
    mountedStage: stage.stage,
  });

  useEffect(() => {
    const a = animRef.current;
    a.dormant = dormant ? 1 : 0;
    a.frozen = frozen ? 1 : 0;

    if (stage.stage !== a.mountedStage) {
      // Capture current visual stage as prevStage and run full evolution sweep to new stage
      a.prevStage = a.nextStage;
      a.nextStage = stage;
      a.mountedStage = stage.stage;
      a.evolveProgress = 0.002;
      a.evolveActive = true;
    } else {
      a.nextStage = stage;
    }
  }, [stage, dormant, frozen]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setGlFailed(true);
      return undefined;
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size, size, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'evolving-flame-canvas';
    renderer.domElement.style.width = `${size}px`;
    renderer.domElement.style.height = `${size}px`;

    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 0, 3.1);

    const initPrev = animRef.current.prevStage;
    const initNext = animRef.current.nextStage;

    const uniforms = {
      uTime: { value: 0 },
      uDormant: { value: animRef.current.dormant },
      uFrozen: { value: animRef.current.frozen },
      uPixelScale: { value: 2 / (size * dpr) },

      uPrevArch: { value: initPrev.archetype },
      uNextArch: { value: initNext.archetype },
      uPrevSpeed: { value: initPrev.speed },
      uNextSpeed: { value: initNext.speed },
      uPrevPrismatic: { value: initPrev.prismatic },
      uNextPrismatic: { value: initNext.prismatic },
      uPrevFacet: { value: initPrev.coreFacet },
      uNextFacet: { value: initNext.coreFacet },

      uPrevOuter: { value: new THREE.Vector3(...initPrev.outer) },
      uPrevOuterDeep: { value: new THREE.Vector3(...initPrev.outerDeep) },
      uPrevMidTop: { value: new THREE.Vector3(...initPrev.midTop) },
      uPrevMidBottom: { value: new THREE.Vector3(...initPrev.midBottom) },
      uPrevShadow: { value: new THREE.Vector3(...initPrev.shadow) },

      uNextOuter: { value: new THREE.Vector3(...initNext.outer) },
      uNextOuterDeep: { value: new THREE.Vector3(...initNext.outerDeep) },
      uNextMidTop: { value: new THREE.Vector3(...initNext.midTop) },
      uNextMidBottom: { value: new THREE.Vector3(...initNext.midBottom) },
      uNextShadow: { value: new THREE.Vector3(...initNext.shadow) },

      uEvolve: { value: 0 },
      uClickTime: { value: 99 },
      uClickAmp: { value: 0 },
    };

    const flameGeo = new THREE.PlaneGeometry(1.74, 1.74);
    const flameMat = new THREE.ShaderMaterial({
      vertexShader: FLAME_VERT,
      fragmentShader: FLAME_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    scene.add(flameMesh);

    let rafId = 0;
    const start = performance.now();
    let lastTime = start;

    const syncStageUniforms = (p, n) => {
      uniforms.uPrevArch.value = p.archetype;
      uniforms.uNextArch.value = n.archetype;
      uniforms.uPrevSpeed.value = p.speed;
      uniforms.uNextSpeed.value = n.speed;
      uniforms.uPrevPrismatic.value = p.prismatic;
      uniforms.uNextPrismatic.value = n.prismatic;
      uniforms.uPrevFacet.value = p.coreFacet;
      uniforms.uNextFacet.value = n.coreFacet;

      uniforms.uPrevOuter.value.set(...p.outer);
      uniforms.uPrevOuterDeep.value.set(...p.outerDeep);
      uniforms.uPrevMidTop.value.set(...p.midTop);
      uniforms.uPrevMidBottom.value.set(...p.midBottom);
      uniforms.uPrevShadow.value.set(...p.shadow);

      uniforms.uNextOuter.value.set(...n.outer);
      uniforms.uNextOuterDeep.value.set(...n.outerDeep);
      uniforms.uNextMidTop.value.set(...n.midTop);
      uniforms.uNextMidBottom.value.set(...n.midBottom);
      uniforms.uNextShadow.value.set(...n.shadow);
    };

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const a = animRef.current;
      uniforms.uTime.value = (now - start) * 0.001;
      uniforms.uDormant.value += (a.dormant - uniforms.uDormant.value) * 0.14;
      uniforms.uFrozen.value += (a.frozen - uniforms.uFrozen.value) * 0.14;

      if (a.evolveActive) {
        a.evolveProgress += dt / 1.05;
        if (a.evolveProgress >= 1.0) {
          a.evolveProgress = 0;
          a.evolveActive = false;
          a.prevStage = a.nextStage;
        }
      }
      syncStageUniforms(a.prevStage, a.nextStage);
      uniforms.uEvolve.value = a.evolveActive ? a.evolveProgress : 0;

      // Flame-y click reaction decay
      if (a.clickAmp > 0.002) {
        a.clickTime += dt;
        a.clickAmp *= Math.pow(0.06, dt);
      } else {
        a.clickAmp = 0;
      }
      uniforms.uClickTime.value = a.clickTime;
      uniforms.uClickAmp.value = a.clickAmp;

      // Subtle 3D tilt on pointer hover
      flameMesh.rotation.y += (a.mouseX * 0.14 - flameMesh.rotation.y) * 0.1;
      flameMesh.rotation.x += (-a.mouseY * 0.1 - flameMesh.rotation.x) * 0.1;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      flameGeo.dispose();
      flameMat.dispose();
      renderer.dispose();
    };
  }, [size]);

  const handleTap = () => {
    animRef.current.clickTime = 0;
    animRef.current.clickAmp = 1.0;
    onClick?.();
  };

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    animRef.current.mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    animRef.current.mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    animRef.current.mouseX = 0;
    animRef.current.mouseY = 0;
  };

  return (
    <div
      className={`evolving-flame-stage${dormant ? ' is-dormant' : ''}${frozen ? ' is-frozen' : ''}`}
      style={{ width: size, height: size }}
      onClick={handleTap}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="button"
      tabIndex={0}
      aria-label={`Flame evolution: ${stage.name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTap();
        }
      }}
    >
      {glFailed ? (
        <div className="evolving-flame-fallback" style={{ background: stage.accent }} />
      ) : (
        <div ref={hostRef} className="evolving-flame-three-host" style={{ width: size, height: size }} />
      )}
    </div>
  );
}
