import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import type { CaptureResult, IdentifiedItem } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

export function useIdentification() {
  return useMutation({
    mutationFn: async (payload: CaptureResult) => {
      const response = await api.post<IdentifiedItem>('/api/identify', payload);
      return response.data;
    },
  });
}
