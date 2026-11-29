import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import TabsNavigator from "./navigation/TabsNavigator";
import { COLORS, GymBudTheme } from "./theme/theme";

const RootStack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer theme={GymBudTheme}>
      <StatusBar style="light" backgroundColor={COLORS.background} />
      <RootStack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: COLORS.background },
        }}
      >
        <RootStack.Screen name="Login" component={LoginScreen} />
        <RootStack.Screen name="Register" component={RegisterScreen} />
        <RootStack.Screen name="MainTabs" component={TabsNavigator} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}