import { BlurView } from "expo-blur";
import { Stack } from "expo-router";
import { Platform } from "react-native";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerTransparent: true,
        headerBackground: () => (
          <BlurView
            intensity={Platform.OS === "ios" ? 60 : 20}
            tint="light"
            style={{ flex: 1 }}
          />
        ),
        headerTitleStyle: {
          color: "#E34A4A",
          fontWeight: "600",
        },
        contentStyle: {
          backgroundColor: "#F4F4F5",
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: "TecApp" }} />
      <Stack.Screen name="chat/[id]" options={{ title: "Chat" }} />
    </Stack>
  );
}