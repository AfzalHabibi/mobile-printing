import CustomDateTimePicker from "@/components/CustomDateTimePicker";
import CustomDropDown from "@/components/CustomDropDown";
import CustomTextInput from "@/components/CustomTextInput";
import ScanQR from "@/components/ScanQR";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { MainHeader } from "@/components/ui/MainHeader";
import { Colors } from "@/constants/Colors";
import {
  addRepairTicket,
  getOneRepairTicket,
  getSerialNumbers,
  searchForRepairTicket,
  updateRepairTicket,
} from "@/utilities/apiCall";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";

// Define repair ticket status options
const REPAIR_TICKET_STATUSES = [
  { id: "Draft", name: "Draft" },
  { id: "Submitted", name: "Submitted" },
  { id: "In Progress", name: "In Progress" },
  { id: "Waiting for Parts", name: "Waiting for Parts" },
  { id: "Sent back to Unit", name: "Sent back to Unit" },
  { id: "Received by Unit", name: "Received by Unit" },
  { id: "Completed", name: "Completed" },
];

const ItemDetails = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const param = useLocalSearchParams();
  const userData = useSelector((state: any) => state.userData.data);
  const ticketId = param.id;
  const type = param.type;

  const { units, priority, failure, items, itemStatus, users } = useSelector(
    (state: any) => state?.listing
  );

  const [itemData, setItemData] = useState<any>(null);
  const [serialNumberData, setSerialNumberData] = useState<any>([]);
  const [showScanner, setShowScanner] = useState(false);
  const [formData, setFormData] = useState<any>({
    trackingNumber: "",
    status: "",
    priority: "",
    issueDescription: "",
    diagnosis: "",
    failureCategory: "",
    technician: "",
    repairLocation: "",
    scheduledDate: null,
    item: "",
    serial_number: "",
    cost: "",
    itemStatus: "",
    notes: "",
    isUnderWarranty: false,
    warrantyDetails: "",
  });

  useEffect(() => {
    getData();
  }, [ticketId]);

  useEffect(() => {
    if (itemData) {
      setFormData({
        trackingNumber: itemData.tracking_number || "",
        status: itemData.status || "",
        priority: itemData.priority || "",
        issueDescription: itemData.issue_description || "",
        diagnosis: itemData.diagnosis || "",
        failureCategory: itemData.failure_category || "",
        technician: itemData.technician_id || "",
        repairLocation: itemData.unit_id || "",
        scheduledDate: itemData.created_at || null,
        item: itemData.item?.name || "",
        serial_number: itemData.serial_number?.tracking_number || "",
        cost: itemData.cost?.toString() || "",
        itemStatus: itemData.item_status || "",
        notes: itemData.notes || "",
        isUnderWarranty: itemData.is_warranty || false,
        warrantyDetails: itemData.warranty_details || "",
        item_id: itemData.item_id || "",
        serial_number_id: itemData.serial_number_id || "",
      });

      if (itemData.item_id) {
        const fetchSerialNumbers = async () => {
          const response = await getSerialNumbers(dispatch, itemData.item_id);
          setSerialNumberData(
            (response || []).map((item: any) => ({
              ...item,
              name: item.tracking_number,
            }))
          );
        };
        fetchSerialNumbers();
      }
    }
  }, [itemData]);

  const getData = async () => {
    try {
      if (type === "update") {
        const response = await getOneRepairTicket(dispatch, ticketId);
        setItemData(response);
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCloseScanner = () => {
    setShowScanner(false);
  };

  const handleScannerSuccess = async (data: any) => {
    try {
      const response = await searchForRepairTicket(dispatch, {
        tracking_number: data,
      });

      if (response) {
        Toast.show({
          type: "success",
          text1: "Scan Success",
          text2: "Item added successfully.",
        });

        setFormData((prev: any) => ({
          ...prev,
          item: response?.item?.name || "",
          serial_number: response?.tracking_number || "",
          item_id: response?.item?.id || "",
          serial_number_id: response?.id || "",
        }));

        setShowScanner(false);
      } else {
        Toast.show({
          type: "error",
          text1: "Incorrect Scan",
          text2: "No matching data found in our app",
        });
      }
    } catch (error) {
      console.error("Error processing scan:", error);
      Toast.show({
        type: "error",
        text1: "Scan Failed",
        text2: "An error occurred while processing the scan.",
      });
    }
  };

  // Filter statuses for non-admin users
  const statusOptions = React.useMemo(() => {
    let options = [];
    if (userData?.role?.id !== 1) {
      options = REPAIR_TICKET_STATUSES.filter(
        (s) =>
          s.id !== "In Progress" &&
          s.id !== "Waiting for Parts" &&
          s.id !== "Sent back to Unit" &&
          s.id !== "Received by Unit" &&
          s.id !== "Completed"
      );
      // If current status is Submitted, hide Draft
      if (itemData?.status === "Submitted") {
        options = options.filter((s) => s.id !== "Draft");
      }
    } else {
      options = REPAIR_TICKET_STATUSES.filter(
        (s) => s.id !== "Submitted" && s.id !== "Draft"
      );
    }
    return options;
  }, [userData?.role?.id, itemData?.status]);

  return (
    <SafeAreaProvider
      style={{ backgroundColor: Colors.dark.background, flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1, marginBottom: 50 }}>
        <MainHeader
          title={formData.name || "Repair Ticket"}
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

        <View style={{ height: "88%" }}>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            <ThemedText type="title" style={styles.header}>
              Ticket Details
            </ThemedText>

            <CustomTextInput
              label="Tracking Number:"
              placeholder="Enter Tracking Number"
              value={formData.trackingNumber}
              onChangeText={(value: any) =>
                handleChange("trackingNumber", value)
              }
              disabled={true}
            />

            <CustomDropDown
              label="Status:"
              selectedValue={formData.status}
              items={[
                { id: "", name: "Select Status" },
                ...(type === "update"
                  ? statusOptions // Use filtered statuses
                  : statusOptions.filter(
                      (s) => s.id === "Draft" || s.id === "Submitted"
                    )),
              ]}
              setValue={(value: any) => handleChange("status", value)}
            />

            <CustomDropDown
              label="Priority:"
              selectedValue={formData.priority}
              items={[{ id: "", name: "Select Priority" }, ...priority]}
              setValue={(value: any) => handleChange("priority", value)}
            />

            <View style={styles.itemScanContainer}>
              <View style={{ flex: 1 }}>
                <CustomTextInput
                  label="Item:"
                  placeholder=""
                  value={formData.item}
                  onChangeText={(value: any) => handleChange("item", value)}
                  disabled={true}
                />
              </View>
              {userData?.role?.id !== 1 && type !== "update" && (
                <TouchableOpacity
                  style={styles.scanButton}
                  onPress={() => setShowScanner(true)}
                >
                  <Text style={styles.scanButtonText}>Scan</Text>
                </TouchableOpacity>
              )}
            </View>

            <CustomTextInput
              label="Serial Number:"
              placeholder=""
              value={formData.serial_number}
              onChangeText={(value: any) =>
                handleChange("serial_number", value)
              }
              disabled={true}
            />

            <CustomTextInput
              label="Issue Description:"
              placeholder="Description text will come here."
              multiline={true}
              textAreaHeight={150}
              disabled={userData?.role?.id === 1}
              value={formData.issueDescription}
              onChangeText={(value: any) =>
                handleChange("issueDescription", value)
              }
            />

            {userData?.role?.id === 1 && (
              <>
                <ThemedText type="title" style={styles.header}>
                  Assignment & Schedule
                </ThemedText>
                <CustomDropDown
                  label="Assigned Technician:"
                  selectedValue={formData.technician}
                  items={[{ id: "", name: "Select Technician" }, ...users]}
                  setValue={(value: any) => handleChange("technician", value)}
                />
                <CustomDropDown
                  label="Repair Location:"
                  selectedValue={formData.repairLocation}
                  disabled={userData?.role?.id === 1}
                  items={[{ id: "", name: "Select Location" }, ...units]}
                  setValue={(value: any) =>
                    handleChange("repairLocation", value)
                  }
                />
                <CustomDateTimePicker
                  label="Scheduled Date:"
                  value={formData.scheduledDate}
                  setValue={(value: any) =>
                    handleChange("scheduledDate", value)
                  }
                />
                <CustomTextInput
                  label="Notes:"
                  placeholder="Notes will come here."
                  multiline={true}
                  textAreaHeight={150}
                  value={formData.notes}
                  onChangeText={(value: any) => handleChange("notes", value)}
                />

                <ThemedText type="title" style={styles.header}>
                  Diagnosis
                </ThemedText>

                <CustomDropDown
                  label="Item Status:"
                  selectedValue={formData.itemStatus}
                  items={[{ id: "", name: "Select Status" }, ...itemStatus]}
                  setValue={(value: any) => handleChange("itemStatus", value)}
                />
                <CustomDropDown
                  label="Failure:"
                  selectedValue={formData.failureCategory}
                  items={[{ id: "", name: "Select Failure" }, ...failure]}
                  setValue={(value: any) =>
                    handleChange("failureCategory", value)
                  }
                />
                <CustomTextInput
                  label="Diagnosis:"
                  placeholder="Diagnosis text will come here."
                  value={formData.diagnosis}
                  onChangeText={(value: any) =>
                    handleChange("diagnosis", value)
                  }
                />
                <ThemedView
                  style={{
                    marginTop: 8,
                    marginBottom: 16,
                    paddingVertical: 4,
                    paddingHorizontal: 14,
                    backgroundColor: "black",
                    borderRadius: 4,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <ThemedText style={{ color: "#929DAB", fontSize: 16 }}>
                    Under Warranty
                  </ThemedText>
                  <Switch
                    trackColor={{ false: "#929DAB", true: Colors.dark.tint }}
                    thumbColor={
                      formData.isUnderWarranty ? Colors.dark.tint : "#929DAB"
                    }
                    value={formData.isUnderWarranty}
                    onValueChange={(value: boolean) =>
                      handleChange("isUnderWarranty", value)
                    }
                  />
                </ThemedView>

                <CustomTextInput
                  label="Warranty Details:"
                  placeholder="Enter warranty details"
                  multiline={true}
                  textAreaHeight={150}
                  value={formData.warrantyDetails}
                  onChangeText={(value: any) =>
                    handleChange("warrantyDetails", value)
                  }
                />
              </>
            )}
            <TouchableOpacity
              style={{
                alignItems: "center",
                backgroundColor: "black",
                padding: 12,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: Colors.dark.tint,
              }}
              onPress={async () => {
                const body = {
                  issue_description: formData.issueDescription,
                  diagnosis: formData.diagnosis,
                  status: formData.status,
                  priority: formData.priority,
                  is_warranty: formData.isUnderWarranty,
                  failure_category: formData.failureCategory,
                  item_id: formData.item_id,
                  item_status: formData.itemStatus,
                  unit_id:
                    type === "update"
                      ? formData.repairLocation
                      : userData.unit?.id,
                  estimated_completion: formData.scheduledDate,
                  notes: formData.notes,
                  serial_number_id: formData.serial_number_id,
                };

                if (!formData.issueDescription) {
                  Toast.show({
                    type: "error",
                    text1: "Error",
                    text2: "Please Enter Description.",
                  });
                  return;
                }

                if (!formData.item_id) {
                  Toast.show({
                    type: "error",
                    text1: "Error",
                    text2: "Please select an item.",
                  });
                  return;
                }
                if (type === "update") {
                  const response = await updateRepairTicket(
                    dispatch,
                    ticketId,
                    body
                  );
                  if (response) {
                    Toast.show({
                      type: "success",
                      text1: "Updated Successfully",
                      text2: "Repair ticket has been updated successfully",
                    });

                    router.push({ pathname: "/(tabs)/repair" });
                  }
                } else {
                  const response = await addRepairTicket(dispatch, body);
                  if (response) {
                    Toast.show({
                      type: "success",
                      text1: "Created Successfully",
                      text2: "Work order has been created successfully",
                    });

                    router.push({ pathname: "/(tabs)/repair" });
                  }
                }
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                {type === "update"
                  ? "Update Work Order"
                  : "Create Work Order"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    fontSize: 20,
    color: "#fff",
    marginBottom: 8,
  },
  itemScanContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 16,
  },
  scanButton: {
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: "black",
    borderWidth: 1,
    borderColor: Colors.dark.tint,
    position: "absolute",
    right: 0,
    top: -3,
    zIndex: 999,
  },
  scanButtonText: {
    color: Colors.dark.tint,
    fontSize: 12,
    marginBottom: 2,
  },
});

export default ItemDetails;
