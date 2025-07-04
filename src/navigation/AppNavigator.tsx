import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import LoginScreen from '../screens/LoginScreen';
import InventoryListScreen from '../screens/InventoryListScreen';
import InventoryDetailScreen from '../screens/InventoryDetailScreen';
import InventoryDetailLogScreen from '../screens/InventoryDetailLogScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { RootState } from '../redux/store';
import { navigationRef } from '../services/api';
import StaticPrintScreen from '../screens/StaticPrintScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            {/* <Stack.Screen name="InventoryList" component={InventoryListScreen} options={{ title: 'Inventory' }} /> */}
            <Stack.Screen name="InventoryList" component={InventoryListScreen} options={{ headerShown: false }} />
            <Stack.Screen name="InventoryDetail" component={InventoryDetailScreen} options={{ title: 'Inventory Details' }} />
            <Stack.Screen name="InventoryDetailLog" component={InventoryDetailLogScreen} options={{ title: 'Inventory Log' }} />
            <Stack.Screen name="StaticPrint" component={StaticPrintScreen} options={{ title: 'Static Print' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />

          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;