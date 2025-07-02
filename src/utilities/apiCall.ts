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
    console.log('Inventory Response:', response); // Debug log
    dispatch(setLoadingState(false));
    if (response) return response;
  } catch (error) {
    dispatch(setLoadingState(false));
    console.error('Inventory Error:', error);
  }
};

export const getInventory = async (dispatch: any, id: string, unitId: string, page: number, limit: number) => {
  try {
    dispatch(setLoadingState(true));
    const response = await axiosInstance.get(
      `/api/inventory/paginated-serial-numbers/${id}?unitId=${unitId}&page=${page}&limit=${limit}`
    );
    console.log('Serial Numbers Response:', response); // Debug log
    dispatch(setLoadingState(false));
    if (response.success) return response?.data?.data?.serialNumbers;
  } catch (error) {
    dispatch(setLoadingState(false));
    console.error('Serial Numbers Error:', error);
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