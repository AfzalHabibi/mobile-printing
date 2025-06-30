import IssuanceCreation from "@/assets/images/issuance-creation.svg";
import IssuanceUpdation from "@/assets/images/issuance-updation.svg";
import RepairSearch from "@/assets/images/repair-search.svg";
import Technician from "@/assets/images/technician.svg";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { getRepairTicket } from "@/utilities/apiCall";
import { AntDesign } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import moment from "moment";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

const { width } = Dimensions.get("window");

export default function Index() {
  const dispatch = useDispatch();
  const router = useRouter();

  const userData = useSelector((state: any) => state.userData.data);

  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true); // Add loading state

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      const response = await getRepairTicket(dispatch);
      setTickets(response);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setIsLoading(false); // Set loading to false after fetch completes
    }
  };

  // Render each ticket item
  const renderTicketItem = ({ item }: any) => {
    console.log("zee", item);

    return (
      <TouchableOpacity
        style={styles.ticketCard}
        onPress={() => {
          router.push({
            pathname: "/(tabs)/repair/detail",
            params: {
              id: item?.id,
              name: item?.tracking_number,
              type: "update",
            },
          });
        }}
      >
        <View style={{ padding: 16 }}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <View>
              <Text
                style={{ color: "white", fontSize: 16, fontWeight: "bold" }}
              >
                {item?.item?.name || "No Name"}
              </Text>
            </View>
            <AntDesign name="arrowright" size={24} color="#ED602D" />
          </View>
          <View style={{ marginTop: 12 }}>
            {/* Status Row */}
            <View style={styles.row}>
              <View style={{ width: 120 }}>
                <View
                  style={[
                    styles.statusButton,
                    {
                      flexDirection: "row",
                      alignItems: "center",
                      // opacity: 0.5,
                      borderWidth: 1,
                      borderColor:
                        item?.status === "Draft"
                          ? "#929DAB" // Gray for Draft
                          : item?.status === "Processing"
                          ? "#0076FF" // Dark Blue
                          : item?.status === "On Delivery" ||
                            item?.status === "Completed"
                          ? "#4A3500" // Brownish
                          : item?.status === "Received by Unit"
                          ? "#3B2400" // Darker brown
                          : item?.status === "Delivered" ||
                            item?.status === "Submitted"
                          ? "#14B8231A" // Dark Green
                          : item?.status === "Cancelled"
                          ? "#FF00001A" // Dark Red
                          : "transparent",
                      backgroundColor:
                        item?.status === "Draft"
                          ? "#5C5C5C"
                          : item?.status === "Processing"
                          ? "#001D3D"
                          : item?.status === "On Delivery" ||
                            item?.status === "Completed"
                          ? "#4A3500"
                          : item?.status === "Received by Unit"
                          ? "#3B2400"
                          : item?.status === "Delivered" ||
                            item?.status === "Submitted"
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
                        item?.status === "Draft"
                          ? "#929DAB"
                          : item?.status === "Processing"
                          ? "#0076FF"
                          : item?.status === "On Delivery" ||
                            item?.status === "Completed"
                          ? "#FFD000"
                          : item?.status === "Received by Unit"
                          ? "#FF9900"
                          : item?.status === "Delivered" ||
                            item?.status === "Submitted"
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
                    {item?.status || "Draft"}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.priorityContainer,
                  {
                    // opacity: 0.5,
                    borderWidth: 1,
                    borderColor:
                      item?.priority === "High"
                        ? "#FFD0001A" // dark yellow-brown for High
                        : item?.priority === "Urgent"
                        ? "#FF00001A" // dark red for Urgent
                        : item?.priority === "Normal"
                        ? "#0076FF" // dark blue for Normal
                        : item?.priority === "Low"
                        ? "#14B8231A" // dark green for Low
                        : "transparent",
                    backgroundColor:
                      item?.priority === "High"
                        ? "#4A3500" // match border
                        : item?.priority === "Urgent"
                        ? "#400000"
                        : item?.priority === "Normal"
                        ? "#001D3D"
                        : item?.priority === "Low"
                        ? "#003300"
                        : "#003300", // default to Low
                  },
                ]}
              >
                <ThemedView
                  style={{
                    backgroundColor:
                      item?.priority === "High"
                        ? "#FF9900"
                        : item?.priority === "Urgent"
                        ? "#FF0000"
                        : item?.priority === "Normal"
                        ? "#0076FF"
                        : item?.priority === "Low"
                        ? "#00C853"
                        : "#00C853", // default to Low
                    width: 8,
                    height: 8,
                    borderRadius: 8,
                    marginRight: 6,
                  }}
                />
                <Text style={styles.priorityText}>
                  {item?.priority || "Low"}
                </Text>
              </View>
              <View></View>
            </View>

            {/* ID and Technician Row */}
            <View style={[styles.row, { marginVertical: 12 }]}>
              <View style={styles.cell}>
                <RepairSearch width={20} height={20} />
                <Text style={styles.text}>{item?.tracking_number}</Text>
              </View>
              <View style={styles.cell}>
                <Technician width={20} height={20} />
                <Text style={styles.text}> {item?.unit?.name}</Text>
              </View>
              <View></View>
            </View>

            {/* Date Row */}
            <View style={styles.row}>
              <View style={styles.cell}>
                <IssuanceCreation width={20} height={20} />
                <Text style={styles.text}>
                  {item?.created_at
                    ? moment(item?.created_at).format("MM/DD/YYYY")
                    : moment().format("MM/DD/YYYY")}
                </Text>
              </View>
              <View style={styles.cell}>
                <IssuanceUpdation width={20} height={20} />
                <Text style={styles.text}>
                  {item?.estimated_completion
                    ? moment(item?.estimated_completion).format("MM/DD/YYYY")
                    : moment().format("MM/DD/YYYY")}
                </Text>
              </View>
              <View></View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: "#272727" }}>
      <SafeAreaView style={styles.container}>
        <MainHeader
          title={"Work Order"}
          showBackButton={false}
          showIcons={userData?.role?.id === 1 ? false : true}
          page={"repair"}
        />
        <FlatList
          data={tickets}
          renderItem={renderTicketItem}
          keyExtractor={(item: any) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            !isLoading && tickets?.length === 0 ? (
              <Text style={styles.emptyText}>No tickets available</Text>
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
    paddingBottom: 120,
  },
  priorityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderRadius: 4,
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  priorityText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
    marginRight: 4,
  },
  statusButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  statusText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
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

  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cell: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  icon: {
    marginRight: 10,
  },
  text: {
    color: "#929DAB",
    fontSize: 16,
    width: 180,
    fontWeight: "500",
  },
  pill: {
    paddingVertical: 2,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 12,
  },
  initiatedPill: {
    borderColor: "#0066CC",
  },
  highPill: {
    borderColor: "#CC0000",
  },
  pillText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
  },
});
