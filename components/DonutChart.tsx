import React from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { ThemedText } from "./ThemedText";

const screenWidth = Dimensions.get("window").width;

const DonutChart = ({ data }: any) => {
  console.log("zeeeee", data);

  const chartData = [
    {
      value: data?.Drone || 0,
      color: "#14B823", // Green for Drone
      text: `${data?.Drone || 0}`,
    },
    {
      value: data?.Part || 0,
      color: "#FFD000", // Yellow for Part
      text: `${data?.Part || 0}`,
    },
    {
      value: data?.Accessory || 0,
      color: "#ED602D", // Red for Accessories
      text: `${data?.Accessory || 0}`,
    },

    {
      value: data?.CCTV || 0,
      color: "#0076FF", // Blue for Accessories
      text: `${data?.CCTV || 0}`,
    },
  ];

  const total =
    (data?.Drone || 0) +
    (data?.Part || 0) +
    (data?.Accessory || 0) +
    (data?.CCTV || 0);

  const renderCenterLabel = () => (
    <View style={chartStyles.centerLabel}>
      <ThemedText style={chartStyles.centerLabelText}>Total</ThemedText>
      <ThemedText style={chartStyles.centerLabelValue}>{total}</ThemedText>
    </View>
  );

  return (
    <View style={chartStyles.container}>
      <ThemedText style={chartStyles.header}>Inventory Distribution</ThemedText>

      <View style={chartStyles.chartContainer}>
        <PieChart
          data={chartData}
          donut
          radius={120}
          innerRadius={90}
          showText={false}
          innerCircleColor="#121212"
          centerLabelComponent={renderCenterLabel}
        />
      </View>

      <View style={chartStyles.legendContainer}>
        <View style={chartStyles.legendItem}>
          <View
            style={[chartStyles.legendBox, { backgroundColor: "#14B823" }]}
          />
          <View>
            <ThemedText style={chartStyles.legendText}>Drones</ThemedText>
            <ThemedText style={[chartStyles.legendValue, { color: "#14B823" }]}>
              {data?.Drone || 0}
            </ThemedText>
          </View>
        </View>
        <View style={chartStyles.legendItem}>
          <View
            style={[chartStyles.legendBox, { backgroundColor: "#FFD000" }]}
          />
          <View>
            <ThemedText style={chartStyles.legendText}>Parts</ThemedText>
            <ThemedText style={[chartStyles.legendValue, { color: "#FFD000" }]}>
              {data?.Part || 0}
            </ThemedText>
          </View>
        </View>
        <View style={chartStyles.legendItem}>
          <View
            style={[chartStyles.legendBox, { backgroundColor: "#ED602D" }]}
          />
          <View>
            <ThemedText style={chartStyles.legendText}>Accessory</ThemedText>
            <ThemedText style={[chartStyles.legendValue, { color: "#ED602D" }]}>
              {data?.Accessory || 0}
            </ThemedText>
          </View>
        </View>
        <View style={chartStyles.legendItem}>
          <View
            style={[chartStyles.legendBox, { backgroundColor: "#0076FF" }]}
          />
          <View>
            <ThemedText style={chartStyles.legendText}>CCTV</ThemedText>
            <ThemedText style={[chartStyles.legendValue, { color: "#0076FF" }]}>
              {data?.CCTV || 0}
            </ThemedText>
          </View>
        </View>
      </View>
    </View>
  );
};

// Styles for DonutChart Component
const chartStyles = StyleSheet.create({
  container: {
    backgroundColor: "#0A0A0A",
    padding: 16,
    borderRadius: 8,
    width: "100%",
  },
  header: {
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: "center",
  },
  legendContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  legendBox: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 8,
    marginRight: 5,
  },
  legendText: {
    color: "#939DAB",
    fontSize: 12,
    fontWeight: 500,
    marginBottom: 0,
  },
  legendValue: {
    fontSize: 16,
    fontWeight: 700,
  },
  centerLabel: {
    alignItems: "center",
    justifyContent: "center",
  },
  centerLabelText: {
    color: "#939DAB",
    fontSize: 12,
    fontWeight: "500",
  },
  centerLabelValue: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
  },
});
export default DonutChart;
