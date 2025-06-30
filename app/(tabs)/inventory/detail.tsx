import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { getInventory } from "@/utilities/apiCall";
import { AntDesign, Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import moment from "moment";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

// Define TypeScript interface for inventory item
interface InventoryItem {
  id: string;
  serial_number: string;
  tracking_number: string;
  short_tracking_number: string;
  status: string;
  created_at: string;
  last_print_date: string;
  item: {
    name: string;
  };
}

const Detail = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const param = useLocalSearchParams();
  const { id, name } = param;

  const [listingData, setListingData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50000);

  useEffect(() => {
    if (!id) {
      setError("Invalid inventory ID");
      return;
    }
    getData();
  }, [id]);

  const getData = async (append = false) => {
    try {
      setError(null);
      const response = await getInventory(
        dispatch,
        param?.id,
        param?.unitId,
        page,
        limit
      );
      const data = Array.isArray(response)
        ? response
        : response?.data && Array.isArray(response.data)
        ? response.data
        : [];
      setListingData((prevData) => (append ? [...prevData, ...data] : data));
    } catch (error) {
      console.error("Error fetching inventory data:", error);
      setError("Failed to load inventory data");
      if (!append) setListingData([]);
    }
  };

  const screenWidth = Dimensions.get("window").width;

  const renderItem = ({ item }: { item: InventoryItem }) => {
    return (
      <View style={styles.qrContainer} key={item?.id}>
        <View style={styles.firstContainer}>
          {/* Left Section - QR Code and Short Tracking */}
          <View style={styles.leftSection}>
            <QRCode
              value={item.short_tracking_number}
              size={80}
              backgroundColor="black"
              color="#A4AFCC"
            />
            <Text style={styles.shortTrackingText}>
              {item.short_tracking_number}
            </Text>
          </View>

          {/* Right Section - Other Information */}
          <View style={styles.rightSection}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <TouchableOpacity
                onPress={() => {
                  router.push({
                    pathname: "/(tabs)/inventory/detail-log",
                    params: {
                      id: item.tracking_number,
                      name: item.item.name,
                    },
                  });
                }}
              >
                <Text style={[styles.qrLabel, { fontSize: 12 }]}>
                  {item.tracking_number}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  router.push({
                    pathname: "/(tabs)/inventory/detail-log",
                    params: {
                      id: item.tracking_number,
                      name: item.item.name,
                    },
                  });
                }}
              >
                <AntDesign name="arrowright" size={20} color="#ED602D" />
              </TouchableOpacity>
            </View>

            <View style={styles.timestampCont}>
              {/* <CalendarCreation width={24} height={24} /> */}
              <Feather name="calendar" size={20} color="#ED602D" />
              <Text style={styles.timestamp}>
                {moment(item?.created_at).format("MM/DD/YYYY")}
              </Text>
            </View>

            <View style={styles.statusAndDetailsContainer}>
              <View
                style={[
                  styles.statusButton,
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor:
                      item?.status === "Retired"
                        ? "#929DAB"
                        : item?.status === "Processing"
                        ? "#0076FF"
                        : item?.status === "Delivered"
                        ? "#4A3500"
                        : item?.status === "Received by Unit"
                        ? "#3B2400"
                        : item?.status === "Available"
                        ? "#14B8231A"
                        : item?.status === "Cancelled"
                        ? "#FF00001A"
                        : "transparent",
                    backgroundColor:
                      item?.status === "Retired"
                        ? "#5C5C5C"
                        : item?.status === "Processing"
                        ? "#001D3D"
                        : item?.status === "Delivered"
                        ? "#4A3500"
                        : item?.status === "Received by Unit"
                        ? "#3B2400"
                        : item?.status === "Available"
                        ? "#003300"
                        : item?.status === "Cancelled"
                        ? "#400000"
                        : "transparent",
                  },
                ]}
              >
                <ThemedView
                  style={{
                    backgroundColor:
                      item?.status === "Retired"
                        ? "#929DAB"
                        : item?.status === "Processing"
                        ? "#0076FF"
                        : item?.status === "Delivered"
                        ? "#FFD000"
                        : item?.status === "Received by Unit"
                        ? "#FF9900"
                        : item?.status === "Available"
                        ? "#14B823"
                        : item?.status === "Cancelled"
                        ? "#FF0000"
                        : "transparent",
                    width: 8,
                    height: 8,
                    borderRadius: 8,
                    marginRight: 6,
                  }}
                />
                <Text style={styles.statusText}>
                  {item?.status || "Retired"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const handleLoadMore = () => {
    setPage((prevPage) => prevPage + 1);
    getData(true);
  };

  return (
    <SafeAreaProvider
      style={{
        backgroundColor: "#272727",
        flex: 1,
      }}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.container}>
          <ThemedView style={styles.content}>
            <MainHeader
              title={
                (listingData && listingData[0]?.item.name) || "Inventory Detail"
              }
              showBackButton={true}
              showIcons={false}
            />
            {error ? (
              <ThemedText style={styles.errorText}>{error}</ThemedText>
            ) : (
              <FlatList
                data={listingData}
                renderItem={renderItem}
                keyExtractor={(item: InventoryItem) => item.id.toString()}
                numColumns={1}
                key="singleColumnList"
                contentContainerStyle={styles.gridContainer}
                ListEmptyComponent={
                  listingData?.length === 0 ? (
                    <ThemedText style={styles.emptyText}>
                      No Data found
                    </ThemedText>
                  ) : null
                }
                // onEndReached={handleLoadMore} // Trigger pagination on scroll down
                // onEndReachedThreshold={0.5} // Load more when 50% of the list is visible
              />
            )}
          </ThemedView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1, // Match black background for consistency
  },
  content: {
    flex: 1,
    marginBottom: 100,
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
  },
  statusButton: {
    borderWidth: 1,
    borderColor: "#0076FF",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  gridContainer: {
    paddingHorizontal: 16, // Only horizontal padding
    paddingTop: 16, // Minimal top padding for content spacing
  },
  qrContainer: {
    backgroundColor: "black",
    marginBottom: 16,
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  qrLabel: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },
  firstContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    width: "100%",
    justifyContent: "space-between",
  },
  leftSection: {
    alignItems: "center",
    flex: 0,
    // borderRightWidth: 1,
    borderRightColor: "#333",
  },
  rightSection: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  shortTrackingText: {
    color: "#A4AFCC",
    fontSize: 10,
    textAlign: "center",
    marginTop: 4,
  },
  timestampCont: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 12,
  },
  statusAndDetailsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  timestamp: {
    color: "#929DAB",
    fontSize: 14,
  },
  viewButton: {
    borderColor: "#14B823",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  viewButtonText: {
    fontSize: 14,
    color: "white",
    fontWeight: "700",
  },
  statusContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginTop: 5,
  },
  iconsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  status: {
    color: "green",
    fontWeight: "bold",
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  icon: {
    fontSize: 16,
    color: "#ED602D",
  },
});

export default Detail;
