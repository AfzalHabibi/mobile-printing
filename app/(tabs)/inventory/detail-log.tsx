import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { searchBySerialNumber } from "@/utilities/apiCall";
import { AntDesign, Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import React, { useEffect, useState } from "react";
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


const DetailLog = () => {
  const dispatch = useDispatch();
  const param = useLocalSearchParams();
  const { id, name } = param;

  const [listingData, setListingData] = useState<any>([]);
  const [imageLoading, setImageLoading] = useState(false);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [childrenExpanded, setChildrenExpanded] = useState(true);

  useEffect(() => {
    getData();
  }, [id]);

  const getData = async () => {
    try {
      const response = await searchBySerialNumber(dispatch, {
        tracking_number: param?.id,
      });
      setListingData(response);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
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
              title={listingData?.item?.name}
              showBackButton={true}
              showIcons={false}
            />

            <View style={[styles.section]}>
              <ScrollView contentContainerStyle={styles.scrollContainer}>
                {" "}
                {/* image with tracking number section */}
                <View style={{ backgroundColor: "black", borderRadius: 8 }}>
                  <View style={{ position: "relative" }}>
                    {listingData?.item?.main_image ? (
                      <Image
                        resizeMode="contain"
                        source={{ uri: listingData?.item?.main_image }}
                        style={{
                          width: 343,
                          height: 172,
                          borderRadius: 8,
                        }}
                        onLoadStart={() => setImageLoading(true)}
                        onLoadEnd={() => setImageLoading(false)}
                      />
                    ) : (
                      <View
                        style={{
                          alignItems: "center",
                          justifyContent: "center",
                          width: "100%",
                          height: 172,
                          borderRadius: 8,
                          backgroundColor: "black",
                        }}
                      >
                        <Feather name="image" size={72} color="#929DAB" />
                      </View>
                    )}

                    {listingData?.assembled_status && (
                      <View
                        style={{
                          position: "absolute",
                          bottom: 8,
                          right: 8,
                        }}
                      >
                        <Text
                          style={{
                            color: "white",
                            fontSize: 12,
                            borderRadius: 4,
                            borderColor:
                              listingData?.assembled_status === "Assembled"
                                ? "#0076FF"
                                : "#929DAB",
                            backgroundColor:
                              listingData?.assembled_status === "Assembled"
                                ? "#0076FF"
                                : "#929DAB80",
                            borderWidth: 1,
                            opacity: 0.7,
                            paddingVertical: 2,
                            paddingHorizontal: 12,
                            fontWeight: "bold",
                            textAlign: "center",
                          }}
                        >
                          {listingData?.assembled_status}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View
                    style={{
                      borderTopColor: "#333",
                      borderBottomColor: "#333",
                      paddingTop: 12,
                      backgroundColor: "black",
                      borderRadius: 8,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                        marginBottom: 12,
                      }}
                    >
                      <Text
                        style={{
                          color: "#FFFFFF",
                          fontSize: 20,
                          textAlign: "center",
                          fontWeight: 600,
                          
                        }}
                      >
                        {listingData?.tracking_number}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* image with tracking number end */}

                {/* Add margin bottom */}
                <View style={{ backgroundColor: "black", borderRadius: 8 , marginTop: 16,}}>
                  <View
                    style={{
                      borderTopColor: "#333",
                      borderBottomColor: "#333",
                      padding: 16,
                      paddingTop: 12,
                      backgroundColor: "black",
                      borderRadius: 8,
                      marginBottom: 8,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "center",
                          // borderColor: "#333",
                          // borderLeftWidth: 1,
                          paddingLeft: 16,
                          paddingRight: 16,
                          alignItems: "center",
                        }}
                      >
                        <View style={{ width: 140 }}>
                          <QRCode
                            value={listingData?.short_tracking_number}
                            size={140}
                            backgroundColor="black"
                            color="#A4AFCC"
                          />
                          <Text
                            style={{
                              marginTop: 10,
                              color: "#A4AFCC",
                              fontSize: 16,
                              textAlign: "center",
                            }}
                          >
                            {listingData?.short_tracking_number}
                          </Text>
                        </View>
                      </View>
                      <View>
                        <View>
                          <Text style={{ color: "#A4AFCC", fontSize: 16 }}>
                            Location
                          </Text>
                          <Text
                            style={{
                              color: "white",
                              fontSize: 16,
                              marginTop: 4,
                              fontWeight: "bold",
                            }}
                          >
                            {listingData?.unit?.name}
                          </Text>
                        </View>
                        <View style={{ marginTop: 12 }}>
                          <Text style={{ color: "#A4AFCC", fontSize: 16 }}>
                            Stock in
                          </Text>
                          <Text
                            style={{
                              color: "white",
                              fontSize: 16,
                              marginTop: 4,
                              fontWeight: "bold",
                            }}
                          >
                            {moment(listingData?.created_at).format(
                              "DD/MM/YYYY"
                            )}
                          </Text>
                        </View>
                        <View
                          style={{ marginTop: 16, flexDirection: "column" }}
                        >
                          <Text style={{ color: "#A4AFCC", fontSize: 16 }}>
                            Last QR Scan Date
                          </Text>
                          <Text
                            style={{
                              color: "white",
                              fontWeight: "bold",
                              marginTop: 4,
                            }}
                          >
                            {listingData?.last_print_date
                              ? moment(listingData?.last_print_date).format(
                                  "DD/MM/YYYY"
                                )
                              : "N/A"}
                          </Text>
                        </View>
                        {listingData?.assembled_status && (
                          <View
                            style={{ marginTop: 16, flexDirection: "column" }}
                          >
                            <Text
                              style={{
                                color: "white",
                                fontSize: 12,
                                borderRadius: 4,
                                borderColor:
                                  listingData?.assembled_status === "Assembled"
                                    ? "#0076FF"
                                    : "#929DAB",
                                backgroundColor:
                                  listingData?.assembled_status === "Assembled"
                                    ? "#0076FF80"
                                    : "#929DAB80",
                                borderWidth: 1,
                                opacity: 0.7,
                                paddingVertical: 2,
                                paddingHorizontal: 12,
                                fontWeight: "bold",
                                textAlign: "center",
                              }}
                            >
                              {listingData?.assembled_status}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                  {listingData?.parent && (
                    <View>
                      <Text
                        style={{
                          color: "#A4AFCC",
                          fontSize: 14,
                          paddingVertical: 5,
                          paddingHorizontal: 16,
                        }}
                      >
                        Part of {listingData?.parent?.item?.name}
                      </Text>
                      <TouchableOpacity
                        onPress={() => {
                          router.push({
                            pathname: "/(tabs)/inventory/detail-log",
                            params: {
                              id: listingData?.parent?.short_tracking_number,
                              name: listingData?.parent?.name,
                            },
                          });
                        }}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: 16,
                          paddingTop: 4,
                        }}
                      >
                        <Text style={{ color: "#A4AFCC", fontSize: 12 }}>
                          {listingData?.parent?.tracking_number}
                        </Text>
                        <Text
                          style={{
                            color: "#A4AFCC",
                            fontSize: 12,
                            marginLeft: 4,
                          }}
                        >
                          {listingData?.parent?.short_tracking_number}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Children Components Section */}
                {listingData?.children?.length > 0 && (
                  <View style={{ marginTop: 16, backgroundColor: "black",  borderRadius: 8,}}>
                    <TouchableOpacity
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingVertical: 12,
                        paddingHorizontal: 16,
                        backgroundColor: "black",
                        borderRadius: 8, //comment this code to remove border radius
                      }}
                      onPress={() => setChildrenExpanded(!childrenExpanded)}
                    >
                      <ThemedText
                        style={{
                          color: "white",
                          fontSize: 18,
                          fontWeight: "bold",
                          fontFamily: "Inter_700Bold",
                        }}
                        type="title"
                      >
                        Parts ({listingData.children.length})
                      </ThemedText>
                      <AntDesign
                        name={childrenExpanded ? "up" : "down"}
                        size={20}
                        color="#ED602D"
                      />
                    </TouchableOpacity>

                    {childrenExpanded && (
                      <View style={{ marginTop: 12 }}>
           
                        {listingData.children.map((child: any, idx: number) => (
                          <View>
                            <View style= {styles.divider}>
                            </View>
                            <View
                              key={idx}
                              style={{
                                backgroundColor: "black",
                                padding: 16,
                                
                                // borderRadius: 8,
                                // marginBottom: 12,
                                flexDirection: "row",
                                alignItems: "center",
                              }}
                            >
                              {child.item?.main_image ? (
                                <Image
                                  source={{ uri: child.item.main_image }}
                                  style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 8,
                                    marginRight: 12,
                                  }}
                                  resizeMode="cover"
                                />
                              ) : (
                                <View
                                  style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 8,
                                    backgroundColor: "#333",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    marginRight: 12,
                                  }}
                                >
                                  <Feather
                                    name="image"
                                    size={24}
                                    color="#929DAB"
                                  />
                                </View>
                              )}
                              <View style={{ flex: 1 }}>
                                <Text
                                  style={{
                                    color: "white",
                                    fontSize: 16,
                                    fontWeight: "bold",
                                  }}
                                >
                                  {child.item?.name}
                                </Text>
                                <Text
                                  style={{
                                    color: "#929DAB",
                                    fontSize: 14,
                                    marginTop: 8,
                                  }}
                                >
                                  {child.tracking_number}
                                </Text>
                              </View>
                              <View
                                style={{
                                  alignItems: "flex-end",
                                }}
                              >
                                <TouchableOpacity
                                  onPress={() => {
                                    router.push({
                                      pathname: "/(tabs)/inventory/detail-log",
                                      params: {
                                        id: child?.short_tracking_number,
                                        name: child?.item?.name,
                                      },
                                    });
                                  }}
                                  style={{
                                    marginLeft: 12,
                                    borderRadius: "100%",
                                  }}
                                >
                                  <AntDesign
                                    name="arrowright"
                                    size={20}
                                    color="#ED602D"
                                  />
                                </TouchableOpacity>
                                <Text
                                  style={{
                                    marginTop: 8,
                                    color: "white",
                                    fontSize: 12,
                                    borderRadius: 12,
                                    borderColor:
                                      child.item?.type === "Drone"
                                        ? "#14B823"
                                        : child.item?.type === "CCTV"
                                        ? "#0076FF"
                                        : child.item?.type === "Accessory"
                                        ? "#ED602D"
                                        : "#FFD000",
                                    backgroundColor:
                                      child.item?.type === "Drone"
                                        ? "#14B8231A"
                                        : child.item?.type === "CCTV"
                                        ? "#0076FF1A"
                                        : child.item?.type === "Accessory"
                                        ? "#ED602D1A"
                                        : "#FFD0001A",
                                    borderWidth: 1,
                                    paddingVertical: 2,
                                    paddingHorizontal: 12,
                                    fontWeight: "bold",
                                    textAlign: "center",
                                  }}
                                >
                                  {child.item?.type}
                                </Text>
                              </View>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )}
                {/* QR Code Logs Section */}
                {listingData?.serial_number_logs?.length > 0 && (
                  <View style={{ marginTop: 16 }}>
                    <TouchableOpacity
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingVertical: 12,
                        paddingHorizontal: 16,
                        backgroundColor: "black",
                        borderRadius: 8,
                      }}
                      onPress={() => setLogsExpanded(!logsExpanded)}
                    >
                      <ThemedText
                        style={{
                          color: "white",
                          fontSize: 18,
                          fontWeight: "bold",
                          fontFamily: "Inter_700Bold",
                        }}
                        type="title"
                      >
                        Logs ({listingData.serial_number_logs.length})
                      </ThemedText>
                      <AntDesign
                        name={logsExpanded ? "up" : "down"}
                        size={20}
                        color="#ED602D"
                      />
                    </TouchableOpacity>

                    {logsExpanded && (
                      <View
                        style={{
                          marginTop: 12,
                          height: 190,
                        }}
                      >
                        {listingData.serial_number_logs.map(
                          (item: any, idx: number) => (
                            <View
                              key={idx}
                              style={{
                                flexDirection: "row",
                                alignItems: "flex-start",
                              }}
                            >
                              <View
                                style={{
                                  flex: 1,
                                  marginBottom: 16,
                                  padding: 12,
                                  backgroundColor: "black",
                                  borderRadius: 8,
                                }}
                              >
                                <Text
                                  style={{
                                    color: "white",
                                    fontWeight: "bold",
                                    fontSize: 16,
                                  }}
                                >
                                  {item.event_type}
                                </Text>
                                {item.notes && (
                                  <Text
                                    style={{
                                      color: "#929DAB",
                                      fontSize: 14,
                                      marginTop: 4,
                                    }}
                                  >
                                    {item.notes}
                                  </Text>
                                )}
                                <View
                                  style={{ flexDirection: "row", marginTop: 8 }}
                                >
                                  <Text
                                    style={{ color: "#929DAB", fontSize: 14 }}
                                  >
                                    Date:{" "}
                                    {new Date(
                                      item?.event_date
                                    ).toLocaleDateString("en-US", {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    })}
                                  </Text>
                                  <Text
                                    style={{
                                      color: "#929DAB",
                                      fontSize: 14,
                                      marginLeft: 20,
                                    }}
                                  >
                                    Time:{" "}
                                    {new Date(
                                      item?.event_date
                                    ).toLocaleTimeString("en-US", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </Text>
                                </View>
                              </View>
                            </View>
                          )
                        )}
                      </View>
                    )}
                  </View>
                  
                )}
              </ScrollView>
            </View>
          </ThemedView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black", // Match app's black background
  },
  content: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 16, // Only horizontal padding
    paddingTop: 16, // Minimal top padding for content spacing
  },
  section: {
    height: "83%",
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  qrContainer: {
    backgroundColor: "black",
    margin: 5,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  qrLabel: {
    color: "white",
    marginTop: 12,
    fontSize: 16,
  },
  //make new class for divider
  divider: {
    height: 0.5,
    backgroundColor:"#727272",
    marginBottom:1, 
    marginTop: 1,
  },
});

export default DetailLog;
