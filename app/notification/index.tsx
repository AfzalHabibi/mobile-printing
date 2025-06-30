import React, { useEffect } from "react";
import { StyleSheet, FlatList, SafeAreaView, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { MainHeader } from "@/components/ui/MainHeader";
import { useDispatch } from "react-redux";
import { getNotification } from "@/utilities/apiCall";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Colors } from "@/constants/Colors";
import moment from "moment";

const Notification = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [notification, setNotification] = React.useState<any>(null);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    const response = await getNotification(dispatch);

    setNotification(response);
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: "#272727" }}>
      <SafeAreaView style={styles.container}>
        <MainHeader
          title={"Notifications"}
          showBackButton={true}
          showIcons={false}
        />
        <FlatList
          data={notification}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ThemedView style={styles.notificationItem}>
              <View
                style={{
                  backgroundColor: Colors.dark.tint,
                  borderTopLeftRadius: 7,
                  borderBottomLeftRadius: 7,
                  width: 7,
                  marginRight: 20,
                }}
              ></View>
              <View style={{ flex: 1, paddingVertical: 10 }}>
                <ThemedText style={styles.title}>{item.title}</ThemedText>
                <ThemedText style={styles.message}>{item.message}</ThemedText>
                <ThemedText style={styles.date}>
                  {moment().format("MM/DD/YYYY")}
                </ThemedText>
              </View>
            </ThemedView>
          )}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  notificationItem: {
    marginBottom: 12,
    backgroundColor: "black",
    borderRadius: 8,
    flexDirection: "row",
    marginHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    color: "#555",
    marginRight: 20,
    marginBottom: 5,
  },
  date: {
    fontSize: 12,
    color: "#999",
  },
});

export default Notification;
