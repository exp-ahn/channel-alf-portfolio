import { createRoot } from "react-dom/client";
import { App } from "./App";

const pluginKey = import.meta.env.VITE_CHANNEL_PLUGIN_KEY;
if (pluginKey)
	import("@channel.io/channel-web-sdk-loader").then((sdk) => {
		sdk.loadScript();
		sdk.boot({ pluginKey });
	});
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
