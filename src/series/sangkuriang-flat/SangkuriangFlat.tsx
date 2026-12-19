import React from "react";
import { useLoadFonts } from "./fonts";
import { SangkuriangR4 } from "./r4/SangkuriangR4";

/**
 * Entry integrasi repo untuk komposisi flat-story Sangkuriang ronde 4
 * (proyek asal lokal: ~/workspace/flat-story/sangkuriang, skill
 * flat_story_explainer). useLoadFonts dipanggil di root komposisi supaya
 * SETIAP shard (termasuk shard yang mulai di beat pertemuan ke atas,
 * yang tidak me-mount scenes-a) menunggu font serif lokal sebelum render.
 */
export const SANGKURIANG_FLAT_FRAMES = 1800;

export const SangkuriangFlat: React.FC = () => {
	useLoadFonts();
	return <SangkuriangR4 />;
};
