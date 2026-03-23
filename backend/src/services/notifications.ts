import { Resend } from 'resend';

import { config } from '../config';
import type { ListingResult } from '../types';

const resend = new Resend(config.resendApiKey);

export async function sendListingNotification(listing: ListingResult): Promise<void> {
  await resend.emails.send({
    from: 'SnapList <onboarding@resend.dev>',
    html: `
      <h1>Listing Published</h1>
      <p>Your SnapList item is now live on eBay.</p>
      <ul>
        <li><strong>Title:</strong> ${listing.title}</li>
        <li><strong>Price:</strong> $${listing.price.toFixed(2)}</li>
        <li><strong>Listing ID:</strong> ${listing.ebayListingId}</li>
      </ul>
      <p><a href="${listing.ebayListingUrl}">Open live listing</a></p>
    `,
    subject: `SnapList published: ${listing.title}`,
    to: config.notificationEmail,
  });
}
