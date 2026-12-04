import { useEffect } from "react";
import { BackHandler } from "react-native";

export function usePickBackHandler(enabled, onBack) {
  useEffect(() => {
    if (!enabled || typeof onBack !== "function") return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBack,
    );

    return () => {
      subscription.remove();
    };
  }, [enabled, onBack]);
}
