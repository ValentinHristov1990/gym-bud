import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import * as Location from "expo-location";

export function useUserLocation(mapRef) {
  const [userLocation, setUserLocation] = useState(null);
  const [locationDenied, setLocationDenied] = useState(false);

  const fetchCurrentLocation = useCallback(
    async (isActive = () => true) => {
      try {
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!isActive() || !current?.coords) return;

        const coords = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        };

        setUserLocation(coords);
        setLocationDenied(false);
        mapRef.current?.animateToRegion(
          {
            latitude: coords.latitude,
            longitude: coords.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          },
          400,
        );
      } catch {
        if (isActive()) setLocationDenied(true);
      }
    },
    [mapRef],
  );

  useEffect(() => {
    let active = true;
    const isActive = () => active;

    async function initLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          if (active) setLocationDenied(true);
          return;
        }

        await fetchCurrentLocation(isActive);
      } catch {
        if (active) setLocationDenied(true);
      }
    }

    initLocation();

    const subscription = AppState.addEventListener(
      "change",
      async (nextState) => {
        if (nextState !== "active" || !active) return;

        try {
          const { status } = await Location.getForegroundPermissionsAsync();

          if (status === "granted") {
            setLocationDenied(false);
            await fetchCurrentLocation(isActive);
          } else {
            setLocationDenied(true);
          }
        } catch {
          if (active) setLocationDenied(true);
        }
      },
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, [fetchCurrentLocation]);

  return { userLocation, locationDenied };
}
