import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ActivityIndicator, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { API_URL } from "@/lib/auth";
import { colors } from "@/lib/theme";

// Same viewer as the website (Photo Sphere Viewer + markers and virtual tour plugins), bundled into the app by
// scripts/build-viewer.mjs so it works offline. It runs in a web view and talks to React Native with postMessage.
let viewerCode: Promise<{ js: string; css: string }> | null = null;
function loadViewer() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro assets are required, not imported.
  viewerCode ??= Asset.loadAsync(require("../../assets/viewer/psv.txt")).then(async ([a]) => JSON.parse(await new File(a.localUri ?? a.uri).text()));
  return viewerCode;
}

export type Door = { id: string; yaw: number; pitch: number; label: string };
export type TourRoom = { id: string; name: string; imageUrl: string; doors: { targetId: string; yaw: number; pitch: number }[] };
type Config = { mode: "room"; src: string; doors: Door[] } | { mode: "tour"; rooms: TourRoom[]; startId: string };
export type ViewerHandle = { go: (roomId: string) => void; play: (on: boolean) => void };

// Runs inside the web view. Kept as plain JS (no build step), so it only uses what the bundle exposes on window.PSV.
const script = `
const post = (m) => window.ReactNativeWebView.postMessage(JSON.stringify(m));
const doorHtml = (label) => '<div class="door"><span>→</span><b>' + label.replace(/[<&]/g, "") + '</b></div>';
const toMarkers = (doors) => doors.map((d) => ({ id: d.id, position: { yaw: d.yaw, pitch: d.pitch }, html: doorHtml(d.label), anchor: "center center" }));
const base = { container: "v", navbar: false, loadingTxt: "", touchmoveTwoFingers: false, mousewheel: false };
if (cfg.mode === "room") {
  const v = new PSV.Viewer({ ...base, panorama: cfg.src, defaultZoomLvl: 0, plugins: [[PSV.MarkersPlugin, { markers: toMarkers(cfg.doors) }]] });
  const m = v.getPlugin(PSV.MarkersPlugin);
  window.setDoors = (doors) => m.setMarkers(toMarkers(doors));
  v.addEventListener("click", ({ data }) => {
    if (!data.rightclick && !data.target?.closest?.(".psv-marker")) post({ type: "tap", yaw: data.yaw, pitch: data.pitch });
  });
  m.addEventListener("select-marker", ({ marker }) => post({ type: "door", id: marker.id }));
} else {
  const v = new PSV.Viewer({ ...base, defaultZoomLvl: 20, plugins: [PSV.MarkersPlugin, [PSV.VirtualTourPlugin, {
    ...PSV.walkOptions(() => v), startNodeId: cfg.startId,
    nodes: cfg.rooms.map((r) => ({ id: r.id, panorama: r.imageUrl, name: r.name, links: r.doors.map((d) => ({ nodeId: d.targetId, position: { yaw: d.yaw, pitch: d.pitch }, data: { name: cfg.rooms.find((x) => x.id === d.targetId)?.name } })) })),
  }]] });
  const tour = v.getPlugin(PSV.VirtualTourPlugin);
  tour.addEventListener("node-changed", (e) => post({ type: "room", id: e.node.id }));
  const points = cfg.rooms.map((r) => ({ id: r.id, links: r.doors.map((d) => ({ nodeId: d.targetId, position: { yaw: d.yaw, pitch: d.pitch } })) }));
  const seen = new Set();
  let stop = null;
  window.go = (id) => { stop?.(); tour.setCurrentNode(id); };
  window.play = (on) => {
    stop?.();
    if (!on) return;
    stop = PSV.playTour(v, tour, points, seen, () => { stop = null; post({ type: "stopped" }); });
  };
}`;

const html = ({ js, css }: { js: string; css: string }, cfg: Config) => `<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${css}html,body,#v{margin:0;height:100%;background:${colors.ink}}
.psv-virtual-tour-arrows{overflow:clip}
.floor-ring{display:grid;place-items:center;border:0;background:none;padding:0}
.floor-ring span{border:5px solid #fff;border-radius:50%;background:${colors.peri}bf;box-shadow:0 2px 10px rgba(0,0,0,.45)}
.door{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
.door span{display:grid;place-items:center;width:44px;height:44px;border-radius:999px;background:${colors.peri};color:${colors.ink};border:3px solid #fff;font:700 22px system-ui;box-shadow:0 6px 16px rgba(0,0,0,.4)}
.door b{background:${colors.ink};color:#fff;font:600 11px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;padding:3px 7px;white-space:nowrap}</style>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</head><body><div id="v"></div>
<script>const cfg = ${JSON.stringify(cfg).replace(/</g, "\\u003c")};${script}</script>
</body></html>`;

type Props = {
  config: Config;
  onTap?: (yaw: number, pitch: number) => void;
  onDoor?: (id: string) => void;
  onRoom?: (id: string) => void;
  /** Play ended, or was interrupted by a touch. */
  onStopped?: () => void;
  ref?: Ref<ViewerHandle>;
};

/** Drag to look around. "room" mode shows door markers and reports taps; "tour" mode is the client walk-through. */
export function PanoViewer({ config, onTap, onDoor, onRoom, onStopped, ref }: Props) {
  const [code, setCode] = useState<{ js: string; css: string } | null>(null);
  const web = useRef<{ injectJavaScript: (js: string) => void }>(null);
  // The page is built once per photo/tour; later door changes are pushed in, so the view doesn't reload and lose its angle.
  const [initial] = useState(config);

  useEffect(() => {
    loadViewer().then(setCode);
  }, []);

  const doors = config.mode === "room" ? config.doors : null;
  useEffect(() => {
    if (doors) web.current?.injectJavaScript(`window.setDoors && window.setDoors(${JSON.stringify(doors)}); true;`);
  }, [doors]);

  useImperativeHandle(
    ref,
    () => ({
      go: (id) => web.current?.injectJavaScript(`window.go && window.go(${JSON.stringify(id)}); true;`),
      play: (on) => web.current?.injectJavaScript(`window.play && window.play(${on}); true;`),
    }),
    [],
  );

  function onMessage(e: WebViewMessageEvent) {
    const m = JSON.parse(e.nativeEvent.data) as { type: string; id?: string; yaw?: number; pitch?: number };
    if (m.type === "tap") onTap?.(m.yaw!, m.pitch!);
    else if (m.type === "door") onDoor?.(m.id!);
    else if (m.type === "room") onRoom?.(m.id!);
    else if (m.type === "stopped") onStopped?.();
  }

  if (!code)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.ink }}>
        <ActivityIndicator color={colors.lilac} />
      </View>
    );

  return (
    <WebView
      // The package types WebView as a plain function component, but it forwards a ref with injectJavaScript.
      {...({ ref: web } as object)}
      // Served "from" the API host so the photos load same-origin (no CORS needed for WebGL).
      source={{ html: html(code, initial), baseUrl: API_URL }}
      originWhitelist={["*"]}
      onMessage={onMessage}
      style={{ flex: 1, backgroundColor: colors.ink }}
      scrollEnabled={false}
      bounces={false}
    />
  );
}
