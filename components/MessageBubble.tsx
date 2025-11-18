// components/MessageBubble.tsx
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Message } from "../hooks/useMockChat";

type Props = {
  message: Message;
  isOwn: boolean;
};

export function MessageBubble({ message, isOwn }: Props) {
  return (
    <View
      style={[
        styles.container,
        isOwn ? styles.containerOwn : styles.containerOther,
      ]}
    >
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {!isOwn && (
          <Text style={styles.sender}>{message.senderId}</Text>
        )}
        <Text style={styles.text}>{message.text}</Text>
        <Text style={styles.time}>{message.createdAt}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    marginVertical: 5,
    flexDirection: "row",
  },
  containerOwn: {
    justifyContent: "flex-end",
  },
  containerOther: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  bubbleOwn: {
    backgroundColor: "#E34A4A",
    borderBottomRightRadius: 6,
  },
  bubbleOther: {
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#e0e0e0",
  },
  sender: {
    fontSize: 11,
    color: "#E34A4A",
    fontWeight: "600",
    marginBottom: 4,
  },
  text: {
    color: "#222",
    fontSize: 16,
  },
  time: {
    fontSize: 11,
    color: "#777",
    marginTop: 4,
    alignSelf: "flex-end",
  },
});