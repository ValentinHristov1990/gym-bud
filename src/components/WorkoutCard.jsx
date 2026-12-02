import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { WORKOUT_ANIMATIONS } from "../constants/workoutAnimations";
import { COLORS, WORKOUT_LIST_STYLES } from "../theme/theme";

export default function WorkoutCard({
    workout,
    onPress,
    onToggleComplete,
    onDelete,
    pickedLocation = null,
    isAssigning = false,
    isUpdatingStatus = false,
    disabled = false,
    animateEnterFromRight = false,
    animateEnterFromLeft = false,
    animatePromoted = false,
}) {
    const isCompleted = Boolean(workout.completed);
    const { useNativeDriver } = WORKOUT_ANIMATIONS;

    const initialOffsetX = animateEnterFromRight
        ? WORKOUT_ANIMATIONS.enterOffsetX
        : animateEnterFromLeft
            ? -WORKOUT_ANIMATIONS.enterOffsetX
            : 0;

    const translateX = useRef(new Animated.Value(initialOffsetX)).current;
    const opacity = useRef(
        new Animated.Value(
            animateEnterFromRight || animateEnterFromLeft || animatePromoted ? 0 : 1
        )
    ).current;
    const borderPulse = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!animateEnterFromRight && !animateEnterFromLeft) return;

        Animated.parallel([
            Animated.timing(translateX, {
                toValue: 0,
                duration: WORKOUT_ANIMATIONS.enterDurationMs,
                useNativeDriver,
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: WORKOUT_ANIMATIONS.enterDurationMs,
                useNativeDriver,
            }),
        ]).start();
    }, [
        animateEnterFromLeft,
        animateEnterFromRight,
        opacity,
        translateX,
        useNativeDriver,
    ]);

    useEffect(() => {
        if (!animatePromoted) return;

        Animated.timing(opacity, {
            toValue: 1,
            duration: WORKOUT_ANIMATIONS.promotedFadeInMs,
            useNativeDriver,
        }).start();

        const flashSteps = Array.from(
            { length: WORKOUT_ANIMATIONS.borderFlashRepeatCount },
            () => [
                Animated.timing(borderPulse, {
                    toValue: 1,
                    duration: WORKOUT_ANIMATIONS.borderFlashInMs,
                    useNativeDriver: false,
                }),
                Animated.timing(borderPulse, {
                    toValue: 0,
                    duration: WORKOUT_ANIMATIONS.borderFlashOutMs,
                    useNativeDriver: false,
                }),
            ]
        ).flat();

        Animated.sequence(flashSteps).start();
    }, [animatePromoted, borderPulse, opacity, useNativeDriver]);

    const animatedBorderColor = borderPulse.interpolate({
        inputRange: [0, 1],
        outputRange: [COLORS.border, COLORS.borderFlash],
    });

    function handleActionPress(event) {
        event?.stopPropagation?.();
        if (disabled || isUpdatingStatus) return;

        const targetX = !isCompleted
            ? WORKOUT_ANIMATIONS.completeExitOffsetX
            : WORKOUT_ANIMATIONS.undoExitOffsetX;

        Animated.parallel([
            Animated.timing(translateX, {
                toValue: targetX,
                duration: WORKOUT_ANIMATIONS.exitDurationMs,
                useNativeDriver,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: WORKOUT_ANIMATIONS.exitDurationMs,
                useNativeDriver,
            }),
        ]).start(({ finished }) => {
            if (finished) {
                onToggleComplete?.(workout, !isCompleted);
            }
        });
    }

    function handleDeletePress(event) {
        event?.stopPropagation?.();
        if (disabled || isUpdatingStatus) return;
        onDelete?.(workout);
    }

    return (
        <Animated.View
            style={{
                opacity,
                transform: [{ translateX }],
            }}
        >
            <Animated.View
                style={[
                    WORKOUT_LIST_STYLES.card,
                    isCompleted && WORKOUT_LIST_STYLES.cardCompleted,
                    pickedLocation && !isCompleted && WORKOUT_LIST_STYLES.cardSelectable,
                    animatePromoted && { borderColor: animatedBorderColor },
                ]}
            >
                <Pressable
                    style={({ pressed }) => [
                        WORKOUT_LIST_STYLES.cardInner,
                        pressed && !disabled && WORKOUT_LIST_STYLES.cardPressed,
                    ]}
                    onPress={() => onPress?.(workout)}
                    disabled={disabled}
                >
                    <View style={WORKOUT_LIST_STYLES.cardRow}>
                        <View style={WORKOUT_LIST_STYLES.cardMain}>
                            <Text
                                style={[
                                    WORKOUT_LIST_STYLES.cardTitle,
                                    isCompleted && WORKOUT_LIST_STYLES.cardTitleCompleted,
                                ]}
                            >
                                {workout.title}
                            </Text>

                            <Text
                                style={[
                                    WORKOUT_LIST_STYLES.cardMeta,
                                    isCompleted && WORKOUT_LIST_STYLES.cardMetaCompleted,
                                ]}
                            >
                                {workout.schedule}
                            </Text>

                            <Text
                                style={[
                                    WORKOUT_LIST_STYLES.cardFocus,
                                    isCompleted && WORKOUT_LIST_STYLES.cardFocusCompleted,
                                ]}
                            >
                                {workout.focus}
                            </Text>

                            {pickedLocation && !isCompleted ? (
                                <Text style={styles.assignHint}>
                                    {isAssigning
                                        ? "Updating location..."
                                        : "Tap to set picked location"}
                                </Text>
                            ) : null}
                        </View>

                        {!pickedLocation ? (
                            <View style={WORKOUT_LIST_STYLES.cardActionsGroup}>
                                <Pressable
                                    style={({ pressed }) => [
                                        isCompleted
                                            ? WORKOUT_LIST_STYLES.undoButton
                                            : WORKOUT_LIST_STYLES.completeButton,
                                        (disabled || isUpdatingStatus) &&
                                        WORKOUT_LIST_STYLES.buttonDisabled,
                                        pressed && !disabled && WORKOUT_LIST_STYLES.cardPressed,
                                    ]}
                                    onPress={handleActionPress}
                                    disabled={disabled || isUpdatingStatus}
                                    hitSlop={6}
                                >
                                    <Text
                                        style={
                                            isCompleted
                                                ? WORKOUT_LIST_STYLES.undoButtonText
                                                : WORKOUT_LIST_STYLES.completeButtonText
                                        }
                                    >
                                        {isCompleted ? "Undo" : "Complete"}
                                    </Text>
                                </Pressable>

                                {isCompleted ? (
                                    <Pressable
                                        style={({ pressed }) => [
                                            WORKOUT_LIST_STYLES.deleteMiniButton,
                                            (disabled || isUpdatingStatus) &&
                                            WORKOUT_LIST_STYLES.buttonDisabled,
                                            pressed && !disabled && WORKOUT_LIST_STYLES.cardPressed,
                                        ]}
                                        onPress={handleDeletePress}
                                        disabled={disabled || isUpdatingStatus}
                                        hitSlop={6}
                                        accessibilityLabel={`Delete ${workout.title}`}
                                    >
                                        <Text style={WORKOUT_LIST_STYLES.deleteMiniButtonText}>
                                            Delete
                                        </Text>
                                    </Pressable>
                                ) : null}
                            </View>
                        ) : null}
                    </View>
                </Pressable>
            </Animated.View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    assignHint: {
        fontSize: 12,
        color: COLORS.accent,
        fontWeight: "600",
        marginTop: 8,
    },
});