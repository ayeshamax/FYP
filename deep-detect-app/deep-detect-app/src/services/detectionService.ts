import { API_CONFIG } from '../constants/api';
import { PredictionResponse, ApiResponse } from '../types';

export class DetectionService {
  static async predictImage(imageUri: string): Promise<PredictionResponse> {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'image.jpg',
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PREDICT}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result: ApiResponse<PredictionResponse> = await response.json();
      
      // Check if we got a successful prediction even if there was a server error
      if (result.success && result.data) {
        return result.data;
      }
      
      // If response is not ok, throw an error
      if (!response.ok) {
        throw new Error(result.error || `HTTP error! status: ${response.status}`);
      }
      
      throw new Error(result.error || 'Prediction failed');
    } catch (error: any) {
      throw new Error(`Detection failed: ${error.message}`);
    }
  }

  static async predictVideo(videoUri: string): Promise<PredictionResponse> {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: videoUri,
        type: 'video/mp4',
        name: 'video.mp4',
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PREDICT}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result: ApiResponse<PredictionResponse> = await response.json();
      
      // Check if we got a successful prediction even if there was a server error
      if (result.success && result.data) {
        return result.data;
      }
      
      // If response is not ok, throw an error
      if (!response.ok) {
        throw new Error(result.error || `HTTP error! status: ${response.status}`);
      }
      
      throw new Error(result.error || 'Prediction failed');
    } catch (error: any) {
      throw new Error(`Detection failed: ${error.message}`);
    }
  }

  static async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH}`, {
        method: 'GET',
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}
