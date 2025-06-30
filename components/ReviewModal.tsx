import React, { useEffect, useState } from "react";
import { Text, TextInput, Button, StyleSheet } from "react-native";
import Modal from "react-native-modal";
import { Rating } from "react-native-elements";
import { ThemedView } from "./ThemedView";
import { ThemedText } from "./ThemedText";
import { Colors } from "@/constants/Colors";
import { TouchableOpacity } from "react-native";
import Toast from "react-native-toast-message";
import { addIssuance, addReview, getUnits } from "@/utilities/apiCall";
import { useDispatch } from "react-redux";
import { Picker } from "@react-native-picker/picker";

const ReviewModal = ({ isVisible, onClose, refresh }: any) => {
  const dispatch = useDispatch();
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [units, setUnits] = useState<any>([]);
  const [selectedUnit, setSelectedUnit] = useState<any>(null);

  const submitReview = async (data: any) => {
    Toast.show({
      type: "success", // or 'error' | 'info'
      text1: "Review Added",
      text2: "Review has been added successfully",
    });
  };

  useEffect(() => {
    if (isVisible) {
      getUnitsData();
    }
  }, [isVisible]);

  const getUnitsData = async () => {
    const response = await getUnits(dispatch);
    setUnits(response);
  };

  const handleSubmit = async () => {
    if (!selectedUnit) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please fill in all fields",
      });
      return;
    }
    await addIssuance(dispatch, {
      destination_unit_id: parseInt(selectedUnit),
    });
    refresh();
    setRating(0);
    setMessage("");
    onClose();
  };

  return (
    <Modal isVisible={isVisible} onBackdropPress={onClose}>
      <ThemedView style={styles.modalContent}>
        <ThemedText style={styles.label}>Select Destination Unit:</ThemedText>
        <Picker
          selectedValue={selectedUnit}
          onValueChange={(itemValue, itemIndex) => setSelectedUnit(itemValue)}
        >
          {units.map((unit: any) => (
            <Picker.Item label={unit.name} value={unit.id} />
          ))}
        </Picker>

        <ThemedView style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.addToCartButton,
              { alignItems: "center", backgroundColor: "#007BFF" },
            ]}
            onPress={handleSubmit}
          >
            <ThemedText>Submit</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ThemedView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  addToCartButton: {
    width: "100%",
    height: 50,
    borderRadius: 10,
    backgroundColor: "#007BFF",
    justifyContent: "center",

    marginVertical: 16,
    overflow: "hidden",
  },
  modalContent: {
    padding: 20,
    borderRadius: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color: "white",
    textAlign: "center",
  },
  label: {
    fontSize: 16,
    marginTop: 10,
    color: "white",
    marginBottom: 5,
  },
  rating: {
    paddingVertical: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    color: "white",
    marginBottom: 15,
    textAlignVertical: "top",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
});

export default ReviewModal;
