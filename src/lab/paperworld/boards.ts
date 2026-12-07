/**
 * boards.ts — T1 review boards of the paper-world LIBRARIES (not a scene, not an episode). Rendered by
 * PaperLabFixture with input prop fixture "PRINT" | "RECIPES" (check_and_render --stage lab-stills --lab paperworld
 * --sweep docs/style_lab/paperworld/sweeps/<board>.json): frame N = page N, so one cloud job renders every page.
 *   PRINT   (MASTER_PLAN phase 3): every motif of config/paper_motifs.json printed on a paper card, 6 per page,
 *           seen straight on at scale 1 — the detail / flatness / seam board the user approves.
 *   RECIPES (phase 4): every recipe of config/paper_recipes.json on a paper plinth, 4 per page, oblique 30 deg,
 *           normalised to its cell — the asset catalogue the user approves.
 * Fixture data (layout numbers) lives here; colours come from the Style Pack.
 */
import * as THREE from "three";
import { createPaperKit, createPaperLights, labelCard, roundRect, type PaperLook } from "../../core/paperWorld";
import { PAL } from "../../core/paperStylePack";
import { MOTIFS, printFace } from "../../core/paperPrint";
import { RECIPES, buildRecipe, type RegionPal } from "../../core/paperRecipe";
import { DRESS } from "../../core/paperDressing";
import { PAPER_MAP } from "../../core/paperMap";
import type { World } from "./PaperLab";

export const BOARD_KINDS = ["PRINT", "RECIPES"] as const;
export type BoardKind = (typeof BOARD_KINDS)[number];
export const PRINT_PER_PAGE = 6, RECIPES_PER_PAGE = 4;
export function boardPages(kind: BoardKind): number {
  const n = kind === "PRINT" ? Object.keys(MOTIFS.motifs).length : Object.keys(RECIPES.recipes).length;
  return Math.ceil(n / (kind === "PRINT" ? PRINT_PER_PAGE : RECIPES_PER_PAGE));
}

/** The palette a recipe is SEEN with in the world: the first map region whose dressing builds it (houses / flora),
 * else the map region named by the recipe, else none ("region:" roles fall back to plain stock). A board without it
 * judges a cream roof that never appears in a shot. */
export function boardRegion(id: string): RegionPal {
  const lists: Record<string, string[]> = {};
  for (const t of [DRESS.map.houses, DRESS.map.flora] as Record<string, string[]>[]) for (const [k, l] of Object.entries(t)) lists[k] = [...(lists[k] ?? []), ...l];
  const rid = PAPER_MAP.regions.find((r) => lists[r.id]?.includes(id))?.id ?? (lists.default?.includes(id) ? PAPER_MAP.regions[0]?.id : RECIPES.recipes[id]?.region);
  return { ...(PAPER_MAP.regions.find((r) => r.id === rid)?.palette ?? {}) };
}

export function createBoardWorld(look: PaperLook, kind: BoardKind): World {
  const kit = createPaperKit(look);
  const root = new THREE.Group();
  const lights = createPaperLights(look);
  root.add(lights.group);
  // a paper table under every page (no void at any camera)
  const table = new THREE.Mesh(new THREE.BoxGeometry(60, 0.2, 60), kit.face(PAL.paper.stock_fold));
  table.position.y = -0.1;
  table.receiveShadow = true;
  root.add(table);
  const pages: THREE.Group[] = [];
  const ids = kind === "PRINT" ? Object.keys(MOTIFS.motifs) : Object.keys(RECIPES.recipes);
  const per = kind === "PRINT" ? PRINT_PER_PAGE : RECIPES_PER_PAGE;
  for (let p = 0; p * per < ids.length; p++) {
    const page = new THREE.Group();
    page.name = `board:${kind}:${p}`;
    ids.slice(p * per, p * per + per).forEach((id, i) => {
      const cell = new THREE.Group();
      if (kind === "PRINT") {
        // 2 x 3 cards, 1.5 m square (a 0.5 m tile repeats 3 x: seams visible if any), label under
        const col = i % 2, row = Math.floor(i / 2);
        cell.position.set((col - 0.5) * 1.75, 0, (row - 1) * 2.05);
        const card = kit.extrude(roundRect(1.5, 1.5, 0.02, 0, -0.75), 0.02, PAL.paper.card);
        (card.material as THREE.Material[])[0] = printFace(kit, id, { tile_m: 0.5, px: 1024 });
        card.rotation.x = -Math.PI / 2;
        card.position.y = 0.012;
        cell.add(card);
        const lab = labelCard(kit, MOTIFS.motifs[id].region.toUpperCase(), id.replace(/_/g, " "), 1.5, 0.3);
        lab.rotation.x = -Math.PI / 2;
        lab.position.set(0, 0.02, 0.95);
        cell.add(lab);
      } else {
        const col = i % 2, row = Math.floor(i / 2);
        cell.position.set((col - 0.5) * 2.7, 0, (row - 0.5) * 3.4);
        const plinth = kit.extrude(roundRect(2.4, 2.4, 0.06, 0, -1.2), 0.06, PAL.paper.card);
        plinth.rotation.x = -Math.PI / 2;
        plinth.position.y = 0.03;
        cell.add(plinth);
        const m = buildRecipe(kit, id, { seed: 3, region: boardRegion(id) });
        const size = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
        m.scale.setScalar(1.9 / Math.max(size.x, size.z, size.y * 1.15));   // tall models stay low: the back row's label reads
        m.position.y = 0.06;
        cell.add(m);
        const lab = labelCard(kit, RECIPES.recipes[id].kind.toUpperCase(), id.replace(/_/g, " "), 2.2, 0.38);
        lab.position.set(0, 0.22, 1.35);
        lab.rotation.x = -0.35;
        cell.add(lab);
      }
      page.add(cell);
    });
    pages.push(page);
    root.add(page);
  }
  return {
    root,
    update: (frame, cam) => {
      const n = Math.min(pages.length - 1, Math.max(0, Math.floor(frame)));
      pages.forEach((g, i) => (g.visible = i === n));
      if (kind === "PRINT") {
        cam.fov = 30;
        cam.position.set(0, 13.6, 0.4);
        cam.lookAt(0, 0, 0.35);
      } else {
        cam.fov = 30;
        cam.position.set(0, 12.6, 18.4);
        cam.lookAt(0, 0.7, 0.3);
      }
      cam.updateProjectionMatrix();
      lights.set(new THREE.Vector3(0, 0, 0), false);
      // everything in focus: a board judges the asset, not the lens
      return { focus: cam.position.distanceTo(new THREE.Vector3(0, 0, 0)), flash: 0, night: false };
    },
    dispose: () => kit.dispose(),
  };
}
