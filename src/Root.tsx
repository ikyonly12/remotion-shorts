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
import { UjiEkspresi, UJI_EKSPRESI_FRAMES } from "./series/uji-ekspresi/UjiEkspresi"; // TEMPORARY L034 calibration — delete with the folder
import { CalibrationPBR, CALIBRATION_PBR_FRAMES } from "./calibration/CalibrationPBR";
// TEMPORARY L034 verification composition — remove after cloud-stills QA.
import { TestSideDetail, TEST_SIDE_DETAIL_FRAMES } from "./series/test-side-detail/TestSideDetail";
// TEMPORARY L037/L038 verification composition — remove after cloud-stills QA.
import { QaRayFix, QA_RAY_FIX_FRAMES } from "./series/qa-ray-fix/QaRayFix";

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
				id="UjiEkspresi"
				component={UjiEkspresi}
				durationInFrames={UJI_EKSPRESI_FRAMES}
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
			{/* TEMPORARY L034 verification composition — remove after cloud-stills QA. */}
			<Composition
				id="TestSideDetail"
				component={TestSideDetail}
				durationInFrames={TEST_SIDE_DETAIL_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
			{/* TEMPORARY L037/L038 verification composition — remove after cloud-stills QA. */}
			<Composition
				id="QaRayFix"
				component={QaRayFix}
				durationInFrames={QA_RAY_FIX_FRAMES}
				fps={30}
				width={1080}
				height={1920}
			/>
		</>
	);
};
