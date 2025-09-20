import React, { useRef, useState, useEffect } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { Modalize } from "react-native-modalize";
import { Ionicons } from "@expo/vector-icons";
import Input from "../ui/input";
import Button from "../ui/button";
import { setToken } from "../../lib/auth";
import { useAuth } from "../../context/AuthContext";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AuthSheet({ visible, onClose, onSuccess }: Props) {
  const modalRef = useRef<Modalize>(null);
  const { loadRole } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login"); // 👈 حالت

  // کنترل نمایش
  useEffect(() => {
    if (visible) {
      modalRef.current?.open();
    } else {
      modalRef.current?.close();
    }
  }, [visible]);

  const submit = async () => {
    try {
      setLoading(true);
      const url =
        mode === "login"
          ? "http://192.168.8.105:4000/auth/login"
          : "http://192.168.8.105:4000/auth/register";

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `${mode} failed`);
      }

      const data = await res.json();
      await setToken(data.token);
      await loadRole();
      onSuccess();
      onClose();
    } catch (err: any) {
      Alert.alert(
        mode === "login" ? "Login Failed" : "Register Failed",
        err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modalize
      ref={modalRef}
      onClosed={onClose}
      withHandle={false}
      modalHeight={500}
      modalStyle={{
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
      }}
    >
      <View>
        {/* Custom Drag Handle */}
        <View className="w-12 h-1.5 bg-gray-300 rounded-full self-center mb-4" />

        {/* Header */}
        <View className="flex-row items-center justify-center mb-4">
          <Ionicons name="lock-closed-outline" size={24} color="#FEA405" />
          <Text className="text-lg font-bold ml-2 text-[#FEA405]">
            {mode === "login" ? "Login Required" : "Register Account"}
          </Text>
        </View>

        {/* Inputs */}
        <View className="space-y-3 mb-6">
          <Input
            placeholder="Email"
            value={email.toLowerCase()}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <Input
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        {/* Buttons */}
        <Button
          title={
            loading ? "Loading..." : mode === "login" ? "Login" : "Register"
          }
          variant="primary"
          onPress={submit}
        />

        {/* Switch Mode */}
        <Pressable
          onPress={() => setMode(mode === "login" ? "register" : "login")}
          className="items-center mt-3"
        >
          <Text className="text-[#FEA405] font-semibold">
            {mode === "login"
              ? "Don't have an account? Register"
              : "Already have an account? Login"}
          </Text>
        </Pressable>

        <Pressable onPress={onClose} className="items-center mt-4">
          <Text className="text-gray-500">Cancel</Text>
        </Pressable>
      </View>
    </Modalize>
  );
}
