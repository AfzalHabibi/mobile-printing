import tabBarBackground from "@/assets/images/background.png";
import DashboardActive from "@/assets/images/dashboard-active.svg";
import Dashboard from "@/assets/images/dashboard.svg";
import InventoryActive from "@/assets/images/inventory-active.svg";
import Inventory from "@/assets/images/inventory.svg";
import IssuanceActive from "@/assets/images/issuance-active.svg";
import Issuance from "@/assets/images/issuance.svg";
import RepairActive from "@/assets/images/repair-active.svg";
import Repair from "@/assets/images/repair.svg";
import Scan from "@/assets/images/scan.svg";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme.web";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Tabs, useRouter } from "expo-router";
import {
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const userData = useSelector((state: any) => state.userData.data);
  const router = useRouter();

  // Custom central button for the "Scan" tab
  const CustomTabBarButton = ({ children, onPress }: any) => (
    <TouchableOpacity style={styles.customButton} onPress={onPress}>
      <View style={styles.customButtonInner}>
        <Scan width={30} height={30} />
      </View>
    </TouchableOpacity>
  );

  // Custom tab bar background with an image
  const CustomTabBarBackground = () => (
    <ImageBackground
      source={tabBarBackground}
      style={styles.tabBarBackground}
      resizeMode="cover"
    />
  );

  // Reusable headerRight component
  const CommonHeaderRight = () => (
    <>
      <FontAwesome
        name="search"
        size={24}
        onPress={() => router.push("/payment")}
        color={Colors.dark.tint}
        style={{ marginRight: 15 }}
      />
      <FontAwesome
        name="shopping-bag"
        size={24}
        color={Colors.dark.tint}
        onPress={() => router.push("/checkout")}
        style={{ marginRight: 10 }}
      />
    </>
  );

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.dark.tint,
        tabBarInactiveTintColor: "#888",
        tabBarLabelPosition: "below-icon",
        tabBarLabelStyle: {
          fontFamily: "InterBold",
          fontSize: 10,
        },
        tabBarStyle: {
          borderTopWidth: 0,
          height: 60,
          paddingBottom: 5,
          paddingTop: 5,
          paddingHorizontal: 0,
          position: "absolute",
          elevation: 0,
        },
        tabBarItemStyle: {
          marginHorizontal: 2,
        },
        tabBarBackground: () => <CustomTabBarBackground />,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <DashboardActive width={24} height={24} />
            ) : (
              <Dashboard width={24} height={24} />
            ),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: "Inventory",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <InventoryActive width={24} height={24} />
            ) : (
              <Inventory width={24} height={24} />
            ),
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => {
                // Navigate to the root inventory page
                router.replace("/inventory");
              }}
            >
              {props.children}
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: "",
          tabBarIcon: () => null,
          tabBarButton: (props) => <CustomTabBarButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="issuance"
        options={{
          title: "Issuance",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <IssuanceActive width={24} height={24} />
            ) : (
              <Issuance width={24} height={24} />
            ),
          tabBarButton: (props) => (
            <View style={[props.style, { opacity: 0.5 }]}>
              {props.children}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="repair"
        options={{
          title: "Work Order",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <RepairActive width={24} height={24} />
            ) : (
              <Repair width={24} height={24} />
            ),
          tabBarButton: (props) => (
            <View style={[props.style, { opacity: 0.5 }]}>
              {props.children}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  customButton: {
    top: -40,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 15,
  },
  customButtonInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#ED602D",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  tabBarBackground: {
    width: "100%",
    height: 80,
  },
});
