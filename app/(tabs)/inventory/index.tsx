import ArrowRight from "@/assets/images/arrow-right.svg";
import Quantity from "@/assets/images/item-quantity.svg";
import Type from "@/assets/images/item-type.svg";
import Location from "@/assets/images/location.svg";
import { MainHeader } from "@/components/ui/MainHeader";
import { getInventorys } from "@/utilities/apiCall";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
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

// Define TypeScript interface for inventory item
interface InventoryItem {
  id: string;
  item_id: string;
  unit_id: string;
  quantity: number;
  item: {
    name: string;
    type: string;
    main_image?: string;
  };
  unit: {
    name: string;
  };
}

const Index = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [listingData, setListingData] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState<{ [key: string]: boolean }>({});

  // Memoize getData to prevent unnecessary recreation
  const getData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getInventorys(dispatch);
      setListingData(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      setError("Failed to load inventory. Please try again.");
      setListingData([]);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    getData();
  }, [getData]);

  const renderTicketItem = ({ item }: { item: InventoryItem }) => {
    const imageUri = item.item.main_image;
    const imageKey = imageUri || `no-image-${item.item_id}`;
    const isImageLoading = imageLoading[imageKey];

    return (
      <View style={styles.ticketCard}>
        <View style={styles.cardContent}>
          <View style={styles.leftSection}>
            {imageUri ? (
              <View style={styles.imageContainer}>
                {isImageLoading && (
                  <ActivityIndicator
                    size="small"
                    color="#ED602D"
                    style={styles.imageLoader}
                  />
                )}
                <Image
                  source={{ uri: imageUri }}
                  style={styles.itemImage}
                  resizeMode="contain"
                  onLoadStart={() =>
                    setImageLoading((prev) => ({ ...prev, [imageKey]: true }))
                  }
                  onLoadEnd={() =>
                    setImageLoading((prev) => ({ ...prev, [imageKey]: false }))
                  }
                />
              </View>
            ) : (
              <View style={styles.imagePlaceholder}>
                <Feather name="image" size={24} color="#929DAB" />
              </View>
            )}
            <Text style={styles.itemName}>{item.item.name}</Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(tabs)/inventory/detail",
                params: {
                  id: item.item_id,
                  name: item.item.name,
                  unitId: item.unit_id,
                },
              })
            }
            style={styles.arrowButton}
          >
            <ArrowRight width={32} height={32} />
          </TouchableOpacity>
        </View>
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Location width={20} height={20} />
            <Text style={styles.detailText}>{item.unit.name}</Text>
          </View>
          <View style={styles.detailRow}>
            <Type width={20} height={20} />
            <Text style={styles.detailText}>{item.item.type}</Text>
          </View>
        </View>
        <View style={styles.quantityContainer}>
          <Quantity width={20} height={20} />
          <Text style={styles.detailText}>{item.quantity}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <MainHeader
          title="Inventory"
          showBackButton={false}
          showIcons={false}
          showProfile={true}
        />
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={getData}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={listingData}
            renderItem={renderTicketItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              !isLoading && listingData.length === 0 ? (
                <Text style={styles.emptyText}>No inventory available</Text>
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
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#272727",
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  ticketCard: {
    backgroundColor: "#121212",
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  imageContainer: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  imagePlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
  },
  itemImage: {
    width: 32,
    height: 32,
  },
  imageLoader: {
    position: "absolute",
    zIndex: 10,
  },
  itemName: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 8,
    flex: 1,
  },
  arrowButton: {
    padding: 4,
  },
  detailsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  detailText: {
    fontSize: 14,
    color: "#929DAB",
    marginLeft: 4,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    marginTop: 12,
  },
  errorContainer: {
    alignItems: "center",
    marginTop: 16,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 16,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: "#ED602D",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
});

export default React.memo(Index);