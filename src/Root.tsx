import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { TownShort, TOWN_FRAMES } from "./videos/town/Town";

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
		</>
	);
};
