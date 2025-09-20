// src/screens/ConsultantRooms.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { getToken } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

type Room = {
  id: string;
  topic: string;
  createdAt: string;
  owner: {
    email: string;
  };
};

export default function ConsultantRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchRooms = async () => {
      const token = await getToken();
      const res = await fetch(
        "http://192.168.8.105:4000/rooms/consultant/my-rooms",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) return;
      const data = await res.json();
      setRooms(data);
    };

    fetchRooms();
  }, []);

  return (
    <View className="flex-1 p-4 bg-white">
      {/* Header */}
      <View className="flex flex-row justify-between px-2 items-center py-20">
        <Text className="text-2xl text-[#FEA405] font-bold">My Chats</Text>

        <Pressable
          onPress={async () => {
            await logout(); // اول توکن پاک میشه
            router.replace("/"); // بعد بره صفحه اصلی (یا هر صفحه‌ای که بخوای)
          }}
        >
          <Ionicons name="log-out-outline" size={26} color="#FE4D4D" />
        </Pressable>
      </View>

      {/* Rooms List */}

      <FlatList
        data={rooms}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => (
          <Pressable
            className="p-4 border border-neutral-200 rounded-xl bg-[#fff7e6] mb-3"
            onPress={() =>
              router.push({
                pathname: "/chat",
                params: { topic: item.topic, roomId: item.id },
              })
            }
          >
            <Text className="text-lg text-[#FEA405] font-bold mb-1">
              {item.topic}
            </Text>

            {/* 👇 اینطوری safe میشه */}
            <Text className="text-sm text-gray-600">
              {item.owner?.email || "Unknown"}
            </Text>

            <Text className="text-xs text-gray-400 mt-1">
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
