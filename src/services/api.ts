import axios from 'axios';
import { getToken, removeToken, removeUser } from '../utilities/generalUtility';
import Toast from 'react-native-toast-message';
import { NavigationContainerRef, CommonActions } from '@react-navigation/native';

export const navigationRef = { current: null as NavigationContainerRef<any> | null };

let baseURL = 'https://smartinventory-api.cognitivebeam.com';

export const changeUrl = (url: string) => {
  baseURL = url;
};

const createAxiosInstance = () => {
  const instance = axios.create({
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
  });

  instance.interceptors.request.use(
    async (config) => {
      config.baseURL = baseURL;
      if (config.url !== '/api/auth/signin') {
        const updatedToken = await getToken();
        if (updatedToken) {
          config.headers.Authorization = `Bearer ${updatedToken}`;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response) => response.data,
    (error) => {
      if (error.response?.status === 401 && error.config?.url !== '/api/auth/signin') {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Unauthorized! Redirecting to login...',
        });
        removeToken();
        removeUser();
        if (navigationRef.current) {
          navigationRef.current.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        }
      }
      return Promise.reject(error.response?.data?.message || 'Something went wrong');
    }
  );

  return instance;
};

const axiosInstance = createAxiosInstance();

export default axiosInstance;