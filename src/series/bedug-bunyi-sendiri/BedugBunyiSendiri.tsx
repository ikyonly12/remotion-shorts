import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createBedugBunyiSendiriWorld, waitBedugBunyiSendiriAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 52.65 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const BEDUG_BUNYI_SENDIRI_FRAMES = TOTAL_FRAMES;

function resolveBedugBunyiSendiriShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "night_rain");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (beat.locationId === "cutaway_kebun") {
    // Dalil Cutaway diorama: indoor morning — matches the
    // profileOverride in world.ts exactly (fog 0.002, warm post,
    // no god-rays). NOTE: the cutaway shots carry light "day" in
    // story.ts — the branch keys off the beat location, not the light.
    return {
      ...prof,
      fog: { ...prof.fog, density: 0.002 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
    };
  }
  if (beat.locationId === "musala_interior") {
    // Musala interior at 02:00: indoor NIGHT — matches the
    // profileOverride in world.ts exactly (fog 0.002, warm post,
    // faint cool moon, dim env; the hanging lamp is the real key).
    return {
      ...prof,
      envIntensity: 0.3,
      fog: { ...prof.fog, density: 0.002 },
      sun: { ...prof.sun, color: "#2a3a66", intensity: 0.15 },
      hemi: { ...prof.hemi, skyColor: "#2a3a66", groundColor: "#3a2a1a", intensity: 0.35 },
      post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
      scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#2a3a66" },
    };
  }
  // Sodium-vapor night street (S1-S13): warm sodium wash + cool blue
  // night hemi + sodium fog — matches the profileOverride in world.ts
  // exactly.
  return {
    ...prof,
    envIntensity: 0.5,
    fog: { ...prof.fog, density: 0.008, color: "#3e2a1c" },
    sun: { ...prof.sun, color: "#ff9a3c", intensity: 0.9 },
    hemi: { ...prof.hemi, skyColor: "#2a3a66", groundColor: "#6a3d1c", intensity: 0.5 },
    scatter: { ...prof.scatter, stars: 0.5, sunGlowCol: "#ff9a3c" },
  };
}

/**
 * "KAMPUNG RAMADHAN" ident (user 2026-12-08 18:18 WIB — dipakai konsisten
 * selama arc Ramadan). Overlay di S1 SAJA (f0-24, fade out sampai f30):
 * tipografi besar bold warna emas, terpusat, dengan scrim gelap halus
 * (radial, hanya di balik teks) supaya terbaca. Hook misteri (macro
 * bedug) tetap visual di bawahnya dari f0 — overlay ini TIDAK menunda
 * hook, hanya menumpang 0.8 detik pertama sebagai pembuka film.
 * (Ep 3: S1 hanya 15f, jadi fade f15-30 berjalan di atas awal S2.)
 * fontSize 60 (BUKAN 80): ep2's cloud still s_1.jpg membuktikan 80px
 * membuat "KAMPUNG RAMADHAN" menyentuh/terpotong di kedua tepi frame
 * (font fallback render lebih lebar dari perkiraan); 60px muat dengan
 * margin jelas.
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
            fontSize: 60,
            letterSpacing: "0.04em",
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
 * S1 hook tag (BLUEPRINT.md): "SIAPA YANG MUKUL BEDUG?" di atas macro
 * bedug (f0-14, S1 saja). Ditaruh di 10% atas frame supaya tidak
 * menutupi bedug di tengah frame; scrim gelap halus di balik teks.
 *
 * POSISI: div absolut dengan top:0 + height eksplisit 420px (BUKAN
 * AbsoluteFill flex + paddingTop). Bukti: ep2's cloud still s_1.jpg
 * DAN pre-viz ep3 (pv_7) menunjukkan pola AbsoluteFill flex +
 * paddingTop 190 MERENDER teks di TENGAH frame (menumpuk di atas
 * bedug/kertas), bukan di atas — pola itu rusak di render nyata.
 * fontSize 40 (BUKAN 56): di 56px teks menyentuh kedua tepi frame
 * (font fallback render ~1.0em/karakter); 23 karakter × 40px ≈ 920px,
 * muat dengan margin jelas.
 */
const HookTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= 15) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 420,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: 170,
        pointerEvents: "none",
        background:
          "linear-gradient(to bottom, rgba(12,8,4,0.55) 0%, rgba(12,8,4,0.25) 18%, rgba(12,8,4,0) 32%)",
      }}
    >
      <div
        style={{
          fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 40,
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
          color: "#ffffff",
          textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
        }}
      >
        SIAPA YANG MUKUL BEDUG?
      </div>
    </div>
  );
};

/**
 * S19 closing CTA (BLUEPRINT.md): "ISINYA APA? KOMEN TEBAKAN KALIAN"
 * di atas CU kotak (f1516-1580). Dua baris di 10% atas frame supaya
 * tidak menutupi kotak + gembok + goresan di tengah.
 *
 * POSISI + UKURAN: sama seperti HookTag — div absolut top:0 + height
 * eksplisit (pola AbsoluteFill flex + paddingTop terbukti merender
 * teks di TENGAH frame, lihat ep2 cloud still s_1.jpg + ep3 pv_7).
 * Dua baris (BUKAN satu baris 52px): satu baris 30 karakter × 52px
 * ≈ 1560px — jauh melebihi lebar frame 1080px dan pasti terpotong.
 * Baris 1 "ISINYA APA?" emas 54px, baris 2 "KOMEN TEBAKAN KALIAN"
 * putih 44px (20 karakter × 44px ≈ 880px, muat).
 */
const BoxCtaTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1516) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 420,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: 150,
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
            fontSize: 54,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            color: "#f6c453",
            textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
          }}
        >
          ISINYA APA?
        </div>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            color: "#ffffff",
            marginTop: 10,
            textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
          }}
        >
          KOMEN TEBAKAN KALIAN
        </div>
      </div>
    </div>
  );
};

export const BedugBunyiSendiri: React.FC = () => (
  <>
    <ShortComposition
      shots={SHOTS}
      dofStops={DOF_STOPS}
      createWorld={createBedugBunyiSendiriWorld}
      waitForAssets={waitBedugBunyiSendiriAssets}
      renderMode="cinematic_pbr"
      toneMapping="agx"
      exposure={1.05}
      pbrProfile="night_rain"
      resolveShotProfile={resolveBedugBunyiSendiriShotProfile}
      subtitleStyle="editorial"
      words={WORDS}
      audioSrc={mixAudio}
      watermark="@cerita.kampung"
      subtitleBottomPx={420}
      transitionRule="rule-b"
      channel="cerita.kampung"
      look="sodium_vapor_night"
    />
    <RamadanOpener />
    <HookTag />
    <BoxCtaTag />
  </>
);
