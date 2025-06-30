import ArrowRight from "@/assets/images/arrow-right.svg";
import Quantity from "@/assets/images/item-quantity.svg";
import Type from "@/assets/images/item-type.svg";
import Location from "@/assets/images/location.svg";
import { MainHeader } from "@/components/ui/MainHeader";
import { getInventorys } from "@/utilities/apiCall";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

import { Feather } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function Index() {
  const dispatch = useDispatch();
  const router = useRouter();

  const [listingData, setListingData] = useState([]);
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const [imageLoading, setImageLoading] = useState<{ [key: string]: boolean }>(
    {}
  );

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      const response = await getInventorys(dispatch);
      setListingData(response);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setIsLoading(false); // Set loading to false after fetch completes
    }
  };

  // Status color mapping
  const getStatusColor = (status: any) => {
    switch (status) {
      case "Received":
        return "#FFD700"; // Gold
      case "InProgress":
        return "#1E90FF"; // Blue
      case "Completed":
        return "#32CD32"; // Green
      default:
        return "#ccc"; // Grey
    }
  };

  // Render each ticket item
  const renderTicketItem = ({ item }: any) => {
    const imageUri = item?.item?.main_image;
    const imageKey = imageUri || `no-image-${item?.item_id}`;
    const isImageLoading = imageLoading[imageKey];

    return (
      <View style={styles.ticketCard}>
        <View style={{ padding: 16 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View>
                {imageUri ? (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    {isImageLoading && (
                      <ActivityIndicator
                        size="small"
                        color="#ED602D"
                        style={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          top: 0,
                          bottom: 0,
                          zIndex: 10,
                        }}
                      />
                    )}
                    <Image
                      source={{ uri: imageUri }}
                      style={{ width: 32, height: 32 }}
                      resizeMode="contain"
                      onLoadStart={() =>
                        setImageLoading((prev) => ({
                          ...prev,
                          [imageKey]: true,
                        }))
                      }
                      onLoadEnd={() =>
                        setImageLoading((prev) => ({
                          ...prev,
                          [imageKey]: false,
                        }))
                      }
                    />
                  </View>
                ) : (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Feather name="image" size={24} color="#929DAB" />
                  </View>
                )}
              </View>
              <Text
                style={{
                  color: "white",
                  fontSize: 18,
                  width: 250,
                  fontWeight: 700,
                  marginLeft: 8,
                }}
              >
                {item?.item?.name}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                router.push({
                  pathname: "/(tabs)/inventory/detail",
                  params: {
                    id: item?.item_id,
                    name: item?.item?.name,
                    unitId: item?.unit_id,
                    // type: selectedCategory === "drones" ? "drone" : "part",
                  }, // Pass order.id as a parameter
                });
              }}
            >
              <ArrowRight width={32} height={32} />
            </TouchableOpacity>
          </View>
          <View
            style={{
              marginTop: 12,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            {/* <View>
              <Text
                style={{
                  color: "white",
                  fontSize: 12,
                  borderRadius: 12,
                  borderColor: "#0076FF",
                  borderWidth: 1,
                  paddingVertical: 2,
                  paddingHorizontal: 12,
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                {"Un-Assembled"}
              </Text>
            </View> */}
            <View
              style={{ flexDirection: "row", width: 140, alignItems: "center" }}
            >
              <Location width={20} height={20} />
              <Text style={{ fontSize: 14, color: "#929DAB", marginLeft: 4 }}>
                {item?.unit?.name}
              </Text>
            </View>
            <View
              style={{ flexDirection: "row", width: 140, alignItems: "center" }}
            >
              <Type width={20} height={20} />
              <Text style={{ fontSize: 14, color: "#929DAB", marginLeft: 4 }}>
                {item?.item?.type}
              </Text>
            </View>
          </View>
          <View
            style={{
              marginTop: 12,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Quantity width={20} height={20} />
              <Text style={{ fontSize: 14, color: "#929DAB", marginLeft: 4 }}>
                {item?.quantity}
              </Text>
            </View>
            {/* <View
              style={{ flexDirection: "row", width: 140, alignItems: "center" }}
            >
              <Type width={20} height={20} />
              <Text style={{ fontSize: 14, color: "#929DAB", marginLeft: 4 }}>
                {item?.item?.type}
              </Text>
            </View> */}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: "#272727", flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <MainHeader
          title={"Inventory"}
          showBackButton={false}
          showIcons={false}
          showProfile={true}
        />
        <View style={{ height: "85%" }}>
          <FlatList
            data={listingData}
            renderItem={renderTicketItem}
            keyExtractor={(item: any) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              !isLoading && listingData?.length === 0 ? (
                <Text style={styles.emptyText}>No Inventory available</Text>
              ) : null
            }
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={getData}
                colors={["#ED602D", "#1B51B3"]}
                progressBackgroundColor="#222"
                tintColor="#ED602D"
                title="Pull to refresh"
                titleColor="#ED602D"
              />
            }
          />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  ticketCard: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
    backgroundColor: "#121212",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
  },
  cardContent: {
    flexDirection: "row",
    padding: 16,
  },
  leftSection: {
    flex: 2,
    paddingRight: 16,
  },
  rightSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  ticketId: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  issueText: {
    color: "#ccc",
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  dateText: {
    color: "#999",
    fontSize: 12,
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  priorityText: {
    color: "#ccc",
    fontSize: 12,
    marginBottom: 8,
  },
  technicianText: {
    color: "#ccc",
    fontSize: 12,
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
});
