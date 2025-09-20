// TopicCard.tsx
import React from "react";
import { Pressable, Text } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  title: string;
  icon: string;
  onPress: () => void;
};

export function TopicCard({ title, icon, onPress }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withSpring(0.95, { damping: 10, stiffness: 200 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 10, stiffness: 200 });
      }}
      onPress={onPress}
      style={[animatedStyle, { borderRadius: 16, overflow: "hidden" }]}
    >
      <LinearGradient
        colors={["#FEA405", "#FFCF70"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          padding: 20,
          alignItems: "center",
          borderRadius: 16,
          shadowColor: "#FEA405",
          shadowOpacity: 0.3,
          shadowRadius: 6,
          elevation: 5,
        }}
      >
        <Ionicons name={icon as any} size={28} color="#fff" />
        <Text className="text-white font-semibold mt-3">{title}</Text>
      </LinearGradient>
    </AnimatedPressable>
  );
}
