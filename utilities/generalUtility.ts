import AsyncStorage from "@react-native-async-storage/async-storage";
import { disconnectSocket, connectToSocket } from "./server";

export const setToken = async (token: string) => {
  try {
    await AsyncStorage.setItem("token", token);
  } catch (e) {
    console.error("Failed to save token", e);
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem("token");

    return token;
  } catch (e) {
    console.error("Failed to fetch token", e);
    return null;
  }
};

export const removeToken = async () => {
  try {
    await AsyncStorage.removeItem("token");
    disconnectSocket();
  } catch (e) {
    console.error("Failed to remove token", e);
  }
};

export const setUser = async (user: any) => {
  try {
    const userJson = JSON.stringify(user);
    await AsyncStorage.setItem("user", userJson);
  } catch (e) {
    console.error("Failed to save user", e);
  }
};

export const getUser = async (): Promise<any | null> => {
  try {
    const userJson = await AsyncStorage.getItem("user");
    return userJson ? JSON.parse(userJson) : null;
  } catch (e) {
    console.error("Failed to fetch user", e);
    return null;
  }
};

export const removeUser = async () => {
  try {
    await AsyncStorage.removeItem("user");
  } catch (e) {
    console.error("Failed to remove user", e);
  }
};

export const initializeSocketConnection = async () => {
  const token = await getToken();
  if (token) {
    connectToSocket(token); // Connect to WebSocket if token exists
  }
};
