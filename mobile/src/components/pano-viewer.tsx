import { Asset } from "expo-asset";
import { File } from "expo-file-system";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { WebView } from "react-native-webview";
import { API_URL } from "@/lib/auth";
import { colors } from "@/lib/theme";

// Same viewer as the website (Photo Sphere Viewer), bundled into the app by scripts/build-viewer.mjs so it works offline.
let viewerCode: Promise<{ js: string; css: string }> | null = null;
function loadViewer() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro assets are required, not imported.
  viewerCode ??= Asset.loadAsync(require("../../assets/viewer/psv.txt")).then(async ([a]) => JSON.parse(await new File(a.localUri ?? a.uri).text()));
  return viewerCode;
}

const html = ({ js, css }: { js: string; css: string }, src: string) => `<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${css}html,body,#v{margin:0;height:100%;background:${colors.ink}}</style>
<script>${js.replace(/<\/script/gi, "<\\/script")}</script>
</head><body><div id="v"></div>
<script>new PSV.Viewer({ container: "v", panorama: ${JSON.stringify(src)}, navbar: false, defaultZoomLvl: 0, mousewheel: false, loadingTxt: "" });</script>
</body></html>`;

/** Drag to look around a 360 photo. `src` is an /uploads/... path on the API. */
export function PanoViewer({ src }: { src: string }) {
  const [code, setCode] = useState<{ js: string; css: string } | null>(null);
  useEffect(() => {
    loadViewer().then(setCode);
  }, []);

  if (!code)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.ink }}>
        <ActivityIndicator color={colors.lilac} />
      </View>
    );

  return (
    <WebView
      // Served "from" the API host so the photo loads same-origin (no CORS needed for WebGL).
      source={{ html: html(code, src), baseUrl: API_URL }}
      originWhitelist={["*"]}
      style={{ flex: 1, backgroundColor: colors.ink }}
      scrollEnabled={false}
      bounces={false}
    />
  );
}
