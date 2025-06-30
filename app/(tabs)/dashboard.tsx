import TrendNegative from "@/assets/images/trend-negative.svg";
import TrendPositive from "@/assets/images/trend-positive.svg";
import TrendZero from "@/assets/images/trend-zero.svg";
import DonutChart from "@/components/DonutChart";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { Colors } from "@/constants/Colors";
import { setUserData } from "@/redux/userDataSlice";
import {
  getDashboardStats,
  getItems,
  getUnits,
  getUsers,
} from "@/utilities/apiCall";
import { getToken, getUser } from "@/utilities/generalUtility";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

// Main Dashboard Component
const Index = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    checkToken();
  }, []);

  const checkToken = async () => {
    const token = await getToken();

    if (!token) {
      router.push("/login");
    } else {
      const user = await getUser();
      dispatch(setUserData(user));
      await getData();
      await getUnits(dispatch);
      await getItems(dispatch);
      await getUsers(dispatch);
    }
  };

  const getData = async () => {
    try {
      const response = await getDashboardStats(dispatch);
      setStats(response);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
  };

  const StatisticsCard = ({ title, value, percentage }: any) => {
    return (
      <ThemedView style={styles.card}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        <View style={styles.header}>
          <ThemedText style={styles.value}>{value || 0}</ThemedText>
          <ThemedView style={[styles.percentageContainer]}>
            {true ? (
              <TrendPositive width={16} height={16} />
            ) : percentage === "0" || percentage === 0 ? (
              <TrendZero width={16} height={16} />
            ) : (
              <TrendNegative width={16} height={16} />
            )}
            <Text style={styles.percentageText}>{percentage}%</Text>
          </ThemedView>
        </View>
      </ThemedView>
    );
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: Colors.dark.background }}>
      <SafeAreaView style={styles.safeArea}>
        <MainHeader
          title={"Dashboard"}
          showBackButton={false}
          showIcons={false}
          showProfile={true}
        />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              onRefresh={getData}
              refreshing={false}
              colors={["#ED602D", "#1B51B3"]}
              progressBackgroundColor="#222"
              tintColor="#ED602D"
              title="Pull to refresh"
              titleColor="#ED602D"
            />
          }
        >
          <ThemedView style={styles.mainContainer}>
            {/* First Row: Total Items and Total Issuances */}
            <ThemedView style={styles.rowContainer}>
              <StatisticsCard
                title="Total Items"
                value={stats?.total_item}
                percentage="100"
                isPositive={true}
              />
              <StatisticsCard
                title="Total Issuances"
                value={stats?.total_issuance}
                percentage="0"
                isPositive={true}
              />
            </ThemedView>

            {/* Second Row: In-Progress Issuances and Repairs */}
            <ThemedView style={styles.rowContainer}>
              <StatisticsCard
                title="In-Progress Issuances"
                value={stats?.in_progress_issuance}
                percentage="0"
                isPositive={true}
              />
              <StatisticsCard
                title="In-Progress Repairs"
                value={stats?.in_progress_repair_tickets}
                percentage="0"
                isPositive={true}
              />
            </ThemedView>

            {/* Donut Chart */}
            <ThemedView style={styles.chartWrapper}>
              <DonutChart data={stats?.inventory} />
            </ThemedView>
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// Styles for Index Component
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1, // Allows the content to grow and enable scrolling
  },
  mainContainer: {
    padding: 16,
    paddingBottom: 100, // Use paddingBottom instead of marginBottom for ScrollView content
  },
  rowContainer: {
    flexDirection: "row",
    gap: 16, // 16px gap between cards
    marginBottom: 16, // 16px gap between rows
  },
  card: {
    flex: 1, // Cards take equal space
    backgroundColor: "#121212",
    borderRadius: 8,
    padding: 16,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    color: "#939DAB",
    fontSize: 10,
    fontWeight: "100",
    opacity: 0.8,
  },
  value: {
    color: "white",
    fontSize: 32,
    fontWeight: 700,
    lineHeight: 40,
  },
  percentageContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#14B8231A",
    borderColor: "#14B823",
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 4,
    borderRadius: 4,
  },
  positive: {
    backgroundColor: "transparent",
  },
  negative: {
    backgroundColor: "transparent",
  },
  percentageText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  chartWrapper: {
    marginBottom: 32, // Reduced to avoid excessive spacing
  },
  logoutButton: {
    backgroundColor: "#1B51B3",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
  },
});

export default Index;
