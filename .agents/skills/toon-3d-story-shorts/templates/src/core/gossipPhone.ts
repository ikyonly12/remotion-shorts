// Gossip Chat Phone Rig (v3.3, L041).
// Standalone 3D smartphone on a wooden dock showing the RT-group chat —
// the telephone-game mutation made visible in ONE frame: "Pak RT beli
// MOBIL!" struck through in red, "PAK RT MENANG LOTRE!" highlighted below.
// Built for `macroInsertShot`: the screen is a real 3D object, so a close
// macro can fill 40-80% of frame height with it (L024). A 2D-welded phone
// on an actor card can NEVER do this — the card is ~200u tall and the phone
// prop ~26u, so any macro aimed at the actor's chest fills the frame with
// the actor instead (gosip S9 R1: extreme close-up of Pak Udin's face, no
// phone anywhere in frame). Rule: macros target standalone 3D props, never
// an actor body point.
import * as THREE from "three";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { ctex } from "./paint";

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeChatScreenTex(key: string): THREE.CanvasTexture {
  return ctex(`gossip_chat_${key}`, 512, 896, (g) => {
    const W = 512;
    const H = 896;
    // WhatsApp-style chat background.
    g.fillStyle = "#ece5dd";
    g.fillRect(0, 0, W, H);
    // Header bar.
    g.fillStyle = "#075e54";
    g.fillRect(0, 0, W, 108);
    g.fillStyle = "#ffffff";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.font = "900 40px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("GRUP RT 05", 28, 46);
    g.font = "700 26px 'Inter', 'Segoe UI', sans-serif";
    g.fillStyle = "#cfe8d8";
    g.fillText("Bu Siti, Pak Udin + 8 lagi", 28, 84);

    const bubble = (x: number, y: number, w: number, h: number, col: string) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    };
    // Bubble 1 — gossip v1 (sarung baru).
    bubble(24, 140, 420, 108, "#ffffff");
    g.fillStyle = "#c63d28";
    g.font = "800 26px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("Bu Siti", 44, 168);
    g.fillStyle = "#1f242c";
    g.font = "700 30px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("Pak RT beli sarung baru!", 44, 208);
    // Bubble 2 — gossip v2 (mobil), STRUCK THROUGH in red.
    bubble(24, 272, 420, 132, "#ffffff");
    g.fillStyle = "#c63d28";
    g.font = "800 26px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("Pak Udin", 44, 300);
    g.fillStyle = "#1f242c";
    g.font = "700 30px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("Pak RT beli MOBIL!", 44, 340);
    g.strokeStyle = "#d42a1e";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(40, 342);
    g.lineTo(400, 322);
    g.stroke();
    g.fillStyle = "#d42a1e";
    g.font = "800 26px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("SALAH!", 44, 382);
    // Bubble 3 — gossip v3 (lotre), highlighted amber.
    bubble(24, 432, 464, 190, "#dcf8c6");
    g.fillStyle = "#075e54";
    g.font = "800 26px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("Pak Udin", 44, 462);
    g.fillStyle = "#7a2e16";
    g.font = "900 44px 'Inter', 'Segoe UI', sans-serif";
    g.fillText("PAK RT MENANG", 44, 522);
    g.fillText("LOTRE!", 44, 576);
    // Caption under the mutation.
    g.fillStyle = "#5a5148";
    g.font = "700 26px 'Inter', 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.fillText("diulang 3x — makin terasa benar", W / 2, 672);
    // Input bar.
    g.fillStyle = "#ffffff";
    g.fillRect(24, 760, 360, 76);
    g.fillStyle = "#8a8a8a";
    g.font = "700 28px 'Inter', 'Segoe UI', sans-serif";
    g.textAlign = "left";
    g.fillText("Ketik pesan...", 52, 798);
    g.fillStyle = "#075e54";
    g.beginPath();
    g.arc(440, 798, 34, 0, Math.PI * 2);
    g.fill();
  });
}

/**
 * Sculpted 3D smartphone on a grounded wooden dock (same pattern as
 * `createWrappedPhoneDisplayRig` in wrappedProps.ts). The group origin is
 * the dock base (minY = 0) — place the group on a stool/table top, never
 * floating. Screen centre sits ~0.255 m above the group origin; the
 * screen faces +z (rotate the group so it faces the macro camera).
 */
export function createGossipChatPhoneRig(opts: { key: string }): { group: THREE.Group } {
  const { key } = opts;
  const group = new THREE.Group();
  group.name = `gossip_phone_${key}`;

  const frameMat = makePBRMat({ key: `gp_fr_${key}`, color: "#232830", roughness: 0.32, metalness: 0.72 });
  const woodMat = makePBRMat({ key: `gp_wd_${key}`, color: "#754f30", roughness: 0.82 });

  // Grounded carved wooden desk dock (base minY = 0).
  const dockShape = roundedRectShape(0.28, 0.16, 0.025);
  const dockGeo = new THREE.ExtrudeGeometry(dockShape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  dockGeo.rotateX(-Math.PI / 2);
  const dock = new THREE.Mesh(dockGeo, woodMat);
  dock.position.set(0, 0.008, 0);
  dock.castShadow = dock.receiveShadow = true;
  group.add(dock);

  // Sculpted beveled phone chassis leaning in the dock groove.
  const phonePivot = new THREE.Group();
  phonePivot.position.set(0, 0.255, -0.01);
  phonePivot.rotation.x = -0.14;
  group.add(phonePivot);

  const pw = 0.24;
  const ph = 0.44;
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(pw, ph, 0.026), {
    depth: 0.02,
    bevelEnabled: true,
    bevelSize: 0.005,
    bevelThickness: 0.005,
    bevelSegments: 3,
  });
  bodyGeo.translate(0, 0, -0.01);
  const body = new THREE.Mesh(bodyGeo, frameMat);
  body.castShadow = body.receiveShadow = true;
  phonePivot.add(body);

  // Chat screen (emissive-look basic material so the text stays readable).
  const screenMat = new THREE.MeshBasicMaterial({ map: makeChatScreenTex(key) });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.022, ph - 0.032), screenMat);
  screen.position.set(0, 0, 0.0165);
  screen.layers.set(NOINK);
  phonePivot.add(screen);

  // Top selfie camera punch-hole.
  const camDot = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: "#0b0e12" }));
  camDot.position.set(0, ph / 2 - 0.032, 0.0175);
  camDot.layers.set(NOINK);
  phonePivot.add(camDot);

  group.userData.collider = { role: "hero_prop", kind: "gossip_chat_phone" };
  return { group };
}
