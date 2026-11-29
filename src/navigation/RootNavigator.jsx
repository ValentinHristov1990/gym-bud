import { createStackNavigator } from "@react-navigation/stack";
import { useAuth } from "../context/AuthContext";
import LoadingScreen from "../components/LoadingScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import TabsNavigator from "./TabsNavigator";
import { COLORS } from "../theme/theme";

const RootStack = createStackNavigator();

export default function RootNavigator() {
    const { session, loading } = useAuth();

    if (loading) {
        return <LoadingScreen />;
    }

    return (
        <RootStack.Navigator
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: COLORS.background },
            }}
        >
            {session ? (
                <RootStack.Screen name="MainTabs" component={TabsNavigator} />
            ) : (
                <>
                    <RootStack.Screen name="Login" component={LoginScreen} />
                    <RootStack.Screen name="Register" component={RegisterScreen} />
                </>
            )}
        </RootStack.Navigator>
    );
}