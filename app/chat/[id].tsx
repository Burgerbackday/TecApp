// app/chat/[id].tsx
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useState } from "react";
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { MessageBubble } from "../../components/MessageBubble";
import { useMockChat } from "../../hooks/useMockChat";

import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { messages, sendMessage, otherUserName, currentUserId } = useMockChat(
    id ?? "general"
  );
  const [text, setText] = useState("");

  React.useEffect(() => {
    navigation.setOptions({ title: otherUserName });
  }, [navigation, otherUserName]);

  const handleSend = () => {
    sendMessage(text);
    setText("");
  };

  return (
    <LinearGradient colors={["#ffffff", "#F4F4F5"]} style={{ flex: 1 }}>
      <SafeAreaView
        style={{
          flex: 1,
          paddingTop: insets.top + 10,
        }}
      >
        <KeyboardAvoidingView
          style={styles.root}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
      <View style={styles.listContainer}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isOwn={item.senderId === currentUserId}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Escribe un mensaje..."
        />
        <TouchableOpacity
          onPress={handleSend}
          style={{
            backgroundColor: "#E34A4A",
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "white", fontSize: 18 }}>➤</Text>
        </TouchableOpacity>
      </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 8,
  },
  inputRow: {
  flexDirection: "row",
  paddingHorizontal: 12,
  paddingVertical: 10,
  backgroundColor: "transparent",
  alignItems: "center",
},
  input: {
  flex: 1,
  backgroundColor: "#ffffff",
  borderRadius: 22,
  paddingHorizontal: 14,
  paddingVertical: 10,
  marginRight: 10,
  shadowColor: "#000",
  shadowOpacity: 0.05,
  shadowRadius: 5,
  shadowOffset: { width: 0, height: 2 },
},
});