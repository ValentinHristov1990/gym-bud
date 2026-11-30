import { Alert, Linking } from "react-native";

export const DEFAULT_REGION = {
  latitude: 42.5048,
  longitude: 27.4626,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

async function openNavigationUrl(url, fallbackUrl) {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
      return;
    }
    if (fallbackUrl) {
      await Linking.openURL(fallbackUrl);
      return;
    }
    Alert.alert("Navigation unavailable", "Could not open maps app.");
  } catch {
    Alert.alert("Navigation failed", "Could not launch navigation.");
  }
}

export function openInGoogleMaps(latitude, longitude) {
  return openNavigationUrl(
    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`,
  );
}

export function openInWaze(latitude, longitude) {
  return openNavigationUrl(
    `waze://?ll=${latitude},${longitude}&navigate=yes`,
    `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`,
  );
}
