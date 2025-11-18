// app/index.tsx
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChatListItem } from "../components/ChatListItem";
import { useMockChats } from "../hooks/useMockChats";


export default function ChatListScreen() {
  const router = useRouter();
  const chats = useMockChats();

  return (
    <LinearGradient
      colors={["#ffffff", "#F4F4F5"]}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.container}>
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatListItem
              chat={item}
              onPress={() => router.push(`/chat/${item.id}`)}
            />
          )}
          contentContainerStyle={{ paddingTop: 90 }}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
});