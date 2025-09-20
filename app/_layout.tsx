import "../global.css";
import { Stack } from "expo-router";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { PaperProvider } from "react-native-paper";

function RootLayoutNav() {
  const { role, loading } = useAuth();

  if (loading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {role === "consultant" ? (
        <Stack.Screen name="consultant-rooms" options={{ title: "My Rooms" }} />
      ) : (
        <Stack.Screen name="index" options={{ title: "" }} />
      )}
      <Stack.Screen name="chat" options={{ headerShown: true }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        <AuthProvider>
          <RootLayoutNav />
        </AuthProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}
