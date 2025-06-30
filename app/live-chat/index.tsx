import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { Colors } from "@/constants/Colors";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  View,
} from "react-native";
import {
  SafeAreaInsetsContext,
  SafeAreaProvider,
} from "react-native-safe-area-context";

const LiveChat = () => {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const [messages, setMessages] = useState([
    { id: 1, user: "User", text: "Hello!" },
    {
      id: 2,
      user: "Support",
      text: "Hi! I’m your AI Assistant.",
    },
    {
      id: 3,
      user: "Support",
      text: "How can I help you today?",
    },
  ]);
  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: messages.length + 1,
        user: "User",
        text: newMessage,
      };
      setMessages([...messages, message]);
      setNewMessage(""); // Reset the input field after sending the message
    }
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: Colors.dark.layoutBgColor }}>
      <SafeAreaView>
        <MainHeader
          title={"Live Chat"}
          showBackButton={true}
          showIcons={false}
        />
        <ThemedView style={styles.chatBox}>
          {/* <Text style={styles.header}>Live Chat</Text> */}
          <ScrollView style={styles.messagesContainer}>
            {messages.map((msg) => (
              <ThemedView
                key={msg.id}
                style={
                  msg.user === "User"
                    ? styles.userMessage
                    : styles.supportMessage
                }
              >
                {msg.user !== "User" && (
                  <View style={{ marginRight: 10, marginTop: -4 }}>
                    <FontAwesome5 name="robot" size={24} color="white" />
                  </View>
                )}

                <Text style={styles.messageText}>
                  <Text>{msg.text}</Text>
                  {/* <Text> How can I help you today?</Text> */}
                </Text>
              </ThemedView>
            ))}
          </ScrollView>
          <ThemedView style={styles.inputContainer}>
            <TextInput
              placeholderTextColor={"white"}
              style={styles.input}
              editable={false}
              placeholder="Type your message"
              value={newMessage}
              onChangeText={setNewMessage}
            />
            <TouchableOpacity
              disabled={true}
              style={styles.sendButton}
              onPress={handleSendMessage}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  chatBox: {
    width: "100%",
    height: "90%",
    borderRadius: 10,
    shadowColor: "#000",

    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    overflow: "hidden",
    flexDirection: "column",
  },
  header: {
    backgroundColor: "#0084ff",
    color: "#fff",
    padding: 15,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  messagesContainer: {
    flex: 1,
    padding: 10,
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "black",
    borderRadius: 15,
    flexDirection: "row",
    padding: 10,
    marginBottom: 10,
    maxWidth: "65%",
  },
  supportMessage: {
    alignSelf: "flex-start",
    backgroundColor: "black",
    flexDirection: "row",
    borderRadius: 15,
    padding: 10,
    paddingRight: 10,
    marginBottom: 10,
    width: "75%",
  },
  messageText: {
    fontSize: 16,
    color: "white",
  },
  sender: {
    fontWeight: "bold",
  },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  input: {
    flex: 1,
    padding: 10,
    color: "white",
    borderRadius: 20,
    borderColor: "#ddd",
    borderWidth: 1,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: Colors.dark.tint,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  sendButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default LiveChat;
