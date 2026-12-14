import * as ImagePicker from "expo-image-picker";
import type { LocalImage } from "./api";

export type Picked = LocalImage & { width: number; height: number };

/** Opens the phone camera for one photo (e.g. a printed floor plan). Returns [] when cancelled. */
export async function takePhoto(): Promise<Picked[]> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) throw new Error("Camera access is off. Turn it on in Settings to take a photo.");
  return toPicked(await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.9 }));
}

/** Opens the photo library. Returns [] when the user cancels or denies access. */
export async function pickImages(multiple: boolean): Promise<Picked[]> {
  return toPicked(await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: multiple,
    quality: 1,
    // iPhone photos are often HEIC; ask iOS for a JPEG copy, which the API accepts.
    preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
  }));
}

function toPicked(res: ImagePicker.ImagePickerResult): Picked[] {
  if (res.canceled) return [];
  return res.assets.map((a, i) => ({
    uri: a.uri,
    width: a.width,
    height: a.height,
    type: a.mimeType ?? "image/jpeg",
    name: a.fileName ?? `photo-${Date.now()}-${i}.jpg`,
  }));
}

/** 360 photos are equirectangular: twice as wide as tall. */
export const looksLike360 = (p: { width: number; height: number }) => Math.abs(p.width / p.height - 2) < 0.05;
