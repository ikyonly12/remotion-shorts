import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createPakRtYangNulisSendiriWorld, waitPakRtYangNulisSendiriAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 53.29 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const PAK_RT_YANG_NULIS_SENDIRI_FRAMES = TOTAL_FRAMES;

function resolvePakRtYangNulisSendiriShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "midday_clear");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (beat.locationId === "cutaway_doa" || beat.locationId === "musala_interior") {
    // Dalil Cutaway diorama + musala interior: indoor warm — matches
    // the profileOverride in world.ts exactly (fog 0.002, warm post,
    // no god-rays). NOTE: the cutaway shots carry light "day" in
    // story.ts — the branch keys off the beat location, not the light.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  if (shot.light === "night") {
    // Night flashback (S5-S7): cool moonlight + warm pos ronda lamp
    // — matches the profileOverride in world.ts exactly.
    return {
      ...prof,
      envIntensity: 0.32,
      fog: { ...prof.fog, density: 0.008, color: "#2a1c12" },
      sun: { ...prof.sun, color: "#b8c8ff", intensity: 1.0 },
      hemi: { ...prof.hemi, skyColor: "#5a6e9a", intensity: 0.5 },
      scatter: { ...prof.scatter, stars: 0.5, sunGlowCol: "#a8c4f0" },
    };
  }
  // Fresh green daylight (07:00): pale green-blue fog, cyan sky wash
  // — matches the profileOverride in world.ts exactly.
  return {
    ...prof,
    envIntensity: 0.55,
    fog: { ...prof.fog, density: 0.006, color: "#dcefe0" },
    sun: { ...prof.sun, color: "#fffbe6", intensity: 1.2 },
    hemi: { ...prof.hemi, skyColor: "#8fd0f2", intensity: 0.6 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#fff2c8" },
  };
}

/**
 * "KAMPUNG RAMADHAN" ident (user 2026-12-08 18:18 WIB — dipakai konsisten
 * selama arc Ramadan). Overlay di S1 SAJA (f0-24, fade out sampai f30):
 * tipografi besar bold warna emas, terpusat, dengan scrim gelap halus
 * (radial, hanya di balik teks) supaya terbaca. Hook misteri (macro
 * kertas) tetap visual di bawahnya dari f0 — overlay ini TIDAK menunda
 * hook, hanya menumpang 0.8 detik pertama sebagai pembuka film.
 * (Ep 2: S1 hanya 15f, jadi fade f15-30 berjalan di atas awal S2.)
 */
const RamadanOpener: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 30) return null;
  const opacity = f <= 24 ? 1 : 1 - (f - 24) / 6;
  return (
    <AbsoluteFill
      style={{
        opacity,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse 64% 32% at 50% 50%, rgba(12,8,4,0.62) 0%, rgba(12,8,4,0.28) 55%, rgba(12,8,4,0) 100%)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 80,
            letterSpacing: "0.06em",
            whiteSpace: "nowrap",
            color: "#f6c453",
            textShadow: "0 4px 24px rgba(0,0,0,0.65), 0 2px 0 rgba(120,72,0,0.9)",
          }}
        >
          KAMPUNG RAMADHAN
        </div>
        <div
          style={{
            width: 220,
            height: 4,
            margin: "26px auto 0",
            background: "#f6c453",
            borderRadius: 2,
            boxShadow: "0 2px 12px rgba(0,0,0,0.5)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * S1 hook tag (BLUEPRINT.md): "TULISAN YANG SAMA" di atas macro dua
 * kertas (f0-15, S1 saja). Ditaruh di 10% atas frame supaya tidak
 * menutupi kertas di tengah frame; scrim gelap halus di balik teks.
 */
const SameHandwritingTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 15) return null;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: 190,
        pointerEvents: "none",
        background:
          "linear-gradient(to bottom, rgba(12,8,4,0.55) 0%, rgba(12,8,4,0.25) 18%, rgba(12,8,4,0) 32%)",
      }}
    >
      <div
        style={{
          fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 64,
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
          color: "#ffffff",
          textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
        }}
      >
        TULISAN YANG SAMA
      </div>
    </AbsoluteFill>
  );
};

/**
 * S17 closing CTA (BLUEPRINT.md): "KOTAK LOTENG MUSALA — ISINYA APA?
 * KOMEN TEBAKAN KALIAN" di atas CU kotak (f1528-1599). Dua baris di
 * 10% atas frame supaya tidak menutupi kotak + gembok di tengah.
 */
const BoxCtaTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1528) return null;
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: 170,
        pointerEvents: "none",
        background:
          "linear-gradient(to bottom, rgba(12,8,4,0.55) 0%, rgba(12,8,4,0.25) 22%, rgba(12,8,4,0) 36%)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 58,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            color: "#f6c453",
            textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
          }}
        >
          KOTAK LOTENG MUSALA
        </div>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 800,
            fontSize: 46,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            color: "#ffffff",
            textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
            marginTop: 12,
          }}
        >
          ISINYA APA? KOMEN TEBAKAN KALIAN
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const PakRtYangNulisSendiri: React.FC = () => (
  <>
    <ShortComposition
      shots={SHOTS}
      dofStops={DOF_STOPS}
      createWorld={createPakRtYangNulisSendiriWorld}
      waitForAssets={waitPakRtYangNulisSendiriAssets}
      renderMode="cinematic_pbr"
      toneMapping="agx"
      exposure={1.05}
      pbrProfile="midday_clear"
      resolveShotProfile={resolvePakRtYangNulisSendiriShotProfile}
      subtitleStyle="editorial"
      words={WORDS}
      audioSrc={mixAudio}
      watermark="@cerita.kampung"
      subtitleBottomPx={420}
      transitionRule="rule-b"
      channel="cerita.kampung"
      look="fresh_green_daylight"
    />
    <RamadanOpener />
    <SameHandwritingTag />
    <BoxCtaTag />
  </>
);
