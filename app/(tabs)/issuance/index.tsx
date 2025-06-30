import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  SafeAreaView,
  FlatList,
  Text,
  View,
  Dimensions,
  TouchableOpacity,
  Modal,
  RefreshControl,
} from "react-native";
import { MainHeader } from "@/components/ui/MainHeader";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { getIssuance, removeIssuance } from "@/utilities/apiCall";
import { useRouter } from "expo-router";
import { AntDesign, Entypo, Foundation } from "@expo/vector-icons";
import moment from "moment";
import Toast from "react-native-toast-message";
import IssuanceQuantity from "@/assets/images/issuance-quantity.svg";
import IssuanceCreation from "@/assets/images/issuance-creation.svg";
import IssuanceUpdation from "@/assets/images/issuance-updation.svg";
import Location from "@/assets/images/location.svg";
import { ThemedView } from "@/components/ThemedView";

const { width } = Dimensions.get("window");

export default function Index() {
  const dispatch = useDispatch();
  const router = useRouter();

  const userData = useSelector((state: any) => state.userData.data);

  const [tickets, setTickets] = useState([]);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);

  useEffect(() => {
    getData();
  }, []);

  const getData = async () => {
    try {
      const response = await getIssuance(dispatch);
      setTickets(response);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: any) => {
    // console.log("Deleted issuance with ID:", id);

    const response = await removeIssuance(dispatch, id);
    if (response) {
      Toast.show({
        type: "success",
        text1: "Success", // or 'error' | 'info'
        text2: "Issuance deleted successfully",
      });
    }
    await getData();
    // Add delete logic here
    setDeleteModalVisible(false);
  };

  const renderTicketItem = ({ item }: any) => {
    return (
      <View style={styles.ticketCard}>
        <View style={styles.cardContent}>
          <View style={styles.row}>
            <Text
              onPress={() => {
                router.push({
                  pathname: "/(tabs)/issuance/detail",
                  params: {
                    id: item?.id,
                    name: item?.tracking_number || "VGRIS3",
                    type: "update",
                  },
                });
              }}
              style={styles.trackingNumber}
            >
              {item?.tracking_number || "VGRIS3"}
            </Text>
            <View style={styles.priorityMainContainer}>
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

              <AntDesign
                onPress={() => {
                  router.push({
                    pathname: "/(tabs)/issuance/detail",
                    params: {
                      id: item?.id,
                      name: item?.tracking_number || "VGRIS3",
                      type: "update",
                    },
                  });
                }}
                name="arrowright"
                size={18}
                color="#ED602D"
              />
            </View>
          </View>

          {/* Row 2: Status, Location, and Issuance Count */}
          <View style={[styles.row, { marginVertical: 12, width: 270 }]}>
            <TouchableOpacity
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
                      : item?.status === "On Delivery"
                      ? "#4A3500" // Brownish
                      : item?.status === "Received by Unit"
                      ? "#3B2400" // Darker brown
                      : item?.status === "Delivered"
                      ? "#14B8231A" // Dark Green
                      : item?.status === "Cancelled"
                      ? "#FF00001A" // Dark Red
                      : "transparent",
                  backgroundColor:
                    item?.status === "Draft"
                      ? "#5C5C5C"
                      : item?.status === "Processing"
                      ? "#001D3D"
                      : item?.status === "On Delivery"
                      ? "#4A3500"
                      : item?.status === "Received by Unit"
                      ? "#3B2400"
                      : item?.status === "Delivered"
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
                      : item?.status === "On Delivery"
                      ? "#FFD000"
                      : item?.status === "Received by Unit"
                      ? "#FF9900"
                      : item?.status === "Delivered"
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
              <Text style={styles.statusText}>{item?.status || "Draft"}</Text>
            </TouchableOpacity>

            <View style={styles.locationContainer}>
              <Location width={20} height={20} />
              <Text style={styles.locationText}>
                {item?.destination_unit?.name || "-"}
              </Text>
            </View>
            <View style={styles.issuanceContainer}>
              <IssuanceQuantity width={20} height={20} />
              <Text style={styles.issuanceText}>
                {item?.issuance_items?.length ?? 1}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.dateContainer}>
              <IssuanceCreation width={20} height={20} />
              <Text style={styles.dateText}>
                {item?.created_at
                  ? moment(item?.created_at).format("MM/DD/YYYY")
                  : moment().format("MM/DD/YYYY")}
              </Text>
            </View>
            <View style={styles.dateContainer}>
              <IssuanceUpdation width={20} height={20} />
              <Text style={styles.dateText}>
                {item?.expected_delivery_date
                  ? moment(item?.expected_delivery_date).format("MM/DD/YYYY")
                  : moment().format("MM/DD/YYYY")}
              </Text>
            </View>

            {userData?.role?.id === 1 && item?.status === "Draft" ? (
              <>
                <TouchableOpacity
                  onPress={(event: any) => {
                    event.stopPropagation();
                    setSelectedItemId(item?.id);
                    setDeleteModalVisible(true);
                  }}
                >
                  <AntDesign name="delete" size={18} color="#FF0000" />
                </TouchableOpacity>
              </>
            ) : (
              <View>
                <Text style={{ width: 20 }}></Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaProvider style={{ backgroundColor: "#272727" }}>
      <SafeAreaView style={styles.container}>
        <MainHeader
          title={"Issuance"}
          showBackButton={false}
          showIcons={userData?.role?.id === 1 ? true : false}
          page={"issuance"}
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

        <Modal
          visible={deleteModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setDeleteModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Delete Issuance</Text>
              <Text style={styles.modalMessage}>
                Are you sure you want to delete this issuance?
              </Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setDeleteModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.deleteButton]}
                  onPress={() => handleDelete(selectedItemId)}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  ticketCard: {
    backgroundColor: "#121212",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
  },
  cardContent: {
    padding: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  trackingNumber: {
    color: "white",
    fontSize: 20,
    fontWeight: 700,
  },
  priorityMainContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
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
    borderColor: "#0076FF",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  statusText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationText: {
    color: "#929DAB",
    fontSize: 14,
    marginLeft: 4,
  },
  issuanceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  issuanceText: {
    color: "#929DAB",
    fontSize: 14,
    marginLeft: 4,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateText: {
    color: "#929DAB",
    fontSize: 14,
    marginLeft: 4,
  },
  emptyText: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "black",
    borderRadius: 8,
    padding: 20,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalMessage: {
    color: "#929DAB",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 4,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#292E36",
  },
  deleteButton: {
    backgroundColor: "#FF0000",
  },
  cancelButtonText: {
    color: "#929DAB",
    fontSize: 14,
  },
  deleteButtonText: {
    color: "white",
    fontSize: 14,
  },
});
