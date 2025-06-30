import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useLocalSearchParams, router } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { Colors } from "@/constants/Colors";
import { MainHeader } from "@/components/ui/MainHeader";
import CustomDropDown from "@/components/CustomDropDown";
import CustomTextInput from "@/components/CustomTextInput";
import CustomDateTimePicker from "@/components/CustomDateTimePicker";
import ScanQR from "@/components/ScanQR";
import {
  addIssuance,
  AddIssuanceDetailByQR,
  getOneIssuance,
  getUnits,
  removeIssuanceDetailItem,
  updateIssuance,
} from "@/utilities/apiCall";

// Interface for form data
interface FormData {
  unit: number | null;
  status: string | null;
  priority: string | null;
  trackingNumber: string;
  issuanceDate: Date;
  notes: string;
}

// Validation object
const validationRules = {
  unit: {
    required: true,
    message: "Please enter Destination Unit",
  },
  // Add more rules here if needed
};

const Detail = () => {
  const dispatch = useDispatch();
  const { id, name, type } = useLocalSearchParams();
  const { units, status, priority } =
    useSelector((state: any) => state?.listing) || {};
  const userData = useSelector((state: any) => state.userData.data);

  // State management
  const [listingData, setListingData] = useState<any>(null);
  const [formData, setFormData] = useState<FormData>({
    unit: null,
    status: null,
    priority: null,
    trackingNumber: "",
    issuanceDate: new Date(),
    notes: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showScanner, setShowScanner] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Data fetching
  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      if (type === "update" && id) {
        const response = await getOneIssuance(dispatch, id);
        setListingData(response);
        setFormData({
          unit: response?.destination_unit_id
            ? Number(response.destination_unit_id)
            : null,
          status: response?.status || null,
          priority: response?.priority || null,
          trackingNumber: response?.tracking_number || "",
          issuanceDate: response?.issuance_date
            ? new Date(response.issuance_date)
            : new Date(),
          notes: response?.notes || "",
        });
      }
    } catch (error) {
      console.error("Error fetching issuance:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to fetch issuance data",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Form handling
  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // QR Scanner handling
  const handleCloseScanner = () => {
    setShowScanner(false);
  };

  const handleScannerSuccess = async (data: any) => {
    try {
      const response = await AddIssuanceDetailByQR(dispatch, id, {
        tracking_number: data,
      });
      if (response) {
        Toast.show({
          type: "success",
          text1: "Scan Success",
          text2: "Data fetched successfully.",
        });
        await fetchData();
        setShowScanner(false);
      } else {
        Toast.show({
          type: "error",
          text1: "Incorrect Scan",
          text2: "No matching data found.",
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to process QR scan.",
      });
    }
  };

  // Deletion handling
  const handleOpenDeleteModal = (itemId: string) => {
    setSelectedItemId(itemId);
    setDeleteModalVisible(true);
  };

  const isCompleted = ["Completed", "Received By Unit", "Cancelled"].includes(
    listingData?.status
  );

  const handleDelete = async () => {
    if (!selectedItemId) return;
    try {
      const response = await removeIssuanceDetailItem(
        dispatch,
        id,
        selectedItemId
      );
      if (response) {
        Toast.show({
          type: "success",
          text1: "Deleted Successfully",
          text2: "Item has been deleted successfully",
        });
        await fetchData();
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: 'Items can only be removed with "Draft" status',
        });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to delete item",
      });
    } finally {
      setDeleteModalVisible(false);
      setSelectedItemId(null);
    }
  };

  // Form submission
  const handleSubmit = async () => {
    // Validation
    if (validationRules.unit.required && !formData.unit) {
      Toast.show({
        type: "error",
        text1: "Validation Error",
        text2: validationRules.unit.message,
      });
      return;
    }

    try {
      let response;
      const payload = {
        destination_unit_id: formData.unit ? Number(formData.unit) : null,
        status: formData.status,
        priority: formData.priority,
        notes: formData.notes,
        expected_delivery_date: formData.issuanceDate,
        total_amount: 0,
        ...(type !== "update" && { tracking_number: "" }),
      };

      if (type === "update") {
        response = await updateIssuance(dispatch, id, payload);
      } else {
        response = await addIssuance(dispatch, payload);
      }

      if (response) {
        Toast.show({
          type: "success",
          text1:
            type === "update" ? "Updated Successfully" : "Created Successfully",
          text2: `Issuance has been ${
            type === "update" ? "updated" : "created"
          } successfully`,
        });
        router.push({ pathname: "/(tabs)/issuance" });
      }
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: `Failed to ${type === "update" ? "update" : "create"} issuance`,
      });
    }
  };

  // Ensure arrays are safe
  const safeUnits = Array.isArray(units) ? units : [];
  const safeStatus = Array.isArray(status) ? status : [];
  const safePriority = Array.isArray(priority) ? priority : [];

  return (
    <SafeAreaView style={styles.container}>
      <MainHeader
        title={(name as string) || "Add Issuance"}
        showBackButton={true}
        showIcons={false}
      />

      {showScanner && (
        <ScanQR
          onClose={handleCloseScanner}
          showScanner={showScanner}
          apiCall={handleScannerSuccess}
        />
      )}

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : (
          <View style={styles.formContainer}>
            {/* Form Fields */}
            <CustomDropDown
              label="Destination Unit:"
              selectedValue={formData.unit}
              items={[
                { id: "", name: "Select Destination Unit" },
                ...safeUnits,
              ]}
              setValue={(value: any) => handleChange("unit", value)}
              disabled={userData?.role?.id !== 1}
            />
            <CustomDropDown
              label="Status:"
              selectedValue={formData.status}
              items={[...safeStatus]}
              setValue={(value: any) => handleChange("status", value)}
              disabled={
                userData?.role?.id !== 1 ||
                listingData?.issuance_items?.length === 0
              }
            />
            {/* Add button below Status if status is Delivered and user role is 2 */}
            {formData.status === "Delivered" && userData?.role?.id === 2 && (
              <TouchableOpacity
                style={{
                  backgroundColor: Colors.dark.tint,
                  padding: 12,
                  borderRadius: 8,
                  alignItems: "center",
                  marginBottom: 16,
                  marginTop: 8,
                }}
                onPress={() => {
                  // TODO: Add your button logic here
                  Toast.show({
                    type: "success",
                    text1: "Received by Manager",
                    text2: "Missing functionality to be implemented.",
                  });
                }}
              >
                <Text style={{ color: "white", fontWeight: "bold" }}>
                  Received by Manager
                </Text>
              </TouchableOpacity>
            )}
            <CustomDropDown
              label="Priority:"
              selectedValue={formData.priority}
              items={[{ id: "", name: "Select Priority" }, ...safePriority]}
              setValue={(value: any) => handleChange("priority", value)}
              disabled={userData?.role?.id !== 1}
            />
            <CustomTextInput
              label="Tracking Number:"
              placeholder="Auto-Generated"
              value={formData.trackingNumber}
              onChangeText={(value: any) =>
                handleChange("trackingNumber", value)
              }
              disabled={true}
            />
            <CustomDateTimePicker
              label="Issuance Date:"
              value={formData.issuanceDate}
              setValue={(value: any) => handleChange("issuanceDate", value)}
              disabled={userData?.role?.id !== 1}
            />
            <CustomTextInput
              label="Notes:"
              placeholder="Notes"
              multiline={true}
              value={formData.notes}
              onChangeText={(value: any) => handleChange("notes", value)}
              disabled={userData?.role?.id !== 1}
            />

            {/* QR Scanner and Items List */}
            {type === "update" && (
              <View style={styles.qrContainer}>
                {userData?.role?.id === 1 && (
                  <>
                    <View style={styles.qrTextContainer}>
                      <Text style={styles.qrText}>
                        Scan QR Code from the Product.
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.scanButton}
                      onPress={() => setShowScanner(true)}
                    >
                      <Text style={styles.scanButtonText}>Scan</Text>
                    </TouchableOpacity>
                  </>
                )}
                <View style={styles.itemList}>
                  {listingData?.issuance_items?.length > 0 ? (
                    listingData.issuance_items.map((item: any) => (
                      <View key={item?.id} style={styles.itemContainer}>
                        <Text style={styles.itemName}>{item?.item?.name}</Text>
                        <View style={styles.itemDetails}>
                          <Text style={styles.itemTracking}>
                            {item?.serial_number?.tracking_number}
                          </Text>
                          {userData?.role?.id === 1 ||
                            (listingData?.status !== "Delivered" && (
                              <TouchableOpacity
                                onPress={() => handleOpenDeleteModal(item?.id)}
                              >
                                <AntDesign
                                  name="delete"
                                  size={18}
                                  color="#FF0000"
                                  style={{
                                    opacity: userData?.role?.id !== 1 ? 0.5 : 1,
                                  }}
                                />
                              </TouchableOpacity>
                            ))}
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noItemsText}>
                      No items in this issuance
                    </Text>
                  )}
                </View>
              </View>
            )}

            {/* Submit Button */}
            {userData?.role?.id === 1 && (
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  isCompleted && { opacity: 0.5 }, // Add opacity to indicate disabled state
                ]}
                onPress={handleSubmit}
                disabled={isCompleted}
              >
                <Text style={styles.submitButtonText}>
                  {type === "update" ? "Update Issuance" : "Create Issuance"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Item</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this item?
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
                onPress={handleDelete}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 130,
  },
  formContainer: {
    borderRadius: 8,
    borderColor: "#333",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "white",
    fontSize: 16,
  },
  qrContainer: {
    backgroundColor: "black",
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  qrTextContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  qrText: {
    color: "#929DAB",
    fontSize: 16,
    fontWeight: "500",
  },
  scanButton: {
    alignItems: "center",
    backgroundColor: "black",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.dark.tint,
  },
  scanButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  itemList: {
    marginBottom: 16,
  },
  itemContainer: {
    padding: 12,
    flexDirection: "column",
    borderRadius: 12,
    justifyContent: "space-between",
    backgroundColor: "black",
  },
  itemName: {
    color: "white",
    fontSize: 20,
    fontWeight: "700",
  },
  itemDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  itemTracking: {
    color: "#929DAB",
    fontSize: 14,
    fontWeight: "500",
  },
  noItemsText: {
    textAlign: "center",
    marginTop: 16,
    color: "#929DAB",
  },
  submitButton: {
    alignItems: "center",
    backgroundColor: "black",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.dark.tint,
    marginBottom: 16,
  },
  submitButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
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

export default Detail;
