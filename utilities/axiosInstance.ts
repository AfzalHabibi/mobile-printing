import axios from "axios";
import K from "./constants";
import { getToken, removeToken, removeUser } from "./generalUtility";
import Toast from "react-native-toast-message";
import { BackHandler } from "react-native";

let baseURL = K.network.baseApiURL;

export const changeUrl = (url: string) => {
  baseURL = url;
  console.log("baseURL updated to:", baseURL);
};

const createAxiosInstance = () => {
  const instance = axios.create({
    // baseURL: K.network.baseApiURL,
    headers: {
      "Content-Type": K.network.contentType,
    },
    timeout: K.network.timeout,
  });

  instance.interceptors.request.use(
    async (config) => {
      config.baseURL = baseURL; // Dynamically set the baseURL
      const updatedToken = await getToken();

      if (updatedToken) {
        config.headers.Authorization = `Bearer ${updatedToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  instance.interceptors.response.use(
    (response) => response?.data,
    (error) => {
      console.error(error?.message || "Something went wrong");

      if (error.response?.status === 401) {
        console.error("Unauthorized! Redirecting to login...");

        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Unauthorized! Redirecting to login...",
        });

        removeToken();
        removeUser();

        if (error?.config?.url !== "/api/auth/signin") {
          setTimeout(() => {
            BackHandler.exitApp();
          }, 1000);
        }
      }

      return Promise.reject(error);
    }
  );

  return instance;
};

const axiosInstance = createAxiosInstance();

export default axiosInstance;
