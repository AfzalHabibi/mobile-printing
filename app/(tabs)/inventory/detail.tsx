import Printer from "@/components/Printer";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { getInventory } from "@/utilities/apiCall";
import { AntDesign, Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CheckBox } from "react-native-elements";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

// Define TypeScript interfaces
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

interface SearchParams {
  id?: string;
  name?: string;
  unitId?: string;
}

const Detail = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { id, name, unitId } = useLocalSearchParams<SearchParams>();
  const [listingData, setListingData] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [printSingleQR, setPrintSingleQR] = useState<(trackingNumber: string) => void>(() => () => {});
  const [printMultipleQRs, setPrintMultipleQRs] = useState<(trackingNumbers: string[]) => void>(() => () => {});
  const limit = 20;

  // Memoize getData
  const getData = useCallback(
    async (append = false) => {
      if (!id || !hasMore) return;
      try {
        setIsLoading(true);
        setError(null);
        const response = await getInventory(dispatch, id, unitId, page, limit);
        const data = Array.isArray(response)
          ? response
          : response?.data && Array.isArray(response.data)
            ? response.data
            : [];
        setListingData((prevData) => (append ? [...prevData, ...data] : data));
        setHasMore(data.length === limit);
      } catch (error) {
        console.error("Error fetching inventory data:", error);
        setError("Failed to load inventory data. Please try again.");
        if (!append) setListingData([]);
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, id, unitId, page, limit, hasMore]
  );

  useEffect(() => {
    if (!id) {
      setError("Invalid inventory ID");
      setIsLoading(false);
      return;
    }
    getData();
  }, [id, getData]);

  const handleLoadMore = () => {
    if (hasMore && !isLoading) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  const handleRetry = () => {
    setPage(1);
    setHasMore(true);
    getData();
  };

  // Toggle checkbox selection for individual items
  const toggleSelection = (trackingNumber: string) => {
    setSelectedItems((prev) =>
      prev.includes(trackingNumber)
        ? prev.filter((item) => item !== trackingNumber)
        : [...prev, trackingNumber]
    );
  };

  // Toggle select all
  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedItems([]);
      setSelectAll(false);
    } else {
      const allTrackingNumbers = listingData.map((item) => item.short_tracking_number);
      setSelectedItems(allTrackingNumbers);
      setSelectAll(true);
    }
  };

  const renderItem = ({ item }: { item: InventoryItem }) => (
    <View style={styles.qrContainer}>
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
          <View style={styles.trackingContainer}>
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/inventory/detail-log",
                  params: {
                    id: item.tracking_number,
                    name: item.item.name,
                  },
                })
              }
            >
              <Text style={styles.qrLabel}>{item.tracking_number}</Text>
              <AntDesign
                name="arrowright"
                size={24}
                color="#ED602D"
                style={styles.arrowIcon}
              />
            </TouchableOpacity>
            <CheckBox
              checked={selectedItems.includes(item.short_tracking_number)}
              onPress={() => toggleSelection(item.short_tracking_number)}
              containerStyle={styles.checkbox}
              checkedColor="#ED602D"
              size={28}
            />
            <TouchableOpacity
              onPress={() => printSingleQR(item.short_tracking_number)}
              style={styles.singlePrint}
            >
              <Feather name="printer" size={24} color="#ED602D" />
            </TouchableOpacity>
          </View>

          <View style={styles.timestampCont}>
            <Feather name="calendar" size={20} color="#ED602D" />
            <Text style={styles.timestamp}>
              {moment(item.created_at).format("MM/DD/YYYY")}
            </Text>
          </View>

          <View style={styles.statusAndDetailsContainer}>
            <View
              style={[
                styles.statusButton,
                {
                  borderColor: getStatusBorderColor(item.status),
                  backgroundColor: getStatusBackgroundColor(item.status),
                },
              ]}
            >
              <View
                style={[
                  styles.statusIndicator,
                  { backgroundColor: getStatusIndicatorColor(item.status) },
                ]}
              />
              <Text style={styles.statusText}>{item.status || "Retired"}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  // Helper functions for status styling
  const getStatusBorderColor = (status: string) => {
    switch (status) {
      case "Retired":
        return "#929DAB";
      case "Processing":
        return "#0076FF";
      case "Delivered":
        return "#4A3500";
      case "Received by Unit":
        return "#3B2400";
      case "Available":
        return "#14B823";
      case "Cancelled":
        return "#FF0000";
      default:
        return "transparent";
    }
  };

  const getStatusBackgroundColor = (status: string) => {
    switch (status) {
      case "Retired":
        return "#5C5C5C";
      case "Processing":
        return "#001D3D";
      case "Delivered":
        return "#4A3500";
      case "Received by Unit":
        return "#3B2400";
      case "Available":
        return "#003300";
      case "Cancelled":
        return "#400000";
      default:
        return "transparent";
    }
  };

  const getStatusIndicatorColor = (status: string) => {
    switch (status) {
      case "Retired":
        return "#929DAB";
      case "Processing":
        return "#0076FF";
      case "Delivered":
        return "#FFD000";
      case "Received by Unit":
        return "#FF9900";
      case "Available":
        return "#14B823";
      case "Cancelled":
        return "#FF0000";
      default:
        return "transparent";
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ThemedView style={styles.content}>
          <MainHeader
            title={listingData?.[0]?.item.name || name || "Inventory Detail"}
            showBackButton={true}
            showIcons={false}
          />
          <Printer
            onPrintSingle={setPrintSingleQR}
            onPrintMultiple={setPrintMultipleQRs}
          />
          {listingData.length > 0 && (
            <View style={styles.batchPrintContainer}>
              <View style={styles.selectAllContainer}>
                <CheckBox
                  checked={selectAll}
                  onPress={toggleSelectAll}
                  containerStyle={styles.checkboxAll}
                  checkedColor="#ED602D"
                  size={28}
                />
              </View>
              <TouchableOpacity
                onPress={() => printMultipleQRs(selectedItems)}
                disabled={selectedItems.length === 0}
              >
                <Feather name="printer" size={24} color="#ED602D" />
              </TouchableOpacity>
            </View>
          )}
          {error ? (
            <View style={styles.errorContainer}>
              <ThemedText style={styles.errorText}>{error}</ThemedText>
              <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={listingData}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              numColumns={1}
              contentContainerStyle={styles.gridContainer}
              ListEmptyComponent={
                <ThemedText style={styles.emptyText}>No data found</ThemedText>
              }
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isLoading && page > 1 ? (
                  <ThemedText style={styles.loadingMoreText}>
                    Loading more...
                  </ThemedText>
                ) : null
              }
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={5}
            />
          )}
        </ThemedView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#272727",
  },
  content: {
    flex: 1,
  },
  gridContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 16,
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
  loadingMoreText: {
    color: "#ccc",
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 16,
  },
  qrContainer: {
    backgroundColor: "black",
    marginBottom: 16,
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  firstContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  leftSection: {
    alignItems: "center",
  },
  rightSection: {
    flex: 1,
    marginLeft: 12,
  },
  qrLabel: {
    color: "white",
    fontSize: 12,
    fontWeight: "700",
  },
  arrowIcon: {
    position: "absolute",
    right: -5,
    top: -2,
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
  timestamp: {
    color: "#929DAB",
    fontSize: 14,
  },
  statusAndDetailsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 8,
    marginRight: 6,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  checkboxAll: {
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
  },
  checkbox: {
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    position: "absolute",
    right: -18,
    top: 28,
  },
  singlePrint: {
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    position: "absolute",
    right: -5,
    top: 75,
  },
  batchPrintContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 5,
  },
  selectAllContainer: {
    marginBottom: 8,
  },
});

export default React.memo(Detail);