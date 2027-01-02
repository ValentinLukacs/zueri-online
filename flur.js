// Haustüren öffnen und in den Hausflur gehen. Der Flur ist von Hand entworfen (Masse unten) und wird hinter der Türe aufgebaut, vor der man steht.
// Örtliches System jeder Türe: +x zur Strasse, −x ins Haus, z quer, y ab Schwelle.
import * as THREE from 'three';
const HOCH = [1.99, 2.2, 2.26, 2.2, 2.26], WAND = .28, B = 1.45, FREI = .34, D1 = 2.78, D2 = 4.05, TR = { x: -3.1, n: 8, auf: .175, tief: .275, z: .16 }; // Türhöhe, Mauerdicke, halbe Breite, Decken, Treppe
/** Griff je Türart: [x vor dem Blatt, Höhe, quer, Seite der Angel]; quer und Seite im System der Türe. ZWEI: Mitte der zweiflügligen Türen */
export const FALLE = [[.095, 1.02, -.045, -1], [.10, .95, -.36, 1], [.095, 1.02, -.05, -1], [.095, 1.02, -.37, 1], [.10, 1.0, -.06, -1]]; const ZWEI = { 0: .0221, 2: .031, 4: .021 }, WEIT = 1.66;
const TE = TR.x - TR.n * TR.tief, TH = TR.n * TR.auf, H = (s, k = 1) => new THREE.Color(s).multiplyScalar(k), klemm = (a, b, x) => Math.max(a, Math.min(b, x));
const TON = [['#6f8272', '#efe7d6'], ['#a8794f', '#f1e6d0'], ['#5f7387', '#ece8df'], ['#8c4d3f', '#f0e4d2'], ['#8a8557', '#f2ead6']], NAMEN = ['Huber', 'Bianchi', 'Meier', 'Keller', 'Thaler', 'Graf', 'Kunz', 'Frei', 'Wyss', 'Sutter', 'Nguyen', 'Petrović', 'Ammann', 'Roth'];

// Offene Haustüre: Fassade und Boden geben die Öffnung frei, dahinter weichen Hauswände dem Flur 
export const TUER_GLSL = `uniform vec4 uTor,uTorB; void offneTuere(vec3 w){ if(uTorB.z<.1)return; vec2 d=w.xz-uTor.xy; float x=uTor.z*d.x-uTor.w*d.y,z=uTor.w*d.x+uTor.z*d.y,y=w.y-uTorB.x; if((x>-.4&&x<.3&&abs(z)<.53&&y<uTorB.y&&y>-.5)||(x<=-.15&&x>-uTorB.z&&abs(z)<uTorB.w&&y>-.6&&y<4.1))discard; }`;

// Lampenlicht des Flurs auf Figuren
export const FLUR_LICHT = `vec3 flurLicht(vec3 w,vec3 n){ if(uTorB.z<.1)return vec3(0.); vec2 d=w.xz-uTor.xy; float x=uTor.z*d.x-uTor.w*d.y,z=uTor.w*d.x+uTor.z*d.y,y=w.y-uTorB.x,i=smoothstep(.1,-.5,x)*step(-uTorB.z,x)*step(abs(z),uTorB.w)*step(-.2,y)*step(y,4.); vec3 a=vec3(-1.75,2.4,0.),b=vec3(-uTorB.z+1.,uTorB.z>5.?3.6:2.4,0.); vec3 m=vec3(uTor.z*n.x-uTor.w*n.z,n.y,uTor.w*n.x+uTor.z*n.z),p=vec3(x,y,z),q=a-p,r=b-p; float la=dot(q,q),lb=dot(r,r); return vec3(1.,.80,.55)*i*((.35+.65*max(dot(m,q)/sqrt(la),0.))/(la*.55+.55)+(.35+.65*max(dot(m,r)/sqrt(lb),0.))/(lb*.55+.55)+.10); }`;

class Bauer { // Quader und Flächen mit Farbe und Materialart. Arten: 0 matt, 1 Bodenplatten, 2 Wand mit Sockel, 3 Holz, 4 Leuchte, 5 Glas zum Hof, 6 Metall
  constructor() { this.P = []; this.N = []; this.C = []; this.A = []; }
  flaeche(a, b, c, d, n, f, art) { for (const q of [a, b, c, a, c, d]) { this.P.push(...q); this.N.push(...n); this.C.push(f.r, f.g, f.b); this.A.push(art); } }
  /** x0..x1, y0..y1, z0..z1; innen: Flächen schauen nach innen */
  quader(x0, x1, y0, y1, z0, z1, f, art = 0, weg = '') {
    const p = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0], S = [['+x', [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [1, 0, 0]], ['-x', [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [-1, 0, 0]], ['+y', [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [0, 1, 0]], ['-y', [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [0, -1, 0]], ['+z', [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [0, 0, 1]], ['-z', [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], [0, 0, -1]]];
    for (const [n, q, v] of S) if (!weg.includes(n)) this.flaeche(...q.map(a => p(...a)), v, f, art); return this;
  }
  stab(a, b, r, f, art = 6, n = 6) { const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), v = new THREE.Vector3(Math.abs(u.y) > .9 ? 1 : 0, Math.abs(u.y) > .9 ? 0 : 1, 0).cross(u).normalize(), w = u.clone().cross(v), at = (p, i) => { const t = i / n * 6.28319, c = Math.cos(t) * r, s = Math.sin(t) * r; return [p[0] + v.x * c + w.x * s, p[1] + v.y * c + w.y * s, p[2] + v.z * c + w.z * s]; };
    for (let i = 0; i < n; i++) { const t = (i + .5) / n * 6.28319, m = v.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)); this.flaeche(at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), m.toArray(), f, art); } }
  kugel(c, r, f, art, ny = 7, nx = 12) { const q = (i, j) => { const a = i / nx * 6.28319, b = j / ny * Math.PI; return [Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)]; }, p = n => [c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r]; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const l = [q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j)]; this.flaeche(...l.map(p), q(i + .5, j + .5), f, art); } }
  geo() { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['art', this.A, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); return g; }
}

function tafel(z) { // Waschplan und Zettel: das Herz jedes Zürcher Treppenhauses
  const c = document.createElement('canvas'); c.width = 768; c.height = 512; const x = c.getContext('2d'), F = '"Archivo Narrow",Arial'; x.fillStyle = '#a9804f'; x.fillRect(0, 0, 768, 512); for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? '#8f6a3e55' : '#c49a6655'; x.fillRect((i * 97.3) % 768, (i * 53.9) % 512, 3, 2); }
  x.fillStyle = '#fbf8ef'; x.fillRect(34, 30, 424, 452); x.fillStyle = '#1d2a3a'; x.font = `700 44px ${F}`; x.fillText('WASCHPLAN', 56, 82); x.font = `500 25px ${F}`; const T = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  T.forEach((t, i) => { const y = 126 + i * 45; x.fillStyle = '#1d2a3a55'; x.fillRect(56, y + 12, 380, 1.5); x.fillStyle = '#1d2a3a'; x.fillText(t, 60, y); x.fillStyle = '#2b4fa0'; x.fillText(i === 6 ? 'Ruhetag' : NAMEN[(z + i * 3) % NAMEN.length], 128, y); x.fillText(i === 6 ? '' : NAMEN[(z + i * 5 + 4) % NAMEN.length], 290, y); });
  x.fillStyle = '#c0392b'; x.font = `700 23px ${F}`; x.fillText('Flusensieb bitte immer reinigen!', 60, 462); x.save(); x.translate(500, 60); x.rotate(.05); x.fillStyle = '#ffe28a'; x.fillRect(0, 0, 220, 170); x.fillStyle = '#23272e'; x.font = `700 28px ${F}`; ['Katze entlaufen', 'grau, hört auf', '«Chräbeli»', '3. Stock links'].forEach((s, i) => x.fillText(s, 14, 40 + i * 36)); x.restore();
  x.save(); x.translate(494, 276); x.rotate(-.04); x.fillStyle = '#cfe3d2'; x.fillRect(0, 0, 236, 190); x.fillStyle = '#23272e'; x.font = `700 28px ${F}`; ['Hoffest', 'Samstag ab 17 Uhr', 'Grill ist da,', 'Salat bringt ihr.'].forEach((s, i) => x.fillText(s, 16, 42 + i * 38)); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const nr = (x, z) => Math.abs(Math.round(x * 13.7 + z * 7.3));

function baue(q, stiege, L, uni) {
  const z = nr(q[0], q[2]), [so, wa] = TON[z % 5], N = new Bauer(), h = HOCH[q[4]], b = .53, holz = H('#7a4e2c'), hell = H(wa), g = new THREE.Group(), eisen = H('#23282b'), stein = H('#c9bfa9');
  // Raum: Boden, Decken, Wände. Die Vorderwand hat die Türöffnung mit Laibung
  N.flaeche([-L, 0, B], [0, 0, B], [0, 0, -B], [-L, 0, -B], [0, 1, 0], H('#ffffff'), 1); const X1 = -WAND, X2 = stiege ? TR.x - .1 : -L, wand = (a, b_, c, d, n) => N.flaeche(a, b_, c, d, n, hell, 2);
  wand([X1, 0, -B], [X1, 0, -b], [X1, D1, -b], [X1, D1, -B], [-1, 0, 0]); wand([X1, 0, b], [X1, 0, B], [X1, D1, B], [X1, D1, b], [-1, 0, 0]); wand([X1, h, -b], [X1, h, b], [X1, D1, b], [X1, D1, -b], [-1, 0, 0]);
  for (const s of [-1, 1]) N.flaeche(...(s < 0 ? [[X1, 0, -b], [.0, 0, -b], [.0, h, -b], [X1, h, -b]] : [[.0, 0, b], [X1, 0, b], [X1, h, b], [.0, h, b]]), [0, 0, -s], stein, 0); N.flaeche([X1, h, -b], [0, h, -b], [0, h, b], [X1, h, b], [0, -1, 0], stein, 0);
  if (q[4] === 1) for (let i = 0; i < 14; i++) { const a = -b + i * b / 7, e = a + b / 7, t = y => 1.86 + .36 * (1 - (y / b) ** 2); N.flaeche([-.012, t(a), a], [-.012, t(e), e], [-.012, h, e], [-.012, h, a], [-1, 0, 0], stein, 0); }
  const hh = stiege ? D2 : D1; for (const s of [-1, 1]) { const p = (x0, x1, y1) => s < 0 ? wand([x0, 0, -B], [x1, 0, -B], [x1, y1, -B], [x0, y1, -B], [0, 0, 1]) : wand([x1, 0, B], [x0, 0, B], [x0, y1, B], [x1, y1, B], [0, 0, -1]); p(X2, X1, D1); if (stiege) p(-L, X2, D2); }
  N.flaeche([X2, D1, -B], [X1, D1, -B], [X1, D1, B], [X2, D1, B], [0, -1, 0], hell, 0); if (stiege) { N.flaeche([-L, D2, -B], [X2, D2, -B], [X2, D2, B], [-L, D2, B], [0, -1, 0], hell, 0); N.flaeche([X2, D1, -B], [X2, D1, B], [X2, D2, B], [X2, D2, -B], [-1, 0, 0], hell, 0); }
  wand([-L, 0, B], [-L, 0, -B], [-L, hh, -B], [-L, hh, B], [1, 0, 0]); { const k = .05, y = D1 - .09; for (const s of [-1, 1]) N.quader(X2, X1, y, D1, s < 0 ? -B : B - k, s < 0 ? -B + k : B, stein, 0); N.quader(X2, X2 + .0, 0, 0, 0, 0, stein); }
  // Treppe mit Geländer bis zum Absatz
  if (stiege) {
    for (let i = 0; i < TR.n; i++) { const x1 = TR.x - i * TR.tief, y = (i + 1) * TR.auf; N.quader(x1 - TR.tief, x1 + .02, y - .045, y, TR.z, B, H('#b9ae98'), 0); N.quader(x1 - TR.tief, x1, 0, y - .045, TR.z, B, stein, 0, '-x -y'); }
    N.quader(-L, TE, TH - .16, TH, -B, B, H('#b9ae98'), 0); N.flaeche([TE, 0, -B], [TE, 0, TR.z], [TE, TH - .16, TR.z], [TE, TH - .16, -B], [1, 0, 0], hell, 2); N.quader(TE, TE + .035, .0, 1.18, -1.12, -.38, holz, 3); N.kugel([TE + .06, .62, -.46], .022, H('#b08d3e'), 6, 5, 8); // Kellertüre unter dem Absatz
    const zz = TR.z + .045, gel = (x, y) => [x, y + .92, zz]; for (let i = 0; i < TR.n * 2; i++) { const x = TR.x - (i + .5) * TR.tief / 2, y = (Math.floor(i / 2) + 1) * TR.auf; N.stab([x, y, zz], [x, y + .92 - (i % 2 ? 0 : .045) - .02, zz], .009, eisen); }
    N.stab(gel(TR.x + .06, TR.auf * .75), gel(TE, TH), .027, holz, 3, 8); N.stab([TR.x + .06, 0, zz], [TR.x + .06, 1.12, zz], .035, eisen, 6, 8); N.kugel([TR.x + .06, 1.17, zz], .058, H('#b08d3e'), 6);
    N.stab([TE - .03, TH + .92, zz], [TE - .03, TH + .92, -B], .027, holz, 3, 8); for (let i = 0; i < 12; i++) { const k = zz - (i + .5) * (zz + B) / 12; N.stab([TE - .03, TH, k], [TE - .03, TH + .9, k], .009, eisen); }
  }
  // Wohnungstüre am Ende, daneben ein Fenster zum Hof
  { const y = stiege ? TH : 0, x = -L, zt = .55; N.quader(x, x + .05, y, y + 2.12, zt - .55, zt + .55, H('#e8e0cf'), 0); N.quader(x, x + .075, y, y + 2.03, zt - .46, zt + .46, holz, 3); for (const [a, e] of [[.15, .85], [1.0, 1.9]]) for (const s of [-1, 1]) N.quader(x, x + .09, y + a, y + e, zt + s * .22 - .16, zt + s * .22 + .16, H('#6a4325'), 3); N.kugel([x + .12, y + 1.02, zt - .39], .026, H('#c39b45'), 6, 5, 8); N.quader(x, x + .095, y + 1.42, y + 1.50, zt - .09, zt + .09, H('#c39b45'), 6);
    N.quader(x + .12, x + .72, y, y + .018, zt - .42, zt + .42, H('#5c4a37'), 0); N.quader(x, x + .06, y + .95, y + 2.05, -1.06, -.36, H('#e8e0cf'), 0); N.quader(x, x + .068, y + 1.02, y + 1.98, -.99, -.43, H('#ffffff'), 5); N.quader(x, x + .08, y + 1.02, y + 1.98, -.725, -.695, H('#e8e0cf'), 0); N.quader(x, x + .08, y + 1.55, y + 1.58, -.99, -.43, H('#e8e0cf'), 0); }
  // Briefkästen, Anschlag, Schirmständer, Pakete
  { const x0 = -1.0, nn = 3; for (let i = 0; i < nn; i++) for (let j = 0; j < 2; j++) { const xa = x0 - i * .34, y = 1.02 + j * .30; N.quader(xa - .325, xa, y, y + .285, -B, -B + .17, H((i + j + z) % 5 === 0 ? '#9aa1a3' : '#aeb4b4'), 6); N.quader(xa - .28, xa - .045, y + .205, y + .235, -B + .17, -B + .176, H('#15181a'), 0); N.quader(xa - .24, xa - .085, y + .13, y + .17, -B + .17, -B + .176, H('#f4f1e6'), 0); N.quader(xa - .18, xa - .145, y + .055, y + .085, -B + .17, -B + .18, H('#6d7274'), 6); }
    N.quader(-1.78, -1.62, 1.60, 1.615, -B + .02, -B + .15, H('#e9e2cd'), 0); N.quader(-1.42, -1.24, 1.60, 1.625, -B + .03, -B + .16, H('#d6b14a'), 0); // liegen gebliebene Post
    N.quader(-2.92, -2.06, 1.18, 1.76, -B, -B + .025, H('#5b3b22'), 3); const p = new THREE.Mesh(new THREE.PlaneGeometry(.80, .533), new THREE.MeshBasicMaterial({ map: tafel(z) })); p.position.set(-2.49, 1.47, -B + .03); p.userData.papier = 1; g.add(p);
    N.stab([-.62, 0, -1.22], [-.62, .46, -1.22], .11, H('#2c3b46'), 6, 12); for (const [dx, dz, f, w] of [[.03, .02, '#9d3c30', .05], [-.04, -.02, '#28405f', -.06]]) { N.stab([-.62 + dx, .1, -1.22 + dz], [-.62 + dx + w, .78, -1.22 + dz], .026, H(f), 0, 7); N.stab([-.62 + dx + w, .78, -1.22 + dz], [-.62 + dx + w * 1.2, .90, -1.22 + dz], .009, H('#5b3b22'), 3, 5); }
    if (z % 3 === 0) { N.quader(-2.75, -2.33, 0, .26, 1.02, 1.36, H('#b98f5c'), 0); N.quader(-2.66, -2.40, .26, .43, 1.08, 1.33, H('#a77f4f'), 0); N.quader(-2.56, -2.52, .0, .262, 1.018, 1.362, H('#d9c49a'), 0); } N.quader(-1.25, -.42, 0, .022, -.47, .47, H('#4a3d31'), 0); }
  // Leuchten
  const lampen = [[-1.75, D1 - .30, 0], stiege ? [-L + 1.05, D2 - .42, 0] : [-L + .9, D1 - .30, 0]]; for (const [x, y] of lampen) { N.kugel([x, y, 0], .125, H('#fff1d6'), 4); N.stab([x, y + .12, 0], [x, y > D1 ? D2 : D1, 0], .012, H('#b08d3e'), 6); N.stab([x, (y > D1 ? D2 : D1) - .03, 0], [x, y > D1 ? D2 : D1, 0], .06, H('#b08d3e'), 6, 10); }
  uni.uLa.value.set(...lampen[0]); uni.uLb.value.set(...lampen[1]); uni.uMass.value.set(L, B, X2, stiege ? 1 : 0); uni.uSockel.value = H(so); uni.uMuster.value = z % 3;
  g.add(new THREE.Mesh(N.geo(), uni.mat)); return g;
}

/** oeffne(x, z, h) und zurueck() ändern das Spielfeld im Kern; ladenTon spielt das Türgeräusch */
export function flur({ belegt = () => false, scene, U, volk, groundAt, walk, block, W, Hh, feld, setzeHoehe, setzeBlock, ton }) {
  const TUER = volk.tueren, mk = {}, uni = { uLa: { value: new THREE.Vector3() }, uLb: { value: new THREE.Vector3() }, uMass: { value: new THREE.Vector4() }, uSockel: { value: new THREE.Color() }, uMuster: { value: 0 }, uOffen: { value: 0 } };
  uni.mat = new THREE.MeshBasicMaterial({ vertexColors: true }); uni.mat.onBeforeCompile = s => { Object.assign(s.uniforms, uni, { uNight: U.uNight }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float art;varying float vA;varying vec3 vL,vNn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=art;vL=position;vNn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vA;varying vec3 vL,vNn;uniform vec3 uLa,uLb,uSockel;uniform vec4 uMass;uniform float uMuster,uOffen,uNight;
float hz(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
vec3 lampe(vec3 L,vec3 n,vec3 v,float gl,vec3 c){ vec3 d=L-vL; float r=length(d); d/=r; vec3 h=normalize(d+v); return (c*max(dot(n,d)*.85+.15,0.)+gl*pow(max(dot(n,h),0.),60.)*.5)*vec3(1.,.80,.55)*1.5/(r*r*.55+.55); }`)
      .replace('vec3 outgoingLight = reflectedLight.indirectDiffuse;', `float a=floor(vA+.5),gl=.05; vec3 n=normalize(vNn),c=diffuseColor.rgb,v=normalize(cameraPosition-vWl); float px=length(fwidth(vL.xz));
  if(a==1.){ // Zementplatten mit Fries
    vec2 p=vec2(vL.x,vL.z); float r=uMass.y-abs(p.y),fr=step(.30,r); vec2 q=p/.20,i=floor(q),f=fract(q); vec3 A=vec3(.62,.56,.44),D=vec3(.085,.09,.10),Ro=vec3(.36,.13,.085); float t=mod(i.x+i.y,2.);
    if(uMuster<.5)c=mix(A,D,t); else if(uMuster<1.5){ vec2 k=abs(f-.5); float m=step(k.x+k.y,.30); c=mix(A,mix(D,Ro,t),m); } else { vec2 k=abs(fract(q*.5)-.5); c=mix(mix(A,Ro,step(k.x+k.y,.42)),D,step(k.x+k.y,.17)); }
    vec3 b=abs(r-.24)<.03?D:r<.05?D:Ro*.9+.02; c=mix(b,c,fr); float w=clamp(px/.20*1.5,.012,.5); vec2 g=min(f,1.-f); c*=mix(1.,.55,(1.-smoothstep(w*.6,w,min(g.x,g.y)))*(1.-smoothstep(.02,.08,px))); c*=.86+.22*hz(i)+.12*(nz(p*6.)-.5); c=mix(c,c*vec3(.72,.70,.66),smoothstep(.75,.0,abs(p.y))*.35*nz(p*2.3)); gl=.55; }
  else if(a==2.){ float y=vL.y-(uMass.w>.5&&vL.x<-5.29?1.4:0.),u=abs(n.x)>.5?vL.z:vL.x; float s=uMass.w>.5&&vL.x<uMass.z?1.15+clamp((-3.1-vL.x)/2.2,0.,1.)*1.4*step(0.,vL.z)*step(-5.29,vL.x):1.15; float so=step(y,s); c=mix(c*(.94+.10*nz(vec2(u,y)*3.)),uSockel*(.92+.12*nz(vec2(u*2.,y*9.))),so); if(abs(y-s)<.022)c=vec3(.10,.075,.05); if(y>0.&&y<.12)c=vec3(.13,.10,.075); c*=1.-.28*smoothstep(.45,.12,y)*nz(vec2(u*5.,y*3.)); gl=so*.30; }
  else if(a==3.){ float g=nz(vec2(dot(vL,vec3(9.,1.2,9.)),vL.y*1.3)*vec2(3.,1.)); c*=.72+.5*g; gl=.35; }
  else if(a==6.)gl=.9;
  float tag=(1.-uNight); vec3 d=vec3(.1,1.1,0.)-vL; float r=length(d); d/=r; vec3 licht=lampe(uLa,n,v,gl,c)+lampe(uLb,n,v,gl,c);
  licht+=(c*max(dot(n,d),0.)+gl*.25*pow(max(dot(reflect(-v,n),d),0.),14.))*max(d.x,0.)*vec3(.95,1.,1.08)*5.2*tag*uOffen/(r*r+1.1);
  float ao=1.; { vec3 k=vec3(min(-vL.x-.28,vL.x+uMass.x),vL.y,uMass.y-abs(vL.z)); k=max(k,0.); vec3 m=1.-abs(n); ao=mix(1.,.62+.38*smoothstep(0.,.5,k.x),m.x)*mix(1.,.62+.38*smoothstep(0.,.5,k.z),m.z)*mix(1.,.60+.40*smoothstep(0.,.45,k.y),m.y); }
  licht+=c*mix(vec3(.17,.135,.10),vec3(.21,.20,.19),tag*.6)*(.8+.2*n.y); vec3 outgoingLight=licht*ao;
  if(a==4.)outgoingLight=vec3(1.9,1.45,.95)*(.75+.35*max(dot(n,v),0.)); if(a==5.)outgoingLight=mix(vec3(.05,.07,.12),vec3(1.25,1.32,1.4),tag)*(.80+.2*nz(vL.zy*vec2(40.,40.)));`)
      .replace('uniform vec3 uLa', 'varying vec3 vWl;uniform vec3 uLa'); s.vertexShader = s.vertexShader.replace('varying float vA;', 'varying float vA;varying vec3 vWl;').replace('vA=art;', 'vA=art;vWl=position;');
    // Blickrichtung im örtlichen System des Flurs
    s.uniforms.uAuge = uni.uAuge; s.fragmentShader = s.fragmentShader.replace('uniform vec3 uLa', 'uniform vec3 uAuge,uLa').replace('normalize(cameraPosition-vWl)', 'normalize(uAuge-vL)'); }; uni.uAuge = { value: new THREE.Vector3() };

  // Türblatt vom Rahmen trennen. Rückseite des Blatts: gespiegelt und flach
  const teile = art => mk[art] ||= (() => { const g = volk.tuerG['tuer_' + art], ix = g.index, p = g.attributes.position, h = HOCH[art] + (art === 1 ? .05 : .035), T = [[], []], n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { const v = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k), blatt = v.every(k => Math.abs(p.getZ(k)) < .532 && p.getY(k) > -.01 && (p.getY(k) < h || !art) && p.getX(k) > -.01 && p.getX(k) < .125) && !v.every(k => p.getY(k) < .06 && p.getX(k) < .125 && Math.abs(p.getZ(k)) > .4) && !(art < 1 && (v.every(k => p.getY(k) > 1.975) || v.some(k => p.getY(k) > 2.01))); T[blatt && !(v.every(k => Math.abs(p.getZ(k)) > .525) && v.some(k => p.getX(k) > .07)) ? 0 : 1].push(...v); }
    const a = Object.keys(g.attributes), gr = a.map(k => g.attributes[k].itemSize), ab = []; gr.reduce((o, s, i) => (ab[i] = o, o + s), 0); const ip = ab[a.indexOf('position')], no = ab[a.indexOf('normal')], lies = i => a.flatMap((k, j) => { const q = g.attributes[k]; return [q.getX, q.getY, q.getZ, q.getW].slice(0, gr[j]).map(f => f.call(q, i)); });
    const form = (V, um) => { const o = new THREE.BufferGeometry(); a.forEach((k, j) => { const s = gr[j], A = new Float32Array(V.length * s); V.forEach((v, i) => { for (let c = 0; c < s; c++) A[i * s + c] = v[ab[j] + c] - (c === 2 && k === 'position' ? um : 0); }); o.setAttribute(k, new THREE.BufferAttribute(A, s)); }); return o; };
    const B_ = T[0].map(lies), fluegel = [[], []], W2 = ZWEI[art], e0 = W2 ?? 0; // zweiflüglige Türen werden in der Mitte geteilt
    for (let i = 0; i < B_.length; i += 3) { const D = B_.slice(i, i + 3); if (W2 === undefined) { fluegel[0].push(...D); continue; } for (const s of [0, 1]) { const in_ = v => (s ? 1 : -1) * (v[ip + 2] - e0), P = []; for (let k = 0; k < 3; k++) { const u = D[k], v = D[(k + 1) % 3], x = in_(u), y = in_(v); if (x >= 0) P.push(u); if (x >= 0 !== y >= 0) { const t = x / (x - y); P.push(u.map((q, j) => q + (v[j] - q) * t)); } } for (let k = 1; k + 1 < P.length; k++) fluegel[s].push(P[0], P[k], P[k + 1]); } }
    return [...fluegel.map((V, i) => { if (!V.length) return null; const n = V.length, um = i || FALLE[art][3] > 0 ? .53 : -.53; for (let k = 0; k < n; k += 3) for (const q of [2, 1, 0]) { const v = V[k + q].slice(); v[ip] *= -.5; v[no] *= -1; V.push(v); } // Rückseite: gespiegelt und flach
      const m = V.find(v => Math.abs(v[ip] - .045) < .006 && v[ip + 1] > .01) || V[0], h_ = art === 1 ? 1.9 : Math.min(HOCH[art], 2.2), rand = (z, s) => { const q = (x, y) => { const v = m.slice(); v[ip] = x; v[ip + 1] = y; v[ip + 2] = z; v[no] = v[no + 1] = 0; v[no + 2] = s; return v; }, A = [q(-.022, .01), q(.045, .01), q(.045, h_), q(-.022, h_)]; V.push(...(s > 0 ? [A[0], A[1], A[2], A[0], A[2], A[3]] : [A[2], A[1], A[0], A[3], A[2], A[0]])); }; // Türkanten
      const [z0, z1] = W2 === undefined ? [-.529, .529] : i ? [e0 + .001, .529] : [-.529, e0 - .001]; rand(z0, -1); rand(z1, 1); return form(V, um); }), form(T[1].map(lies), 0)]; })();
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), da = {}; let z = null; // z: die offene Türe
  const ort = (q, x, zz) => { const c = Math.cos(q[3]), s = Math.sin(q[3]); return [q[0] + c * x + s * zz, q[2] - s * x + c * zz]; }, lokal = (q, x, zz) => { const c = Math.cos(q[3]), s = Math.sin(q[3]), dx = x - q[0], dz = zz - q[2]; return [c * dx - s * dz, s * dx + c * dz]; };
  const zelle = (x, zz) => Math.floor((Hh / 2 - zz) * 2) * W * 2 + Math.floor((x + W / 2) * 2);
  function platz(q) { const p = q.platz; if (p) return p; const pass = L => { for (let x = -.6; x > -L - .25; x -= .4) for (let k = -B - .1; k <= B + .11; k += .4) { const o = ort(q, x, k); if (!(block[zelle(...o)] > 230) || belegt(...o)) return false; } return true; }; return q.platz = pass(6.7) ? { L: 6.7, stiege: true } : pass(4.3) ? { L: 4.3, stiege: false } : { L: 0 }; }

  function auf(q) {
    if (z) raeume(); const { L, stiege } = platz(q); if (!L) return false; const g = baue(q, stiege, L, uni); g.position.set(q[0], q[1], q[2]); g.rotation.y = q[3]; g.updateMatrixWorld(true); scene.add(g);
    const alt = { b: new Map(), w: new Map() }; for (let x = -L - 1.4; x < .75; x += .2) for (let k = -B - 1.4; k < B + 1.41; k += .2) { const [X, Z] = ort(q, x, k), i = zelle(X, Z), [lx, lz] = (() => { const u = (Math.floor((X + W / 2) * 2) + .5) / 2 - W / 2, v = Hh / 2 - (Math.floor((Hh / 2 - Z) * 2) + .5) / 2; return lokal(q, u, v); })();
      if (!alt.b.has(i) && lx > -L - .3 && (lx < -.35 ? Math.abs(lz) < B + .3 : lx < .6 && Math.abs(lz) < .95) && block[i] > 200) { alt.b.set(i, block[i]); block[i] = 0; setzeBlock(i, 0); }
      const iu = Math.floor(X + W / 2), jv = Math.floor(Hh / 2 - Z), j = jv * W + iu, [mx, mz] = lokal(q, iu + .5 - W / 2, Hh / 2 - jv - .5); if (!alt.w.has(j) && mx > -L - 1.2 && Math.abs(mz) < B + 1.2 && (mx < -.05 || (!walk[j] && mx < .5))) { alt.w.set(j, walk[j]); walk[j] = Math.round((q[1] + 10) * 100); setzeHoehe(j, walk[j]); } }
    alt.f = new Map(); if (feld.da()) for (let x = -1.2; x < 1.55; x += .1) for (let k = x < .75 ? -1.05 : -.55; k < (x < .75 ? 1.06 : .56); k += .1) { const [X, Z] = ort(q, x, k), n = Math.floor((Hh / 2 - Z) * 4) * W * 4 + Math.floor((X + W / 2) * 4); if (!alt.f.has(n)) { alt.f.set(n, feld.lies(n)); feld.setze(n, 0); } } // die Wand liegt oft knapp vor dem 50-cm-Feld, und vor der Tür bleibt ein Gang frei, auch wenn dort Stühle oder ein Sockel stehen
    const art = q[4]; if (!da[art]) { da[art] = teile(art).map(g => g && volk.neuerSchwarm(g)); }
    z = { q, L, stiege, g, alt, w: 0, soll: 1, warte: .24, art, drin: false }; volk.offen.p = q; volk.neuZeichnen(); U.uTor.value.set(q[0], q[2], Math.cos(q[3]), Math.sin(q[3])); U.uTorB.value.set(q[1], HOCH[art], L, B); return true;
  }
  function raeume() { if (!z) return; for (const [i, v] of z.alt.b) { block[i] = v; setzeBlock(i, v); } for (const [n, v] of z.alt.f) feld.setze(n, v); for (const [i, v] of z.alt.w) { walk[i] = v; setzeHoehe(i, v, true); } scene.remove(z.g); z.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== uni.mat) { o.material.map?.dispose(); o.material.dispose(); } } }); z = null; volk.offen.p = null; volk.neuZeichnen(); U.uTorB.value.set(0, 0, 0, 0); }

  const hoehe = (lx, lz) => !z?.stiege || lx > TR.x ? 0 : lx < TE ? TH : lz > TR.z - .02 ? klemm(0, 1, (TR.x - lx) / (TR.x - TE)) * TH : 0;
  return {
    get offen() { return z; }, HOCH, platz, auf, raeume,
    /** Die Türe vor der Figur und was man damit tun kann */
    nah(p, blick) { if (z) { const [lx, lz] = lokal(z.q, p.x, p.z); if (Math.abs(lz) < B && lx < 1.8 && lx > -2.1 && Math.abs(p.y - 1.7 - z.q[1]) < .9) return { q: z.q, was: z.soll ? 'Türe schliessen' : 'Türe öffnen' }; if (lx < 0 && lx > -z.L) return null; }
      let b = 1.75, r = null; for (const q of TUER) { const dx = q[0] - p.x, dz = q[2] - p.z, d = Math.hypot(dx, dz); if (d < b && Math.abs(p.y - 1.7 - q[1]) < .75 && lokal(q, p.x, p.z)[0] > .1 && (dx * blick.x + dz * blick.z) / (d || 1) > -.2) { b = d; r = q; } } return r && { q: r, was: 'Türe öffnen' }; },
    /** öffnen oder schliessen. Gibt 'zu' zurück, wenn hinter der Türe kein Platz für einen Flur ist */
    tun(q) { if (z?.q === q) { z.soll = z.soll ? 0 : 1; z.warte = .2; ton(z.soll ? 'tuer_auf' : 'tuer_zu', q, z.soll ? .15 : .55); return 'ok'; } if (!auf(q)) { ton('tuer_riegel', q, .1); return 'zu'; } ton('tuer_auf', q, .15); return 'ok'; },
    /** Ort der Türfalle in der Welt, w: wie weit offen, innen: Griff auf der Hausseite */
    falle(q, w = z?.q === q ? z.w : 0, innen = false) { const [x, y, zz, an] = FALLE[q[4]], a = w * WEIT * an, c = Math.cos(a), s = Math.sin(a), X = innen ? -x * .5 : x, Z = zz - .53 * an, [wx, wz] = ort(q, c * X + s * Z, -s * X + c * Z + .53 * an); return [wx, q[1] + y, wz]; }, ort, lokal,
    /** Figur im Flur halten: f ist die Figur im Spielkern [x, y, z, vx, vy, vz] */
    halte(f) { if (!z) return; const q = z.q; let [lx, lz] = lokal(q, f[0], f[2]); const v = z.vor ?? lx, y = f[1] - q[1]; if (lx > .95 || lx < -z.L - 1 || Math.abs(lz) > B + 1 || y > 4 || y < -1.2) { z.vor = lx; z.drin = false; return; } const x0 = lx, z0 = lz, zu = z.w < (z.hand ? .34 : .62);
      if (lx > -WAND - FREI) { if (v >= .34 && (Math.abs(lz) > .36 || zu)) { if (!zu && lx < .34 && Math.abs(lz) < .9) lz -= Math.sign(lz) * .022; /* wer neben die offene Türe läuft, rutscht am Rahmen entlang hinein */ lx = Math.max(lx, .34); } else if (zu && v < -WAND) lx = Math.min(lx, -WAND - FREI); else if (lx < .34) { const e = .24 + klemm(0, .4, (-WAND - .2 - lx) * 4); lz = klemm(-e, e, lz); } }
      if (lx <= -WAND - FREI + .001) { lz = klemm(-B + FREI, B - FREI, lz); lx = Math.max(lx, -z.L + FREI);
        if (lz < -B + .56 && lx > -2.1 && lx < -.6) lz = -B + .56; // Briefkästen
        if (z.stiege) { const vz = z.vz ?? lz; if (lx < TR.x + .3 && lx > TE - .02) { if (vz >= TR.z) lz = Math.max(lz, TR.z + .32); else lz = Math.min(lz, TR.z - .28); } if (vz < TR.z && y < TH - .5) lx = Math.max(lx, TE + FREI); else if (lx < TE + .3 && lz < TR.z + .3 && y > TH - .4) lx = Math.min(lx, TE - .3); } }
      if (lx !== x0 || lz !== z0) { const [X, Z] = ort(q, lx, lz); f[0] = X; f[2] = Z; } z.vor = lx; z.vz = lz; z.drin = lx < 0; if (z.drin && lx < -.3) { const h = q[1] + hoehe(lx, lz); if (f[1] < h || (f[4] <= 0 && f[1] < h + .3)) { f[1] = h; if (f[4] < 0) f[4] = 0; } } },
    /** Boden mit Treppe, sonst null */
    boden(x, zz) { if (!z) return null; const [lx, lz] = lokal(z.q, x, zz); return lx < -.3 && lx > -z.L && Math.abs(lz) < B ? z.q[1] + hoehe(lx, lz) : null; },
    innen(x, zz) { if (!z) return false; const [lx, lz] = lokal(z.q, x, zz); return lx < -.05 && lx > -z.L - .5 && Math.abs(lz) < B + .5; },
    eng() { return z?.drin ? { weit: z.hand ? 2.7 : 0, frei: (x, zz, y) => { const [lx, lz] = lokal(z.q, x, zz), h = y - z.q[1]; if (lx > -WAND - .14) return z.vor > -1.25 && z.w > (z.hand ? .3 : .7) && (Math.abs(lz) < .42 && h < HOCH[z.art] - .12 || lx > .2 && Math.abs(lz) < .3 + lx); if (z.stiege && lx < TR.x + .15 && lx > TE - .1 && (lz > TR.z - .1) !== ((z.vz ?? 0) > TR.z) && h < hoehe(lx, TR.z + .1) + 1.15) return false; return lx > -z.L + .14 && Math.abs(lz) < B - .14 && h < (z.stiege && lx < TR.x - .2 ? D2 : D1) - .14; } } : null; },
    step(dt, p, cam) { if (!z) return; if (z.warte > 0) z.warte -= dt; else if (!z.hand) z.w += (z.soll - z.w) * Math.min(1, dt * (z.soll ? 5 : 7)); if (Math.abs(z.w - z.soll) < .004) z.w = z.soll; uni.uOffen.value = z.w; const q = z.q, [lx, lz] = lokal(q, p.x, p.z), weit = Math.hypot(lx, lz); if (!z.drin && z.soll && weit > 5.5) { z.soll = 0; ton('tuer_zu', q, .3); } if (!z.drin && !z.soll && z.w < .01) return raeume(); if (weit > 40) return raeume();
      { const [cx, cz] = lokal(q, cam.position.x, cam.position.z); uni.uAuge.value.set(cx, cam.position.y - q[1], cz); } z.g.traverse(o => { if (o.userData.papier) o.material.color.setScalar(.62); });
      M.compose(new THREE.Vector3(q[0], q[1], q[2]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), q[3]), new THREE.Vector3(1, 1, 1)); const f = volk.tuerF[q[5]]; const [A_, B_, R_] = da[z.art], an = FALLE[z.art][3], zwei = klemm(0, 1, (z.w - .18) / .82); R_.setze(M, f); A_.setze(M1.copy(M).multiply(M2.makeRotationY(z.w * WEIT * an).setPosition(0, 0, .53 * an)), f); B_?.setze(M1.copy(M).multiply(M2.makeRotationY(zwei * WEIT).setPosition(0, 0, .53)), f); for (const l of Object.values(da)) for (const s of l) s?.fertig(); }
  };
}
