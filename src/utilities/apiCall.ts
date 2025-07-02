import { setLoadingState } from '../redux/slices/loadingSlice';
import axiosInstance from '../services/api';
import { setToken, setUser } from './generalUtility';

export const login = async (dispatch: any, data: { email: string; password: string }) => {
  try {
    dispatch(setLoadingState(true));
    const response = await axiosInstance.post('/api/auth/signin', data);
    dispatch(setLoadingState(false));
    if (response.success) {
      await setToken(response?.data?.token);
      await setUser(response?.data?.user);
      return true;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const getInventorys = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response = await axiosInstance.get('/api/inventory');
    dispatch(setLoadingState(false));
    // Log the actual data
    console.log('Inventory Response:', response);
    if (Array.isArray(response)) {
      return response;
    }
    // If your API sometimes wraps the array in a .data property:
    if (Array.isArray(response.data?.data)) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    dispatch(setLoadingState(false));
    console.error('Inventory Error:', error);
    return [];
  }
};

export const getInventory = async (dispatch: any, id: string, unitId: string, page: number, limit: number) => {
  try {
    dispatch(setLoadingState(true));
    const response = await axiosInstance.get(
      `/api/inventory/paginated-serial-numbers/${id}?unitId=${unitId}&page=${page}&limit=${limit}`
    );
    dispatch(setLoadingState(false));
    // Log the actual data for debugging
    console.log('Serial Numbers Response:', response.data);

    // Ensure you return an array, not undefined
    if (response.data && Array.isArray(response.data.data?.serialNumbers)) {
      return response.data.data.serialNumbers;
    }
    if (response.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    if (Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  } catch (error) {
    dispatch(setLoadingState(false));
    console.error('Serial Numbers Error:', error);
    return [];
  }
};

export const searchBySerialNumber = async (dispatch: any, data: { tracking_number: string }) => {
  try {
    dispatch(setLoadingState(true));
    const response = await axiosInstance.post('/api/search/search_record_by_tracking_number', data);
    console.log('Search Response:', response); // Debug log
    dispatch(setLoadingState(false));
    if (response.success) return response?.data;
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    console.error('Search Error:', error);
    return false;
  }
};