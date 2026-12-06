import { useEffect, useState } from 'react';

function App() {
  const [backendInfo, setBackendInfo] = useState(null);
  const [backendError, setBackendError] = useState('');

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await fetch('http://localhost:5000/api/health');

        if (!response.ok) {
          throw new Error('Backend returned an error.');
        }

        const data = await response.json();
        setBackendInfo(data);
      } catch (error) {
        setBackendError('Backend not connected. Start the backend first.');
      }
    }

    checkBackend();
  }, []);

  const statusBadge = backendError
    ? 'badge-error'
    : backendInfo
      ? 'badge-success'
      : 'badge-warning';

  const statusText = backendError
    ? 'Backend not connected'
    : backendInfo
      ? 'Backend connected'
      : 'Checking backend...';

  return (
    <div className="min-h-screen bg-base-200">
      <div className="navbar bg-primary text-primary-content">
        <div className="flex-1">
          <span className="btn btn-ghost text-xl">EduStore Connect AI</span>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h1 className="text-3xl font-bold">Phase 1 Foundation Test</h1>
            <p>
              React frontend and Express backend are being connected for the
              EduStore Connect AI mini-capstone.
            </p>
            <p className="text-sm opacity-70">
              Scope: Digos City, Davao del Sur · Fictional/synthetic data only
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className={`badge ${statusBadge}`}>{statusText}</span>
              <span className="text-sm">Backend URL: http://localhost:5000</span>
            </div>

            {backendInfo && (
              <p className="mt-3 text-sm">
                Database status: <strong>{backendInfo.database}</strong>
              </p>
            )}

            {backendError && (
              <div className="alert alert-error mt-4">
                <span>{backendError}</span>
              </div>
            )}

            <div className="card-actions mt-6">
              <button className="btn btn-primary" type="button">
                Phase 1 test only - actual features come next
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;