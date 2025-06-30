import { Stack } from "expo-router";
import React from "react";

export default () => {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="detail" options={{ headerShown: false }} />
      <Stack.Screen name="detail-log" options={{ headerShown: false }} />
    </Stack>
  );
};
