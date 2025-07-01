import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { searchBySerialNumber } from "@/utilities/apiCall";
import { AntDesign, Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

// Define TypeScript interface for listingData
interface Item {
  name?: string;
  main_image?: string;
  type?: string;
}

interface ListingData {
  item?: Item;
  tracking_number?: string;
  short_tracking_number?: string;
  assembled_status?: string;
  unit?: { name?: string };
  created_at?: string;
  last_print_date?: string;
  parent?: {
    item?: Item;
    tracking_number?: string;
    short_tracking_number?: string;
    name?: string;
  };
  children?: Array<{
    item?: Item;
    tracking_number?: string;
    short_tracking_number?: string;
  }>;
  serial_number_logs?: Array<{
    event_type?: string;
    notes?: string;
    event_date?: string;
  }>;
}

const DetailLog = () => {
  const dispatch = useDispatch();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const [listingData, setListingData] = useState<ListingData | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [childrenExpanded, setChildrenExpanded] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Memoize getData to prevent recreation
  const getData = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      setError(null);
      const response = await searchBySerialNumber(dispatch, {
        tracking_number: id,
      });
      setListingData(response);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      setError("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, id]);

  useEffect(() => {
    getData();
  }, [getData]);

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <ThemedView style={styles.content}>
            <MainHeader title="Loading..." showBackButton={true} showIcons={false} />
            <Text style={styles.emptyText}>Loading data...</Text>
          </ThemedView>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (error || !listingData) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <ThemedView style={styles.content}>
            <MainHeader title="Error" showBackButton={true} showIcons={false} />
            <Text style={styles.emptyText}>{error || "No data available."}</Text>
          </ThemedView>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ThemedView style={styles.content}>
          <MainHeader
            title={listingData?.item?.name || name}
            showBackButton={true}
            showIcons={false}
          />
          <View style={styles.section}>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
              {/* Image with tracking number section */}
              <View style={styles.card}>
                <View style={styles.imageContainer}>
                  {listingData?.item?.main_image ? (
                    <Image
                      resizeMode="contain"
                      source={{ uri: listingData.item.main_image }}
                      style={styles.mainImage}
                      onLoadStart={() => setImageLoading(true)}
                      onLoadEnd={() => setImageLoading(false)}
                    />
                  ) : (
                    <View style={styles.placeholderImage}>
                      <Feather name="image" size={72} color="#929DAB" />
                    </View>
                  )}
                  {listingData?.assembled_status && (
                    <Text
                      style={[
                        styles.statusBadge,
                        {
                          borderColor:
                            listingData.assembled_status === "Assembled"
                              ? "#0076FF"
                              : "#929DAB",
                          backgroundColor:
                            listingData.assembled_status === "Assembled"
                              ? "#0076FF"
                              : "#929DAB80",
                        },
                      ]}
                    >
                      {listingData.assembled_status}
                    </Text>
                  )}
                </View>
                <View style={styles.trackingContainer}>
                  <Text style={styles.trackingNumber}>
                    {listingData.tracking_number}
                  </Text>
                  <TouchableOpacity onPress={() => { }} >
                    <Feather name="printer" size={24} color="#ED602D" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* QR Code and Details Section */}
              <View style={[styles.card, styles.marginTop]}>
                <View style={styles.qrDetailsContainer}>
                  <View style={styles.qrContainer}>
                    <QRCode
                      value={listingData.short_tracking_number || ""}
                      size={140}
                      backgroundColor="black"
                      color="#A4AFCC"
                    />
                    <Text style={styles.qrText}>
                      {listingData.short_tracking_number}
                    </Text>
                  </View>
                  <View style={styles.detailsContainer}>
                    <View>
                      <Text style={styles.label}>Location</Text>
                      <Text style={styles.value}>{listingData.unit?.name}</Text>
                    </View>
                    <View style={styles.marginTopSmall}>
                      <Text style={styles.label}>Stock in</Text>
                      <Text style={styles.value}>
                        {moment(listingData.created_at).format("DD/MM/YYYY")}
                      </Text>
                    </View>
                    <View style={styles.marginTopSmall}>
                      <Text style={styles.label}>Last QR Scan Date</Text>
                      <Text style={styles.value}>
                        {listingData.last_print_date
                          ? moment(listingData.last_print_date).format("DD/MM/YYYY")
                          : "N/A"}
                      </Text>
                    </View>
                    {listingData.assembled_status && (
                      <Text
                        style={[
                          styles.statusBadge,
                          styles.marginTopSmall,
                          {
                            borderColor:
                              listingData.assembled_status === "Assembled"
                                ? "#0076FF"
                                : "#929DAB",
                            backgroundColor:
                              listingData.assembled_status === "Assembled"
                                ? "#0076FF80"
                                : "#929DAB80",
                          },
                        ]}
                      >
                        {listingData.assembled_status}
                      </Text>
                    )}
                  </View>
                </View>
                {listingData.parent && (
                  <View style={styles.parentContainer}>
                    <Text style={styles.parentText}>
                      Part of {listingData.parent.item?.name}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        router.push({
                          pathname: "/(tabs)/inventory/detail-log",
                          params: {
                            id: listingData.parent?.short_tracking_number,
                            name: listingData.parent?.name,
                          },
                        })
                      }
                      style={styles.parentLink}
                    >
                      <Text style={styles.parentTracking}>
                        {listingData.parent.tracking_number}
                      </Text>
                      <Text style={styles.parentShortTracking}>
                        {listingData.parent.short_tracking_number}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Children Components Section */}
              {listingData.children?.length > 0 && (
                <View style={[styles.card, styles.marginTop]}>
                  <TouchableOpacity
                    style={styles.sectionHeader}
                    onPress={() => setChildrenExpanded(!childrenExpanded)}
                  >
                    <ThemedText style={styles.sectionTitle} type="title">
                      Parts ({listingData.children.length})
                    </ThemedText>
                    <AntDesign
                      name={childrenExpanded ? "up" : "down"}
                      size={20}
                      color="#ED602D"
                    />
                  </TouchableOpacity>
                  {childrenExpanded && (
                    <View style={styles.childrenContainer}>
                      {listingData.children.map((child, idx) => (
                        <React.Fragment key={idx}>
                          <View style={styles.divider} />
                          <View style={styles.childItem}>
                            {child.item?.main_image ? (
                              <Image
                                source={{ uri: child.item.main_image }}
                                style={styles.childImage}
                                resizeMode="cover"
                              />
                            ) : (
                              <View style={styles.childPlaceholder}>
                                <Feather name="image" size={24} color="#929DAB" />
                              </View>
                            )}
                            <View style={styles.childDetails}>
                              <Text style={styles.childName}>{child.item?.name}</Text>
                              <Text style={styles.childTracking}>
                                {child.tracking_number}
                              </Text>
                            </View>
                            <View style={styles.childActions}>
                              <TouchableOpacity
                                onPress={() =>
                                  router.push({
                                    pathname: "/(tabs)/inventory/detail-log",
                                    params: {
                                      id: child.short_tracking_number,
                                      name: child.item?.name,
                                    },
                                  })
                                }
                              >
                                <AntDesign name="arrowright" size={20} color="#ED602D" />
                              </TouchableOpacity>
                              <Text
                                style={[
                                  styles.typeBadge,
                                  {
                                    borderColor: getTypeBorderColor(child.item?.type),
                                    backgroundColor: getTypeBackgroundColor(child.item?.type),
                                  },
                                ]}
                              >
                                {child.item?.type}
                              </Text>
                            </View>
                          </View>
                        </React.Fragment>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* QR Code Logs Section */}
              {listingData.serial_number_logs?.length > 0 && (
                <View style={[styles.card, styles.marginTop]}>
                  <TouchableOpacity
                    style={styles.sectionHeader}
                    onPress={() => setLogsExpanded(!logsExpanded)}
                  >
                    <ThemedText style={styles.sectionTitle} type="title">
                      Logs ({listingData.serial_number_logs.length})
                    </ThemedText>
                    <AntDesign
                      name={logsExpanded ? "up" : "down"}
                      size={20}
                      color="#ED602D"
                    />
                  </TouchableOpacity>
                  {logsExpanded && (
                    <View style={styles.logsContainer}>
                      {listingData.serial_number_logs.map((item, idx) => (
                        <View key={idx} style={styles.logItem}>
                          <Text style={styles.logEvent}>{item.event_type}</Text>
                          {item.notes && (
                            <Text style={styles.logNotes}>{item.notes}</Text>
                          )}
                          <View style={styles.logMeta}>
                            <Text style={styles.logMetaText}>
                              Date: {new Date(item.event_date).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </Text>
                            <Text style={[styles.logMetaText, styles.logTime]}>
                              Time: {new Date(item.event_date).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </ScrollView>
          </View>
        </ThemedView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// Helper functions for type badge styling
const getTypeBorderColor = (type?: string) => {
  switch (type) {
    case "Drone":
      return "#14B823";
    case "CCTV":
      return "#0076FF";
    case "Accessory":
      return "#ED602D";
    default:
      return "#FFD000";
  }
};

const getTypeBackgroundColor = (type?: string) => {
  switch (type) {
    case "Drone":
      return "#14B8231A";
    case "CCTV":
      return "#0076FF1A";
    case "Accessory":
      return "#ED602D1A";
    default:
      return "#FFD0001A";
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  content: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    flex: 1,
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  card: {
    backgroundColor: "black",
    borderRadius: 8,
  },
  imageContainer: {
    position: "relative",
  },
  mainImage: {
    width: 343,
    height: 172,
    borderRadius: 8,
  },
  placeholderImage: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: 172,
    borderRadius: 8,
    backgroundColor: "black",
  },
  statusBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    color: "white",
    fontSize: 12,
    borderWidth: 1,
    opacity: 0.7,
    paddingVertical: 2,
    paddingHorizontal: 12,
    fontWeight: "bold",
    textAlign: "center",
    borderRadius: 4,
  },
  trackingContainer: {
    borderTopColor: "#333",
    borderBottomColor: "#333",
    flexDirection:"row",
    justifyContent:"space-between",
    alignItems:"center",
    paddingHorizontal:12,
    paddingVertical:12,
  },
  trackingNumber: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
  },
  qrDetailsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    paddingTop: 12,
  },
  qrContainer: {
    paddingHorizontal: 16,
    alignItems: "center",
  },
  qrText: {
    marginTop: 10,
    color: "#A4AFCC",
    fontSize: 16,
    textAlign: "center",
  },
  detailsContainer: {
    flex: 1,
  },
  label: {
    color: "#A4AFCC",
    fontSize: 16,
  },
  value: {
    color: "white",
    fontSize: 16,
    marginTop: 4,
    fontWeight: "bold",
  },
  marginTop: {
    marginTop: 16,
  },
  marginTopSmall: {
    marginTop: 12,
  },
  parentContainer: {
    borderTopColor: "#333",
    borderTopWidth: 1,
    padding: 16,
    paddingTop: 4,
  },
  parentText: {
    color: "#A4AFCC",
    fontSize: 14,
    paddingVertical: 5,
  },
  parentLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  parentTracking: {
    color: "#A4AFCC",
    fontSize: 12,
  },
  parentShortTracking: {
    color: "#A4AFCC",
    fontSize: 12,
    marginLeft: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "Inter_700Bold",
  },
  childrenContainer: {
    marginTop: 12,
  },
  divider: {
    height: 0.5,
    backgroundColor: "#727272",
    marginVertical: 1,
  },
  childItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  childImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  childPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  childDetails: {
    flex: 1,
  },
  childName: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  childTracking: {
    color: "#929DAB",
    fontSize: 14,
    marginTop: 8,
  },
  childActions: {
    alignItems: "flex-end",
  },
  typeBadge: {
    marginTop: 8,
    color: "white",
    fontSize: 12,
    borderWidth: 1,
    paddingVertical: 2,
    paddingHorizontal: 12,
    fontWeight: "bold",
    textAlign: "center",
    borderRadius: 12,
  },
  logsContainer: {
    marginTop: 12,
    height: 190,
  },
  logItem: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "black",
    borderRadius: 8,
  },
  logEvent: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  logNotes: {
    color: "#929DAB",
    fontSize: 14,
    marginTop: 4,
  },
  logMeta: {
    flexDirection: "row",
    marginTop: 8,
  },
  logMetaText: {
    color: "#929DAB",
    fontSize: 14,
  },
  logTime: {
    marginLeft: 20,
  },
});

export default React.memo(DetailLog);