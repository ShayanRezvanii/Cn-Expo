// src/screens/ChatScreen.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { getToken } from "../lib/auth";
import Input from "../components/ui/input";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AuthSheet from "@/components/Modals/AuthModal";
import { LinearGradient } from "expo-linear-gradient";

type Msg = {
  id: string;
  content: string;
  createdAt: string;
  from: "user" | "consultant";
};

export default function ChatScreen() {
  const { roomId, topic } = useLocalSearchParams<{
    roomId?: string;
    topic?: string;
  }>();
  const router = useRouter();

  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [authVisible, setAuthVisible] = useState(false);

  const fetchMessages = async () => {
    const token = await getToken();
    if (!token) {
      setAuthVisible(true);
      return;
    }
    const res = await fetch(
      `http://192.168.8.105:4000/rooms/${roomId}/messages`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) return;
    const data = await res.json();
    setMessages(data);
  };

  useEffect(() => {
    let isMounted = true; // فلگ

    const loadMessages = async () => {
      const token = await getToken();
      if (!token) {
        if (isMounted) setAuthVisible(true);
        return;
      }
      const res = await fetch(
        `http://192.168.8.105:4000/rooms/${roomId}/messages`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (isMounted) setMessages(data); // فقط اگه مونت شده
    };

    if (roomId) loadMessages();

    return () => {
      isMounted = false; // آن‌مونت شد
    };
  }, [roomId]);

  const send = async () => {
    if (!text.trim()) return;
    const token = await getToken();
    if (!token) {
      setAuthVisible(true);
      return;
    }
    const res = await fetch(
      `http://192.168.8.105:4000/rooms/${roomId}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: text }),
      }
    );
    if (!res.ok) return;
    const newMsg = await res.json();
    setMessages((prev) => [...prev, newMsg]);
    setText("");
    fetchMessages();
  };

  const endChat = async () => {
    const token = await getToken();
    if (!token) {
      setAuthVisible(true);
      return;
    }
    const res = await fetch(`http://192.168.8.105:4000/rooms/${roomId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) router.back();
  };

  const renderItem = ({ item }: { item: Msg }) => {
    const isUser = item.from === "user";
    return (
      <Animated.View
        entering={FadeInUp.duration(200)}
        className={`my-1 max-w-[75%] ${isUser ? "self-end" : "self-start"}`}
      >
        <LinearGradient
          colors={isUser ? ["#FEA405", "#FFB84D"] : ["#fff", "#fff"]}
          style={{
            padding: 10,
            borderRadius: 20,
            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowRadius: 3,
            borderWidth: isUser ? 0 : 1,
            borderColor: isUser ? "transparent" : "#ddd",
          }}
        >
          <Text style={{ color: isUser ? "#fff" : "#000", fontSize: 16 }}>
            {item.content}
          </Text>
          <Text
            style={{
              fontSize: 10,
              marginTop: 4,
              textAlign: "right",
              color: isUser ? "#fefefe" : "#999",
            }}
          >
            {new Date(item.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </LinearGradient>
      </Animated.View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff7e6" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between bg-[#FEA405] px-6 py-4 shadow-md">
        <Text className="text-lg font-bold text-white">{topic}</Text>
        <View className="w-6" />
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12 }}
      />

      <Pressable
        onPress={endChat}
        style={{
          padding: 10,
          backgroundColor: "#fee2e2",
          borderRadius: 20,
          alignSelf: "center",
          marginBottom: 8,
        }}
      >
        <Text style={{ color: "#dc2626", fontWeight: "bold" }}>End Chat</Text>
      </Pressable>

      {/* Input Bar */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "white",
          borderWidth: 1,
          borderColor: "#ddd",
          borderRadius: 25,
          marginHorizontal: 12,
          marginBottom: Platform.OS === "ios" ? 20 : 50,
          paddingHorizontal: 12,
          paddingVertical: 6,
        }}
      >
        <Input
          placeholder="Type your message…"
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          className="flex-1 mr-2"
        />
        <Pressable onPress={send} className="bg-[#FEA405] rounded-full p-2">
          <Ionicons name="send" size={20} color="white" />
        </Pressable>
      </View>

      <View className=" mb-14"></View>
      <AuthSheet
        visible={authVisible}
        onClose={() => setAuthVisible(false)}
        onSuccess={() => {}}
      />
    </KeyboardAvoidingView>
  );
}
