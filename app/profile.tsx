import { ThemedButton } from "@/components/ThemedButton";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { Colors } from "@/constants/Colors";
import { removeToken, removeUser } from "@/utilities/generalUtility";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const Profile = () => {
  const userData = useSelector((state: any) => state.userData?.data);

  const handleLogout = () => {
    removeToken();

    removeUser();

    router.push("/login");
  };

  console.log("zee", userData);

  return (
    <SafeAreaProvider style={{ backgroundColor: Colors.dark.background }}>
      <SafeAreaView>
        {" "}
        <ThemedView style={{ marginBottom: 80 }}>
          <ScrollView>
            <MainHeader
              title={"Profile"}
              showBackButton={true}
              showIcons={false}
            />
            <ThemedView style={styles.container}>
              <View style={styles.container}>
                {/* Profile Picture Section */}
                <View style={styles.profilePicContainer}>
                  <Image
                    source={{
                      uri: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSLU5_eUUGBfxfxRd4IquPiEwLbt4E_6RYMw&s",
                    }} // Placeholder image, replace with your own
                    style={styles.profilePic}
                  />
                  {/* <TouchableOpacity style={styles.cameraIcon}>
                    <Ionicons name="camera" size={24} color="#fff" />
                  </TouchableOpacity> */}
                </View>

                {/* Profile Details Section */}
                <View style={styles.detailsContainer}>
                  {/* Name Field */}
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>First Name</Text>
                    <View style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {userData?.first_name || "First Name Here"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Last Name</Text>
                    <View style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {userData?.last_name || "Last Name Here"}
                      </Text>
                    </View>
                  </View>

                  {/* Email Field */}
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Email</Text>
                    <View style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {userData?.email || "email@company.com"}
                      </Text>
                    </View>
                  </View>

                  {/* Contact Field */}
                  {/* <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Contact</Text>
                    <View style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {userData?.phone || "0000000000"}
                      </Text>
                    </View>
                  </View> */}

                  {/* Date of Birth Field
                  <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Date of Birth</Text>
                    <View style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {userData?.dob || "Empty"}
                      </Text>
                    </View>
                  </View> */}

                  {/* Address Field */}
                  {/* <View style={styles.fieldContainer}>
                    <Text style={styles.label}>Address</Text>
                    <View style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {userData?.address || "Empty"}
                      </Text>
                    </View>
                  </View> */}
                </View>
              </View>
            </ThemedView>
            <ThemedView style={{ paddingHorizontal: 20 }}>
              {/* make logout button */}
              <ThemedButton
                type="default"
                labelText="Notifications"
                labelTextType="defaultSemiBold"
                style={{ marginTop: 16 }}
                onPress={() => router.push("/notification")}
              />
              {/* make logout button */}
              <ThemedButton
                type="primary"
                labelText="Logout"
                labelTextType="defaultSemiBold"
                style={{ marginTop: 16 }}
                onPress={handleLogout}
              />
            </ThemedView>
          </ScrollView>
        </ThemedView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    paddingVertical: 20,
  },
  profilePicContainer: {
    position: "relative",
    marginBottom: 20,
  },
  profilePic: {
    width: 150,
    height: 150,
    borderRadius: 75, // Circular image
    borderWidth: 2,
    borderColor: "#ED602D", // Blue border
  },
  cameraIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#ED602D", // Orange background for camera icon
    borderRadius: 20,
    padding: 8,
  },
  detailsContainer: {
    width: "90%",
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    color: "#929DAB",
    fontSize: 16,
    marginBottom: 5,
  },
  inputBox: {
    backgroundColor: "black", // Darker input box background
    borderRadius: 5,
    padding: 10,
  },
  inputText: {
    color: "#fff",
    fontSize: 16,
  },
});

export default Profile;
