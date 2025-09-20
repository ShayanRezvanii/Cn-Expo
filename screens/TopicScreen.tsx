// src/screens/TopicScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, Dimensions } from "react-native";
import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "expo-router";
import { getToken } from "../lib/auth";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AuthSheet from "@/components/Modals/AuthModal";
import { TopicCard } from "@/components/ui/Cards/TopicCard";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const { width } = Dimensions.get("window");

const TOPICS = [
  { title: "Psychology", icon: "bulb-outline" },
  { title: "Career", icon: "briefcase-outline" },
  { title: "Personal Finance", icon: "wallet-outline" },
  { title: "Self Growth", icon: "trending-up-outline" },
  { title: "Education", icon: "school-outline" },
];

export default function TopicScreen() {
  const [authVisible, setAuthVisible] = useState(false);
  const { role, logout } = useAuth();
  const router = useRouter();

  const createRoom = async (topic: string) => {
    const token = await getToken();
    if (!token) {
      setAuthVisible(true); // 👈 لاگین لازم
      return null;
    }

    const res = await fetch("http://192.168.8.105:4000/rooms", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ topic }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.id;
  };

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (!token) setAuthVisible(true);
    })();
  }, []);

  return (
    <LinearGradient colors={["#fff7e6", "#fff"]} style={{ flex: 1 }}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 mt-24">
        <Text className="text-7xl font-extrabold text-[#FEA405]">CN</Text>
        {role && (
          <Pressable onPress={logout}>
            <Ionicons name="log-out-outline" size={26} color="#FE4D4D" />
          </Pressable>
        )}
      </View>

      <Text className="text-lg text-gray-500 text-left mt-2 px-6 mb-6">
        Pick a topic, start a conversation
      </Text>

      {/* Topic Cards */}
      <FlatList
        data={TOPICS}
        keyExtractor={(x) => x.title}
        numColumns={2}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInUp.delay(index * 120).springify()}
            style={{
              width: (width - 48) / 2,
              marginBottom: 16,
            }}
          >
            <TopicCard
              title={item.title}
              icon={item.icon}
              onPress={async () => {
                const roomId = await createRoom(item.title);
                if (roomId) {
                  router.push({
                    pathname: "/chat",
                    params: { topic: item.title, roomId },
                  });
                }
              }}
            />
          </Animated.View>
        )}
      />

      {/* 👇 Auth Sheet پایین صفحه */}
      <AuthSheet
        visible={authVisible}
        onClose={() => setAuthVisible(false)}
        onSuccess={() => setAuthVisible(false)}
      />
    </LinearGradient>
  );
}
