// The tale registry: one data file per tale (T-C). A tale is played by createTaleWorld (src/core/paperTale.ts);
// journeys name it as tale.fixture "tale:<id>". Add a tale = add its folder + one line here. Each tale carries its
// own world (palette, pieces, biomes); registerTaleWorld lends it to the engine docs at load.
import type { TaleDoc } from "../../../core/paperTale";
import { registerTaleWorld } from "../../../core/paperTaleOwn";
import malin from "./malin_kundang/tale.json";
import sawerigading from "./sawerigading/tale.json";
import timun_mas from "./timun_mas/tale.json";
import studio_kirana from "./studio_kirana/tale.json";

export const TALES: Record<string, TaleDoc> = { malin_kundang: malin as unknown as TaleDoc, sawerigading: sawerigading as unknown as TaleDoc, timun_mas: timun_mas as unknown as TaleDoc, studio_kirana: studio_kirana as unknown as TaleDoc };
for (const t of Object.values(TALES)) registerTaleWorld(t);
