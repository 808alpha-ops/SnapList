import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

import { BarcodeScanner } from './components/capture/BarcodeScanner';
import { CaptureTab } from './components/capture/CaptureTab';
import { PhotoCapture } from './components/capture/PhotoCapture';
import { TextSearch } from './components/capture/TextSearch';
import { HistoryTable } from './components/history/HistoryTable';
import { SuccessScreen } from './components/listing/SuccessScreen';
import { PricingScreen } from './components/pricing/PricingScreen';
import { IdentificationReview } from './components/review/IdentificationReview';
import { ErrorMessage } from './components/shared/ErrorMessage';
import { StepIndicator } from './components/shared/StepIndicator';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

function App() {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await api.get<{ status: string }>('/health');
      return response.data;
    },
  });

  return (
    <main className="min-h-screen px-6 py-10 text-sand sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="rounded-[2rem] border border-white/10 bg-black/20 p-8 shadow-panel backdrop-blur">
          <p className="text-xs uppercase tracking-[0.35em] text-rust">Desktop Listing Workflow</p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-5xl text-sand">SnapList</h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-sand/75">
                Step 1 scaffold is live. The frontend is running on Vite, the backend is running on
                Express, and this page checks the API health endpoint over CORS.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-sand/80">
              <div className="text-xs uppercase tracking-[0.2em] text-sand/50">Backend Health</div>
              <div className="mt-2 text-lg font-semibold">
                {healthQuery.isLoading && 'Checking...'}
                {healthQuery.isSuccess && healthQuery.data.status}
                {healthQuery.isError && 'Unavailable'}
              </div>
            </div>
          </div>
        </header>

        <StepIndicator currentStep={1} />

        {healthQuery.isError ? (
          <ErrorMessage message="The frontend could not reach the backend health endpoint. Make sure the Express server is running on localhost:3001." />
        ) : null}

        <section className="grid gap-6 xl:grid-cols-2">
          <PhotoCapture />
          <BarcodeScanner />
          <TextSearch />
          <IdentificationReview />
          <PricingScreen />
          <SuccessScreen />
        </section>

        <CaptureTab />
        <HistoryTable />
      </div>
    </main>
  );
}

export default App;
