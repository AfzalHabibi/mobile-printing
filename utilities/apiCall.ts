import { resetCart } from "@/redux/cartSlice";
import { setListingData } from "@/redux/listingSlice";
import Toast from "react-native-toast-message";
import { setLoadingState } from "../redux/loadingSlice";
import axiosInstance from "./axiosInstance";
import { setToken, setUser } from "./generalUtility";
export const login = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post("/api/auth/signin", data);
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      await setToken(response?.data?.token);

      await setUser(response?.data?.user);

      // connectToSocket(response?.data?.token);
      return true;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const signup = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post("/api/auth/signup", data);
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      await setToken(response?.data?.token);

      await setUser(response?.data?.user);

      // connectToSocket(response?.data?.token);
      return true;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const getNotification = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.get(
      "/api/auth/get_notifications"
    );
    dispatch(setLoadingState(false));

    if (response.success) {
      return response.data;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const reOrder = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post("/api/auth/reorder", data);
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      return response;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const support = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post(
      "/api/auth/add_contact_form",
      data
    );
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      Toast.show({
        type: "success", // or 'error' | 'info'
        text1: "Success",
        text2: "Successfully sent your query.",
      });
      return true;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const searchByQR = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post(
      "/api/search/one_product",
      data
    );
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      return response;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const searchBySerialNumber = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post(
      "/api/search/search_record_by_tracking_number",
      data
    );
    dispatch(setLoadingState(false));
    // // console.log(response);

    if (response.success) {
      return response?.data;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const searchForRepairTicket = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));

    const response: any = await axiosInstance.post(
      "/api/repair-ticket/search_record_by_tracking_number",
      data
    );
    dispatch(setLoadingState(false));
    // // console.log(response);

    if (response.success) {
      return response?.data;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const getDronesList = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get("/api/drone");
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getPartsList = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get("/api/part");
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getUsers = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get("/api/user");
    dispatch(setLoadingState(false));

    if (response.success) {
      dispatch(setListingData({ listName: "users", data: response?.data }));
    }
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getOrders = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get("/api/auth/get_orders");
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getOrder = async (dispatch: any, id: number) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/order/${id}`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getDrone = async (dispatch: any, id: number) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/drone/${id}`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getPart = async (dispatch: any, id: number) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/part/${id}`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const addReview = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.post(
      `/api/auth/add_review`,
      data
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const confirmOrder = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.post("/api/auth/add_order", data);
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      dispatch(resetCart());
      return response?.data;
    }
    return false;
  } catch (error) {
    dispatch(setLoadingState(false));
    return false;
  }
};

export const uploadPaymentRecipt = async (
  dispatch: any,
  id: any,
  formData: any
) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.post(
      `/api/media/upload?type=order&sub_type=${id}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    dispatch(setLoadingState(false));
    // console.log(response);

    if (response.success) {
      return true;
    }
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

export const getDashboardStats = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/auth/dashboard_stats`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};
export const getRepairTicket = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/repair-ticket`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getInventorys = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/inventory`);
    dispatch(setLoadingState(false));

    if (response) return response;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getInventory = async (
  dispatch: any,
  id: any,
  unitId: any,
  page: any,
  limit: any
) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(
      `/api/inventory/paginated-serial-numbers/${id}?unitId=${unitId}&page=${page}&limit=${limit}`
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data?.data?.serialNumbers;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getIssuance = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/issuance`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getOneIssuance = async (dispatch: any, id: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/issuance/${id}`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getOneRepairTicket = async (dispatch: any, id: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/repair-ticket/${id}`);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const addIssuance = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.post(`/api/issuance`, data);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const addRepairTicket = async (dispatch: any, data: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.post(`/api/repair-ticket`, data);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const updateIssuance = async (dispatch: any, id: any, data: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.put(`/api/issuance/${id}`, data);
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const updateRepairTicket = async (dispatch: any, id: any, data: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.put(
      `/api/repair-ticket/${id}`,
      data
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const AddIssuanceDetailByQR = async (
  dispatch: any,
  id: any,
  data: any
) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.post(
      `/api/issuance/${parseInt(id)}/item/add_by_tracking_number`,
      data
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const removeIssuanceDetailItem = async (
  dispatch: any,
  id: any,
  data: any
) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.delete(
      `/api/issuance/${parseInt(id)}/item/${data}`
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const removeIssuance = async (dispatch: any, id: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.delete(
      `/api/issuance/${parseInt(id)}`
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getUnits = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/unit`);
    dispatch(setLoadingState(false));

    if (response.success) {
      dispatch(setListingData({ listName: "units", data: response?.data }));
    }
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getItems = async (dispatch: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(`/api/item`);
    dispatch(setLoadingState(false));

    if (response.success) {
      dispatch(setListingData({ listName: "items", data: response?.data }));
    }
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};

export const getSerialNumbers = async (dispatch: any, id: any) => {
  try {
    dispatch(setLoadingState(true));
    const response: any = await axiosInstance.get(
      `/api/inventory/part-available-serial-numbers/${id}`
    );
    dispatch(setLoadingState(false));

    if (response.success) return response?.data;
  } catch (error) {
    dispatch(setLoadingState(false));
  }
};
