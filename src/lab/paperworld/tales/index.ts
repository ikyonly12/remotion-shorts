// The tale registry: one data file per tale (T-C). A tale is played by createTaleWorld (src/core/paperTale.ts);
// journeys name it as tale.fixture "tale:<id>". Add a tale = add its folder + one line here.
import type { TaleDoc } from "../../../core/paperTale";
import malin from "./malin_kundang/tale.json";
import sawerigading from "./sawerigading/tale.json";

export const TALES: Record<string, TaleDoc> = { malin_kundang: malin as unknown as TaleDoc, sawerigading: sawerigading as unknown as TaleDoc };
