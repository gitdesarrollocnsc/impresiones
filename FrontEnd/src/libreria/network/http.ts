import apiClient from "./apiClient";
import type { ApiResponse } from "./ApiResponse";

export const http = {
  get: async <T>(url: string, params?: any): Promise<ApiResponse<T>> => {
    return await apiClient.get(url, { params });
  },

  post: async <T>(url: string, body?: any): Promise<ApiResponse<T>> => {
    return await apiClient.post(url, body);
  },

  put: async <T>(url: string, body?: any): Promise<ApiResponse<T>> => {
    return await apiClient.put(url, body);
  },

  delete: async <T>(url: string, body?: any): Promise<ApiResponse<T>> => {
    return await apiClient.delete(url, { data: body });
  },
};

/*
import { apiClient } from "./apiClient ";

export async function httpGet<T>(url: string, params?: any): Promise<T> {
  const response = await apiClient.get<T>(url, { params });
  return response.data;
}

export async function httpPost<T>(url: string, body: any): Promise<T> {
  const response = await apiClient.post<T>(url, body);
  return response.data;
}

export async function httpPut<T>(url: string, body: any): Promise<T> {
  const response = await apiClient.put<T>(url, body);
  return response.data;
}

export async function httpDelete<T>(url: string, data: any): Promise<T> {
  const response = await apiClient.delete<T>(url, { data });
  return response.data;
}
*/
