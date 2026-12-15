// Варианты главного героя impossibledays
import * as THREE from './three.js';
import { mesh, shade } from './rig.js';

function star(color) { return x => { x.translate(128, 132); x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 46 : 112, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = color; x.fill(); }; }
function bolt(color) { return x => { x.beginPath(); [[150, 10], [60, 140], [120, 140], [96, 246], [196, 100], [134, 100], [170, 10]].forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = color; x.fill(); x.lineWidth = 10; x.strokeStyle = '#1c1538'; x.stroke(); }; }

export const CAST = {
  // A — ZERO 3D: продолжение бренда (тёмная голова, фиолетовое худи, завиток)
  A: { name: 'ZERO', skin: '#2b2233', ink: '#0d0915', iris: '#6a3df0', top: '#7a3cf0', pants: '#262a40', shoes: '#ff4b4b', sole: '#fff', strings: '#fff', logo: star('#ffffff'),
    hat(head, R) { // завиток
      const c = new THREE.CatmullRomCurve3([[0, R * .96, 0], [0, R * 1.18, .02], [.07, R * 1.3, 0], [.14, R * 1.22, 0], [.1, R * 1.12, 0], [.04, R * 1.18, 0]].map(p => new THREE.Vector3(...p)));
      head.add(mesh(new THREE.TubeGeometry(c, 40, .028, 10), '#2b2233', .016)); } },
  // B — NOVA: светлая голова (читается на любом фоне), оранжевая шапка с помпоном — узнаваемый силуэт
  B: { name: 'NOVA', faceDY: 34, skin: '#fff4ea', iris: '#4a2fb8', top: '#7a3cf0', pants: '#2c3350', shoes: '#ffb21e', sole: '#fff', strings: '#fff', logo: star('#ffffff'),
    hat(head, R) {
      const cap = mesh(new THREE.SphereGeometry(R * 1.04, 48, 24, 0, Math.PI * 2, 0, 1.05), '#ff7a1a', .026); cap.rotation.x = -.18; cap.position.y = .02; head.add(cap);
      const cuff = mesh(new THREE.TorusGeometry(R * .9, .055, 16, 48), '#ff9a3c', .02); cuff.rotation.x = Math.PI / 2 - .18; cuff.position.set(0, R * .5, .0); head.add(cuff);
      const pom = mesh(new THREE.IcosahedronGeometry(.1, 2), '#fff0d8', .02); pom.position.set(0, R * 1.08, -.06); head.add(pom); } },
  // C — BLIP: мятная кожа (уникально в ленте), три пряди-шипа, оранжевое худи с молнией
  C: { name: 'BLIP', skin: '#bff3dc', iris: '#2b6a5a', top: '#ff7a2f', pants: '#2b2f45', shoes: '#4fd1ff', sole: '#fff', strings: '#fff', logo: bolt('#ffe14a'),
    hat(head, R) {
      [[-.13, .25], [0, 0], [.13, -.25]].forEach(([x, z]) => { const sp = mesh(new THREE.ConeGeometry(.07, .2, 16), '#2b6a5a', .016); sp.position.set(x, R * .97, -.02); sp.rotation.z = z; head.add(sp); }); } },
};
