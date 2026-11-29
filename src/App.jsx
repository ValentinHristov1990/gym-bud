import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { AuthProvider } from "./context/AuthContext";
import RootNavigator from "./navigation/RootNavigator";
import { COLORS, GymBudTheme } from "./theme/theme";

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={GymBudTheme}>
        <StatusBar style="light" backgroundColor={COLORS.background} />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}