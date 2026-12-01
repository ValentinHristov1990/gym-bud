import {
    Image,
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { COLORS } from "../theme/theme";

const bgImage = require("../asserts/bg-img.jpg");

export default function AuthScreenLayout({ children }) {
    return (
        <KeyboardAvoidingView behavior="height" style={styles.screen}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.topHalf}>
                    <Image
                        source={bgImage}
                        style={styles.image}
                        resizeMode="cover"
                    />
                </View>

                <View style={styles.bottomHalf}>{children}</View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
    },
    topHalf: {
        minHeight: 220,
        flex: 1,
    },
    image: {
        width: "100%",
        height: "100%",
    },
    bottomHalf: {
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 16,
        backgroundColor: COLORS.background,
    },
});