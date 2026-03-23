import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import type { ListingRequest, ListingResult } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

export function useListing() {
  return useMutation({
    mutationFn: async (payload: ListingRequest) => {
      const response = await api.post<ListingResult>('/api/list', payload);
      return response.data;
    },
  });
}
