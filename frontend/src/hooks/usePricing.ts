import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

import type { IdentifiedItem, PricingData } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

export function usePricing() {
  return useMutation({
    mutationFn: async ({ item, query }: { item?: IdentifiedItem; query: string }) => {
      const response = await api.get<PricingData>('/api/pricing', {
        params: {
          brand: item?.brand,
          categoryId: item?.categoryId,
          condition: item?.condition,
          model: item?.model,
          q: query,
          title: item?.title,
        },
      });
      return response.data;
    },
  });
}
