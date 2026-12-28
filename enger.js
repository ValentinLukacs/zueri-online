// Was sich bewegt, liegt je Art in einem Schwarm: ein Zeichenaufruf für alle Autos, Räder oder Jacken einer Sorte. Ein Schwarm wurde bisher
// immer gezeichnet, auch wenn alles davon hinter der Kamera lag. Hier wird je Bild geprüft, ob überhaupt eines seiner Teile im Bild
// oder im Ausschnitt der Schatten liegt. Sonst fällt der Aufruf weg. Zu sehen ist davon nichts.
import * as THREE from 'three';
import { neuesBild } from './ohneloch.js';
const F = new THREE.Frustum(), M = new THREE.Matrix4(), K = new THREE.Sphere(), HIER = new THREE.Sphere(new THREE.Vector3(), 1e7), WEG = new THREE.Sphere(new THREE.Vector3(0, -1e8, 0), 1);
/** Luft um jedes Teil: Räder federn, Arme schwingen (m). Ab MAX Teilen lohnt sich das Zählen nicht */ const LUFT = 1.5, MAX = 400;
/** Schatten von Dingen unter einem Meter (Taschen, Tassen, Lichter) nur bis hier (m) */ const KLEIN = 38;
let L = [], n = 0, da_ = 0, an = true; export const zahl = { im: 0, weg: 0 };
/** Zum Vergleichen aus- und einschalten */ export const aus = v => { an = !v; if (v) for (const o of L) { o.frustumCulled = false; o.boundingSphere = null; } };
/** Ein Werkstoff, der abwechselnd für einzelne Netze und für Schwärme dient, wird bei jedem Wechsel neu geprüft. Schwärme haben darum ihren eigenen für die Schatten */
const tief = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
const ordne = o => { if (!o.isInstancedMesh) return; if (o.castShadow && !o.customDepthMaterial && !Array.isArray(o.material) && !(o.material.alphaTest > 0) && !o.material.alphaMap && !o.material.displacementMap) o.customDepthMaterial = tief; if (o.matrixAutoUpdate && !o.children.length && !o.position.lengthSq() && o.quaternion.w === 1 && o.scale.x === 1 && o.scale.y === 1 && o.scale.z === 1) { o.updateMatrix(); o.matrixAutoUpdate = false; } };
const sammle = scene => { scene.children.forEach(ordne); L = scene.children.filter(o => o.isInstancedMesh && o.instanceMatrix.count && !Array.isArray(o.material) && !o.position.lengthSq()); };
const kugel = o => { const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); const s = g.boundingSphere; return s.center.length() + s.radius; };
/** Trifft f(x, y, z, r) für eines der Teile zu? */
function eines(o, f) { const a = o.instanceMatrix.array, r = kugel(o); for (let i = 0, e = o.count * 16; i < e; i += 16) if (f(a[i + 12], a[i + 13], a[i + 14], r * Math.sqrt(Math.max(a[i] ** 2 + a[i + 1] ** 2 + a[i + 2] ** 2, a[i + 4] ** 2 + a[i + 5] ** 2 + a[i + 6] ** 2, a[i + 8] ** 2 + a[i + 9] ** 2 + a[i + 10] ** 2)) + LUFT)) return true; return false; }
/** Kleiner als etwa drei Bildpunkte: nicht mehr zeichnen. Lichter ausgenommen, die sieht man weit */ let auge = null, scharf = 500, weit = 1e9;
const imBild = (x, y, z, r) => { if ((x - auge.x) ** 2 + (z - auge.z) ** 2 > weit) return false; K.center.set(x, y, z); K.radius = r; return F.intersectsSphere(K); };
const NF = [];
/** Feste kleine Dinge (Ampeln): bis nah (m) mit allen Einzelheiten, dahinter mit der groben Form, über weit gar nicht. m: Schwarm mit allen Lagen */
export function nahfern(scene, m, grob, nah = 50, weit = 330) { const f = new THREE.InstancedMesh(grob, m.material, m.count); f.name = m.name; f.castShadow = m.castShadow; f.receiveShadow = m.receiveShadow; f.frustumCulled = false; scene.add(f); NF.push({ m, f, alle: m.instanceMatrix.array.slice(), nah, weit, x: 1e9, z: 1e9 }); }
function stufen(p) { for (const q of NF) { if (Math.abs(p.x - q.x) + Math.abs(p.z - q.z) < 6) continue; q.x = p.x; q.z = p.z; let a = 0, b = 0; const A = q.alle, n = q.m.instanceMatrix.array, f = q.f.instanceMatrix.array; for (let i = 0; i < A.length; i += 16) { const d = Math.hypot(A[i + 12] - p.x, A[i + 13] - p.y, A[i + 14] - p.z); if (d > q.weit) continue; const nahe = d < q.nah, z = nahe ? n : f, k = 16 * (nahe ? a++ : b++); for (let j = 0; j < 16; j++) z[k + j] = A[i + j]; } q.m.count = a; q.f.count = b; q.m.instanceMatrix.needsUpdate = q.f.instanceMatrix.needsUpdate = true; } }
/** Unmittelbar vor dem Zeichnen, wenn alle Teile und die Kamera an ihrem Platz sind */
export function enger(scene, cam) {
  neuesBild(); if (NF.length) stufen(cam.position); if (!an) return; if (n++ % 90 === 0 || da_ !== scene.children.length) { da_ = scene.children.length; sammle(scene); } cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); zahl.im = zahl.weg = 0; auge = cam.position; scharf = 330 * cam.projectionMatrix.elements[5];
  for (const o of L) { if (!o.visible || !o.count) continue; weit = o.material.isMeshStandardMaterial && !o.material.transparent && !o.material.emissive.getHex() && !o.material.emissiveMap ? (kugel(o) * scharf) ** 2 : 1e9; const da = o.count > MAX || eines(o, imBild); o.boundingSphere = da ? HIER : WEG; o.frustumCulled = !da; zahl[da ? 'im' : 'weg']++; }
}
/** Danach: Andere Kameras (Blitzkasten, Fensterblick) sollen alles sehen */ export const frei = () => { if (an) for (const o of L) o.frustumCulled = false; };
/** Bewegtes, das im Ausschnitt der Schattenkarte liegt. Schatten haben ihre eigene Sicht: Was hinter einem steht, kann ins Bild werfen */
export function werfen(liste, l) {
  if (!an) return liste; const d = l.dir, r = new THREE.Vector3(0, 1, 0).cross(d).normalize(), u = new THREE.Vector3().crossVectors(d, r), a = l.ziel.dot(r), b = l.ziel.dot(u);
  return liste.filter(o => { if (!o.isInstancedMesh || !L.includes(o)) return true; if (!o.visible || !o.count) return false; const R = kugel(o) < .55 ? Math.min(l.R, KLEIN) : l.R, da = o.count > MAX || eines(o, (x, y, z, q) => Math.abs(x * r.x + y * r.y + z * r.z - a) < R + q && Math.abs(x * u.x + y * u.y + z * u.z - b) < R + q); if (da) o.frustumCulled = false; return da; });
}
