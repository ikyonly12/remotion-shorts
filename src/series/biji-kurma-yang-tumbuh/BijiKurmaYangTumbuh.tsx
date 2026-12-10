import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ShortComposition } from "../../core/ShortComposition";
import { PbrQualityProfile, resolvePbrProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { STORY_BEATS } from "./breakdown";
import { DOF_STOPS, SHOTS, SHOT_BEATS, TOTAL_FRAMES, WORDS } from "./story";
import { createBijiKurmaYangTumbuhWorld, waitBijiKurmaYangTumbuhAssets } from "./world";
import mixAudio from "./audio/mix.wav";

// `audio/mix.wav` = voice (words.json timing, 89.00 s) + CC0 SFX/ambience
// mastered to -14.2 LUFS by scripts/audio_core/hybrid_mix.py.
export const BIJI_KURMA_YANG_TUMBUH_FRAMES = TOTAL_FRAMES;

function resolveBijiKurmaYangTumbuhShotProfile(shotId: number): PbrQualityProfile | undefined {
  const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const beat = STORY_BEATS.find((b) => b.id === SHOT_BEATS[shotId]);
  if (!beat) return resolvePbrProfile(shot.light, "night_rain");
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  if (beat.locationId === "cutaway_jariyah") {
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
  if (shotId <= 2) {
    // FAJAR (S1-S2): dawn breaking — warm lantern + cool blue
    // fajar hemi, thin fog — matches the profileOverride in
    // world.ts exactly.
    return {
      ...prof,
      envIntensity: 0.6,
      fog: { ...prof.fog, density: 0.006, color: "#8a7a6a" },
      sun: { ...prof.sun, color: "#ffb35c", intensity: 1.1 },
      hemi: { ...prof.hemi, skyColor: "#6a7aa8", groundColor: "#6a5a42", intensity: 0.55 },
      scatter: { ...prof.scatter, stars: 0.3, sunGlowCol: "#ffb35c" },
    };
  }
  // PAGI (S3-S35): golden morning — god rays MUST read — matches
  // the profileOverride in world.ts exactly (env 0.7, fog 0.004,
  // sun #ffd9a8 1.4, hemi #8aa0c8/#8a7a5a 0.6, god rays 0.7).
  return {
    ...prof,
    envIntensity: 0.7,
    fog: { ...prof.fog, density: 0.004, color: "#c8b898" },
    sun: { ...prof.sun, color: "#ffd9a8", intensity: 1.4 },
    hemi: { ...prof.hemi, skyColor: "#8aa0c8", groundColor: "#8a7a5a", intensity: 0.6 },
    scatter: { ...prof.scatter, stars: 0, sunGlowCol: "#ffd9a8" },
  };
}

/**
 * "KAMPUNG RAMADHAN" ident (user 2026-12-08 18:18 WIB — dipakai konsisten
 * selama arc Ramadan). Overlay di S1 SAJA (f0-24, fade out sampai f30):
 * tipografi besar bold warna emas, terpusat, dengan scrim gelap halus
 * (radial, hanya di balik teks) supaya terbaca. Hook misteri (sosok
 * berlantera membuka lenteranya) tetap visual di bawahnya dari f0 —
 * overlay ini TIDAK menunda hook, hanya menumpang 0.8 detik pertama
 * sebagai pembuka film.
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
 * S1 hook tag (BLUEPRINT.md): "TERNYATA... PAK USTADZ?!" di atas deep
 * shot fajar (f25-119, S1 saja — mulai setelah overlay "KAMPUNG
 * RAMADHAN" f0-24 selesai, berakhir di ujung S1). Ditaruh di 10% atas
 * frame supaya tidak menutupi Pak RT di pintu / sosok berlantera di
 * tengah frame; scrim gelap halus di balik teks.
 *
 * POSISI: div absolut dengan top:0 + height eksplisit 420px (BUKAN
 * AbsoluteFill flex + paddingTop). Bukti: ep2's cloud still s_1.jpg
 * DAN pre-viz ep3 (pv_7) menunjukkan pola AbsoluteFill flex +
 * paddingTop 190 MERENDER teks di TENGAH frame (menumpuk di atas
 * subjek), bukan di atas — pola itu rusak di render nyata.
 * fontSize 40: 21 karakter × 40px ≈ 840px, muat dengan margin jelas.
 */
const HookTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 25 || f >= 120) return null;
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
        TERNYATA... PAK USTADZ?!
      </div>
    </div>
  );
};

/**
 * S6 mystery tag (BLUEPRINT.md): "SIAPA YANG NANAM INI?!" di atas CU
 * Pak RT (f362-444, S6 saja). Posisi + ukuran sama seperti HookTag.
 * fontSize 40: 22 karakter × 40px ≈ 880px, muat dengan margin jelas.
 */
const MysteryTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 362 || f >= 444) return null;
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
        SIAPA YANG NANAM INI?!
      </div>
    </div>
  );
};

/**
 * S33–S34 closing CTA (aturan struktur user 2026-12-08: CTA tebak di
 * DALAM video = narasi + teks layar; preseden remake CtaTag):
 * 1 pertanyaan — "TIGA BIJI JADI TIGA TUNAS — BIJI KEEMPAT JADI APA?
 * KOMEN TEBAKAN KALIAN" — di atas freeze CTA (f2448-2581, selama
 * narasi L18; flash sangkar S35 f2581+ tetap bersih tanpa teks).
 * Teks diambil verbatim dari narasi L18; BLUEPRINT tidak merinci
 * teks layarnya, jadi tag ini mengikuti pola remake.
 *
 * POSISI + UKURAN: sama seperti HookTag — div absolut top:0 + height
 * eksplisit (pola AbsoluteFill flex + paddingTop terbukti merender
 * teks di TENGAH frame, lihat ep2 cloud still s_1.jpg + ep3 pv_7).
 * fontSize 36 (BUKAN 40): baris 1 = 25 karakter × 40px ≈ 1000px,
 * terlalu mepet ke tepi 1080px; 25 × 36px ≈ 900px muat dengan margin
 * jelas. Baris 1 emas, baris 2-3 putih.
 */
const CtaTag: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 2448 || f >= 2581) return null;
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
            fontSize: 36,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            color: "#f6c453",
            textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
          }}
        >
          TIGA BIJI JADI TIGA TUNAS
        </div>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 36,
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
            color: "#ffffff",
            marginTop: 10,
            textShadow: "0 4px 20px rgba(0,0,0,0.8), 0 2px 0 rgba(0,0,0,0.6)",
          }}
        >
          BIJI KEEMPAT JADI APA?
        </div>
        <div
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 36,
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

export const BijiKurmaYangTumbuh: React.FC = () => (
  <>
    <ShortComposition
      shots={SHOTS}
      dofStops={DOF_STOPS}
      createWorld={createBijiKurmaYangTumbuhWorld}
      waitForAssets={waitBijiKurmaYangTumbuhAssets}
      renderMode="cinematic_pbr"
      toneMapping="agx"
      exposure={1.05}
      pbrProfile="night_rain"
      resolveShotProfile={resolveBijiKurmaYangTumbuhShotProfile}
      subtitleStyle="editorial"
      words={WORDS}
      audioSrc={mixAudio}
      watermark="@cerita.kampung"
      subtitleBottomPx={420}
      transitionRule="rule-b"
      channel="cerita.kampung"
      look="golden_warm"
    />
    <RamadanOpener />
    <HookTag />
    <MysteryTag />
    <CtaTag />
  </>
);
