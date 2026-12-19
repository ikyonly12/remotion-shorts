import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { TownShort, TOWN_FRAMES } from "./videos/town/Town";
import { PovDompetGajian, POV_DOMPET_FRAMES } from "./series/pov-dompet-gajian/PovDompetGajian";
import { KampungPamerGenteng, KAMPUNG_GENTENG_FRAMES } from "./series/kampung-pamer-genteng/KampungPamerGenteng";
import { KampungBentarDoang, KAMPUNG_BENTAR_FRAMES } from "./series/kampung-bentar-doang/KampungBentarDoang";
import { KampungNyiramAspalSubuh, KAMPUNG_ASPAL_FRAMES } from "./series/kampung-nyiram-aspal-subuh/KampungNyiramAspalSubuh";
import { WarungToaAyamSubuh, WARUNG_TOA_FRAMES } from "./series/warung-toa-ayam-subuh/WarungToaAyamSubuh";
import { KentonganSalahKodeRonda, KENTONGAN_RONDA_FRAMES } from "./series/kentongan-salah-kode-ronda/KentonganSalahKodeRonda";
import { WrappedAkunPatunganRt05, WRAPPED_RT05_FRAMES } from "./series/wrapped-akun-patungan-rt05/WrappedAkunPatunganRt05";
import { WrappedAudioTwinGang, WRAPPED_TWIN_FRAMES } from "./series/wrapped-audio-twin-gang/WrappedAudioTwinGang";
import { DangdutTigaKampung, DANGDUT_TIGA_KAMPUNG_FRAMES } from "./series/dangdut-tiga-kampung/DangdutTigaKampung";
import { GosipTigaKali, GOSIP_TIGA_KAMPUNG_FRAMES } from "./series/gosip-tiga-kampung/GosipTigaKali";
import { JamuAirGula, JAMU_AIR_GULA_FRAMES } from "./series/jamu-air-gula/JamuAirGula";
import { GorenganLimaRatus, GORENGAN_LIMA_RATUS_FRAMES } from "./series/gorengan-lima-ratus/GorenganLimaRatus";
import { LeleMatiHujanPertama, LELE_MATI_HUJAN_PERTAMA_FRAMES } from "./series/lele-mati-hujan-pertama/LeleMatiHujanPertama";
import { HihuStandarMotorTrustIssue, HIHU_STANDAR_MOTOR_FRAMES } from "./series/hihu-standar-motor-trust-issue/HihuStandarMotorTrustIssue";
import { HampirMenang, HAMPIR_MENANG_FRAMES } from "./series/hampir-menang/HampirMenang";
import { HarbolnasDuabelasDuabelas, HARBOLNAS_DUABELAS_DUABELAS_FRAMES } from "./series/harbolnas-duabelas-duabelas/HarbolnasDuabelasDuabelas";
import { MauUdukGak, MAU_UDUK_GAK_FRAMES } from "./series/mau-uduk-gak/MauUdukGak";
import { AduSawer, ADU_SAWER_FRAMES } from "./series/adu-sawer/AduSawer";
import { TibaTibaDesember, TIBA_TIBA_DESEMBER_FRAMES } from "./series/tiba-tiba-desember/TibaTibaDesember";
import { HihuStandarAlarmPalsu, HIHU_ALARM_PALSU_FRAMES } from "./series/hihu-standar-alarm-palsu/HihuStandarAlarmPalsu";
import { IniPernahTerjadi, INI_PERNAH_TERJADI_FRAMES } from "./series/ini-pernah-terjadi/IniPernahTerjadi";
import { FaktaUnikPakRt, FAKTA_UNIK_PAK_RT_FRAMES } from "./series/fakta-unik-pak-rt/FaktaUnikPakRt";
import { KampungIniBerubahSendiri, KAMPUNG_INI_BERUBAH_SENDIRI_FRAMES } from "./series/kampung-ini-berubah-sendiri/KampungIniBerubahSendiri";
import { PakRtCariRitualRajab, PAK_RT_CARI_RITUAL_RAJAB_FRAMES } from "./series/pak-rt-cari-ritual-rajab/PakRtCariRitualRajab";
import { PakRtYangNulisSendiri, PAK_RT_YANG_NULIS_SENDIRI_FRAMES } from "./series/pak-rt-yang-nulis-sendiri/PakRtYangNulisSendiri";
import { BedugBunyiSendiri, BEDUG_BUNYI_SENDIRI_FRAMES } from "./series/bedug-bunyi-sendiri/BedugBunyiSendiri";
import { KurmaDiPintuPakRt, KURMA_DI_PINTU_PAK_RT_FRAMES } from "./series/kurma-di-pintu-pak-rt/KurmaDiPintuPakRt";
import { RombonganGelapSubuh, ROMBONGAN_GELAP_SUBUH_FRAMES } from "./series/rombongan-gelap-subuh/RombonganGelapSubuh";
import { RombonganGelapSubuhV2, ROMBONGAN_GELAP_SUBUH_V2_FRAMES } from "./series/rombongan-gelap-subuh-v2/RombonganGelapSubuhV2";
import { BijiKurmaYangTumbuh, BIJI_KURMA_YANG_TUMBUH_FRAMES } from "./series/biji-kurma-yang-tumbuh/BijiKurmaYangTumbuh";
import { AdiDituduhMaling, ADI_DITUDUH_MALING_FRAMES } from "./series/adi-dituduh-maling/AdiDituduhMaling";
import { KardusPertamaDiTeras, KARDUS_PERTAMA_DI_TERAS_FRAMES } from "./series/kardus-pertama-di-teras/KardusPertamaDiTeras";
import { MeteranDiKamarEmak, METERAN_DI_KAMAR_EMAK_FRAMES } from "./series/meteran-di-kamar-emak/MeteranDiKamarEmak";
import { AmplopDiMejaTeras, AMPLOP_DI_MEJA_TERAS_FRAMES } from "./series/amplop-di-meja-teras/AmplopDiMejaTeras";
import { TeleponBibiMalamItu, TELEPON_BIBI_MALAM_ITU_FRAMES } from "./series/telepon-bibi-malam-itu/TeleponBibiMalamItu";
import { CapJempolYangDitolak, CAP_JEMPOL_YANG_DITOLAK_FRAMES } from "./series/cap-jempol-yang-ditolak/CapJempolYangDitolak";
import { ListrikRuangJahitMati, LISTRIK_RUANG_JAHIT_MATI_FRAMES } from "./series/listrik-ruang-jahit-mati/ListrikRuangJahitMati";
import { OrangAsingDiDapurEmak, ORANG_ASING_DI_DAPUR_EMAK_FRAMES } from "./series/orang-asing-di-dapur-emak/OrangAsingDiDapurEmak";
import { VotingDiBalaiWarga, VOTING_DI_BALAI_WARGA_FRAMES } from "./series/voting-di-balai-warga/VotingDiBalaiWarga";
import { MesinJahitkuBukanWarisan, MESIN_JAHITKU_BUKAN_WARISAN_FRAMES } from "./series/mesin-jahitku-bukan-warisan/MesinJahitkuBukanWarisan";
import { JanganJualRumahIbumu, JANGAN_JUAL_RUMAH_IBUMU_FRAMES } from "./series/jangan-jual-rumah-ibumu/JanganJualRumahIbumu";
import { TasbihYangBuram, TASBIH_YANG_BURAM_FRAMES } from "./series/tasbih-yang-buram/TasbihYangBuram";
import { TawaranYangMenghina, TAWARAN_YANG_MENGHINA_FRAMES } from "./series/tawaran-yang-menghina/TawaranYangMenghina";
import { SaksiYangDibungkam, SAKSI_YANG_DIBUNGKAM_FRAMES } from "./series/saksi-yang-dibungkam/SaksiYangDibungkam";
import { LampuPosRonda, LAMPU_POS_RONDA_FRAMES } from "./series/lampu-pos-ronda/LampuPosRonda";
import { TaruhanYangNaik, TARUHAN_YANG_NAIK_FRAMES } from "./series/taruhan-yang-naik/TaruhanYangNaik";
import { LembarYangRobek, LEMBAR_YANG_ROBEK_FRAMES } from "./series/lembar-yang-robek/LembarYangRobek";
import { BuktiYangDirobek, BUKTI_YANG_DIROBEK_FRAMES } from "./series/bukti-yang-dirobek/BuktiYangDirobek";
import { SaksiKecilYangBicara, SAKSI_KECIL_YANG_BICARA_FRAMES } from "./series/saksi-kecil-yang-bicara/SaksiKecilYangBicara";
import { BuktiDiDepanWarga, BUKTI_DI_DEPAN_WARGA_FRAMES } from "./series/bukti-di-depan-warga/BuktiDiDepanWarga";
import { CalibrationPBR, CALIBRATION_PBR_FRAMES } from "./calibration/CalibrationPBR";
import { ScratchStage1 } from "./series/scratch-stage1/ScratchStage1";
import { ScratchStage2 } from "./series/scratch-stage2/ScratchStage2";
import { ScratchStage3 } from "./series/scratch-stage3/ScratchStage3";
import { ScratchStage5 } from "./series/scratch-stage5/ScratchStage5";
import { ScratchSiteLab } from "./series/scratch-sitelab/ScratchSiteLab";
import { PaperLabFixture, PAPER_LAB_FRAMES } from "./lab/paperworld/PaperLab";
import { PaperLabTravel, PAPER_TRAVEL_FRAMES } from "./lab/paperworld/TravelLab";
import { PaperLabJourney, PAPER_JOURNEY_FRAMES, paperJourneyFrames, paperTaleFrames, PAPER_TALE_DEFAULT } from "./lab/paperworld/JourneyLab";
import { TimunMasPaperEpisode, TIMUN_MAS_PAPER_FRAMES } from "./series/timun-mas-paper/TimunMasPaperEpisode";
import { SangkuriangFlat, SANGKURIANG_FLAT_FRAMES } from "./series/sangkuriang-flat/SangkuriangFlat";
import { SangkuriangR5, R5_FRAMES } from "./series/sangkuriang-flat/r5/SangkuriangR5";
import { SangkuriangR6, R6_FRAMES } from "./series/sangkuriang-flat/r6/SangkuriangR6";
import {
	R6ProofPair1, R6ProofPair2, R6ProofPair3, R6_PROOF_PAIR_DURATIONS,
	R6Stills, R6_STILLS_FRAMES, R6PhaseStills, R6_PHASE_STILLS_FRAMES,
	R6KickStrip, R6_KICK_STRIP_FRAMES,
} from "./series/sangkuriang-flat/r6/proof-comps";
import {
	ProofPair1, ProofPair2, ProofPair3, PROOF_PAIR_DURATIONS,
	R5Stills, R5_STILLS_FRAMES,
	ProofLightClean, ProofLightDebug, PROOF_LIGHT_FRAMES,
	HandSheet, ScarSheet, HAND_SHEET_FRAMES, SCAR_SHEET_FRAMES,
} from "./series/sangkuriang-flat/r5/proof-comps";

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="BridgeShort"
				component={BridgeShort}
				durationInFrames={BRIDGE_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="TownShort"
				component={TownShort}
				durationInFrames={TOWN_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="PovDompetGajian"
				component={PovDompetGajian}
				durationInFrames={POV_DOMPET_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KampungPamerGenteng"
				component={KampungPamerGenteng}
				durationInFrames={KAMPUNG_GENTENG_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KampungBentarDoang"
				component={KampungBentarDoang}
				durationInFrames={KAMPUNG_BENTAR_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KampungNyiramAspalSubuh"
				component={KampungNyiramAspalSubuh}
				durationInFrames={KAMPUNG_ASPAL_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="WarungToaAyamSubuh"
				component={WarungToaAyamSubuh}
				durationInFrames={WARUNG_TOA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KentonganSalahKodeRonda"
				component={KentonganSalahKodeRonda}
				durationInFrames={KENTONGAN_RONDA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="WrappedAkunPatunganRt05"
				component={WrappedAkunPatunganRt05}
				durationInFrames={WRAPPED_RT05_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="WrappedAudioTwinGang"
				component={WrappedAudioTwinGang}
				durationInFrames={WRAPPED_TWIN_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="DangdutTigaKampung"
				component={DangdutTigaKampung}
				durationInFrames={DANGDUT_TIGA_KAMPUNG_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="GosipTigaKali"
				component={GosipTigaKali}
				durationInFrames={GOSIP_TIGA_KAMPUNG_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="JamuAirGula"
				component={JamuAirGula}
				durationInFrames={JAMU_AIR_GULA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="GorenganLimaRatus"
				component={GorenganLimaRatus}
				durationInFrames={GORENGAN_LIMA_RATUS_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="LeleMatiHujanPertama"
				component={LeleMatiHujanPertama}
				durationInFrames={LELE_MATI_HUJAN_PERTAMA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="HihuStandarMotorTrustIssue"
				component={HihuStandarMotorTrustIssue}
				durationInFrames={HIHU_STANDAR_MOTOR_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="HampirMenang"
				component={HampirMenang}
				durationInFrames={HAMPIR_MENANG_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="HarbolnasDuabelasDuabelas"
				component={HarbolnasDuabelasDuabelas}
				durationInFrames={HARBOLNAS_DUABELAS_DUABELAS_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="MauUdukGak"
				component={MauUdukGak}
				durationInFrames={MAU_UDUK_GAK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="AduSawer"
				component={AduSawer}
				durationInFrames={ADU_SAWER_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="TibaTibaDesember"
				component={TibaTibaDesember}
				durationInFrames={TIBA_TIBA_DESEMBER_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="HihuStandarAlarmPalsu"
				component={HihuStandarAlarmPalsu}
				durationInFrames={HIHU_ALARM_PALSU_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="IniPernahTerjadi"
				component={IniPernahTerjadi}
				durationInFrames={INI_PERNAH_TERJADI_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="FaktaUnikPakRt"
				component={FaktaUnikPakRt}
				durationInFrames={FAKTA_UNIK_PAK_RT_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KampungIniBerubahSendiri"
				component={KampungIniBerubahSendiri}
				durationInFrames={KAMPUNG_INI_BERUBAH_SENDIRI_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="PakRtCariRitualRajab"
				component={PakRtCariRitualRajab}
				durationInFrames={PAK_RT_CARI_RITUAL_RAJAB_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="PakRtYangNulisSendiri"
				component={PakRtYangNulisSendiri}
				durationInFrames={PAK_RT_YANG_NULIS_SENDIRI_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="BedugBunyiSendiri"
				component={BedugBunyiSendiri}
				durationInFrames={BEDUG_BUNYI_SENDIRI_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KurmaDiPintuPakRt"
				component={KurmaDiPintuPakRt}
				durationInFrames={KURMA_DI_PINTU_PAK_RT_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="RombonganGelapSubuh"
				component={RombonganGelapSubuh}
				durationInFrames={ROMBONGAN_GELAP_SUBUH_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="RombonganGelapSubuhV2"
				component={RombonganGelapSubuhV2}
				durationInFrames={ROMBONGAN_GELAP_SUBUH_V2_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="BijiKurmaYangTumbuh"
				component={BijiKurmaYangTumbuh}
				durationInFrames={BIJI_KURMA_YANG_TUMBUH_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="KardusPertamaDiTeras"
				component={KardusPertamaDiTeras}
				durationInFrames={KARDUS_PERTAMA_DI_TERAS_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="MeteranDiKamarEmak"
				component={MeteranDiKamarEmak}
				durationInFrames={METERAN_DI_KAMAR_EMAK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="AmplopDiMejaTeras"
				component={AmplopDiMejaTeras}
				durationInFrames={AMPLOP_DI_MEJA_TERAS_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="TeleponBibiMalamItu"
				component={TeleponBibiMalamItu}
				durationInFrames={TELEPON_BIBI_MALAM_ITU_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="CapJempolYangDitolak"
				component={CapJempolYangDitolak}
				durationInFrames={CAP_JEMPOL_YANG_DITOLAK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="ListrikRuangJahitMati"
				component={ListrikRuangJahitMati}
				durationInFrames={LISTRIK_RUANG_JAHIT_MATI_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="OrangAsingDiDapurEmak"
				component={OrangAsingDiDapurEmak}
				durationInFrames={ORANG_ASING_DI_DAPUR_EMAK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="VotingDiBalaiWarga"
				component={VotingDiBalaiWarga}
				durationInFrames={VOTING_DI_BALAI_WARGA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="MesinJahitkuBukanWarisan"
				component={MesinJahitkuBukanWarisan}
				durationInFrames={MESIN_JAHITKU_BUKAN_WARISAN_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="JanganJualRumahIbumu"
				component={JanganJualRumahIbumu}
				durationInFrames={JANGAN_JUAL_RUMAH_IBUMU_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="AdiDituduhMaling"
				component={AdiDituduhMaling}
				durationInFrames={ADI_DITUDUH_MALING_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="TasbihYangBuram"
				component={TasbihYangBuram}
				durationInFrames={TASBIH_YANG_BURAM_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="TawaranYangMenghina"
				component={TawaranYangMenghina}
				durationInFrames={TAWARAN_YANG_MENGHINA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="SaksiYangDibungkam"
				component={SaksiYangDibungkam}
				durationInFrames={SAKSI_YANG_DIBUNGKAM_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="LampuPosRonda"
				component={LampuPosRonda}
				durationInFrames={LAMPU_POS_RONDA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="TaruhanYangNaik"
				component={TaruhanYangNaik}
				durationInFrames={TARUHAN_YANG_NAIK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="LembarYangRobek"
				component={LembarYangRobek}
				durationInFrames={LEMBAR_YANG_ROBEK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="BuktiYangDirobek"
				component={BuktiYangDirobek}
				durationInFrames={BUKTI_YANG_DIROBEK_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="SaksiKecilYangBicara"
				component={SaksiKecilYangBicara}
				durationInFrames={SAKSI_KECIL_YANG_BICARA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="BuktiDiDepanWarga"
				component={BuktiDiDepanWarga}
				durationInFrames={BUKTI_DI_DEPAN_WARGA_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="CalibrationPBR"
				component={CalibrationPBR}
				durationInFrames={CALIBRATION_PBR_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* Stage 1 scratch (S2/S3 visual proof — NOT an episode) */}
			<Composition
				id="ScratchStage1"
				component={ScratchStage1}
				durationInFrames={120}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* Stage 2 scratch (S7 set-logic proof — NOT an episode) */}
			<Composition
				id="ScratchStage2"
				component={ScratchStage2}
				durationInFrames={120}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* Stage 3 scratch (S1a layout-grammar proof — NOT an episode) */}
			<Composition
				id="ScratchStage3"
				component={ScratchStage3}
				durationInFrames={180}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* Stage 5 scratch (S9/S10 structure + scale proof — NOT an episode) */}
			<Composition
				id="ScratchStage5"
				component={ScratchStage5}
				durationInFrames={150}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* L124 site-lab scratch (story-driven SitePlan visual proof — NOT an episode) */}
			<Composition
				id="ScratchSiteLab"
				component={ScratchSiteLab}
				durationInFrames={240}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* style-lab fixture (paper-world 3D look-dev); not an episode. Probes: PAPER_LAB_PROBES. */}
			<Composition
				id="PaperLabFixture"
				component={PaperLabFixture}
				durationInFrames={PAPER_LAB_FRAMES}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{}}
			/>
			{/* same fixture, story B (six places) with the model palette t012: the living-paper motion sample */}
			<Composition
				id="PaperLabFixtureB"
				component={PaperLabFixture}
				durationInFrames={PAPER_LAB_FRAMES}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{ fixture: "B" as const, palette: "t012" as const }}
			/>
			<Composition
				id="PaperLabFixtureC"
				component={PaperLabFixture}
				durationInFrames={PAPER_LAB_FRAMES}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{ fixture: "C" as const, palette: "t012" as const }}
			/>
			{/* paper-world TRAVEL fixture: paper-plane flight over the Nusantara map + cloud wipe + landing (gate: qa_paper_travel.mjs) */}
			<Composition
				id="PaperLabTravel"
				component={PaperLabTravel}
				durationInFrames={PAPER_TRAVEL_FRAMES}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{}}
			/>
			{/* paper-world JOURNEY (fase 9): travel -> in-set title card -> the tale, with narration subtitles (gate: qa_paper_journey.mjs) */}
			<Composition
				id="PaperLabJourney"
				component={PaperLabJourney}
				durationInFrames={PAPER_JOURNEY_FRAMES}
				calculateMetadata={({ props }) => ({ durationInFrames: paperJourneyFrames(props) })}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{}}
			/>
			{/* paper-world T-C on its own: one tale.json oner, its length from the tale timeline (props.fixture = "tale:<id>") */}
			<Composition
				id="PaperLabTale"
				component={PaperLabFixture}
				durationInFrames={paperTaleFrames({ fixture: PAPER_TALE_DEFAULT })}
				calculateMetadata={({ props }) => ({ durationInFrames: paperTaleFrames(props) })}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{ fixture: PAPER_TALE_DEFAULT as `tale:${string}` }}
			/>
			{/* paper-world EPISODE path: T-A flight -> T-B landing + title card -> the whole tale (planEpisode); props.journey = any sheet */}
			<Composition
				id="PaperEpisode"
				component={PaperLabJourney}
				durationInFrames={paperJourneyFrames({ episode: true })}
				calculateMetadata={({ props }) => ({ durationInFrames: paperJourneyFrames(props) })}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{ episode: true }}
			/>
			{/* Timun Mas paper episode extended (~120 dtk): studio intro 10 dtk + journey travel/land 7 dtk + tale penuh */}
			<Composition
				id="TimunMasPaperEpisode"
				component={TimunMasPaperEpisode}
				durationInFrames={TIMUN_MAS_PAPER_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* Sangkuriang flat-story explainer ronde 4 (proyek lokal flat-story, render cloud atas perintah user 2026-12-19) */}
			<Composition
				id="SangkuriangR4"
				component={SangkuriangFlat}
				durationInFrames={SANGKURIANG_FLAT_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* Sangkuriang ronde 5: dunia 3D + karakter 2D. Bukti uji dulu
			    (still + pasangan shot ber-cut), render penuh setelah user setuju. */}
			<Composition id="SangkuriangR5" component={SangkuriangR5} durationInFrames={R5_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5ProofPair1" component={ProofPair1} durationInFrames={PROOF_PAIR_DURATIONS[0]} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5ProofPair2" component={ProofPair2} durationInFrames={PROOF_PAIR_DURATIONS[1]} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5ProofPair3" component={ProofPair3} durationInFrames={PROOF_PAIR_DURATIONS[2]} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5Stills" component={R5Stills} durationInFrames={R5_STILLS_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5ProofLightClean" component={ProofLightClean} durationInFrames={PROOF_LIGHT_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5ProofLightDebug" component={ProofLightDebug} durationInFrames={PROOF_LIGHT_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5HandSheet" component={HandSheet} durationInFrames={HAND_SHEET_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR5ScarSheet" component={ScarSheet} durationInFrames={SCAR_SHEET_FRAMES} fps={30} width={1080} height={1920} />
			{/* Sangkuriang ronde 6: karakter kartu 2,5D + dunia 3D, 1788f */}
			<Composition id="SangkuriangR6" component={SangkuriangR6} durationInFrames={R6_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR6Stills" component={R6Stills} durationInFrames={R6_STILLS_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR6PhaseStills" component={R6PhaseStills} durationInFrames={R6_PHASE_STILLS_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR6ProofPair1" component={R6ProofPair1} durationInFrames={R6_PROOF_PAIR_DURATIONS[0]} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR6ProofPair2" component={R6ProofPair2} durationInFrames={R6_PROOF_PAIR_DURATIONS[1]} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR6ProofPair3" component={R6ProofPair3} durationInFrames={R6_PROOF_PAIR_DURATIONS[2]} fps={30} width={1080} height={1920} />
			<Composition id="SangkuriangR6KickStrip" component={R6KickStrip} durationInFrames={R6_KICK_STRIP_FRAMES} fps={30} width={1080} height={1920} />
		</>
	);
};
