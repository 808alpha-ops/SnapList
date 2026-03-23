import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import type { ListingDraft } from '../../types';
import { SuccessScreen } from './SuccessScreen';

const draft: ListingDraft = {
  approvedPrice: 89.99,
  isPriceApproved: true,
  item: {
    brand: 'Canon',
    category: 'Digital Cameras',
    categoryId: '31388',
    condition: 'GOOD',
    confidence: 'high',
    description: 'Compact camera with charger.',
    features: ['Camera', 'Charger'],
    model: 'PowerShot',
    name: 'Canon Camera',
    title: 'Canon PowerShot Camera Bundle',
  },
  priceQuery: 'Canon PowerShot Camera',
};

describe('SuccessScreen', () => {
  it('shows publish-preparation details from the chosen draft', () => {
    render(
      <SuccessScreen
        canPublish
        draft={draft}
        isPublishing={false}
        listingError={null}
        listingResult={null}
        onPublish={() => undefined}
        onResetResult={() => undefined}
      />,
    );

    expect(screen.getByText('Canon PowerShot Camera Bundle')).toBeInTheDocument();
    expect(screen.getByText('$89.99')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('31388')).toBeInTheDocument();
  });

  it('shows publish success details when a listing result exists', () => {
    render(
      <SuccessScreen
        canPublish
        draft={draft}
        isPublishing={false}
        listingError={null}
        listingResult={{
          ebayListingId: 'abc123',
          ebayListingUrl: 'https://example.com/listing',
          listedAt: '2026-03-23T00:00:00.000Z',
          notificationSent: true,
          price: 89.99,
          success: true,
          title: 'Canon PowerShot Camera Bundle',
        }}
        onPublish={() => undefined}
        onResetResult={() => undefined}
      />,
    );

    expect(screen.getByText('Listing ID: abc123')).toBeInTheDocument();
    expect(screen.getByText('Notification: Email sent')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open live listing' })).toHaveAttribute('href', 'https://example.com/listing');
  });
});
