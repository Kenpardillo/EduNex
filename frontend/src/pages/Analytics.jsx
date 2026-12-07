import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAnalyticsSummary } from '../services/api';

function formatMoney(value) {
  return `PHP ${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString('en-PH');
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const result = await fetchAnalyticsSummary();
        setData(result);
      } catch (err) {
        setError(err.message || 'Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10">Loading analytics...</main>;
  }

  if (error || !data) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="alert alert-error">
          <span>{error || 'No analytics data available.'}</span>
        </div>
        <p className="mt-4 text-sm opacity-70">
          If the AI pipeline has not been run yet, open a terminal at the project root and run:
          <br />
          <code>python .\ai\03_forecast_demand.py</code>, then{' '}
          <code>python .\ai\04_recommend_products.py</code>, then{' '}
          <code>python .\ai\05_build_analytics.py</code>
        </p>
      </main>
    );
  }

  const {
    kpis,
    recent_daily = [],
    store_ranking = [],
    top_products = [],
    forecast,
    recommendations = [],
  } = data;

  const maxDailyRevenue = Math.max(...recent_daily.map((d) => d.revenue), 1);
  const growth = kpis.revenue_growth_7d_pct;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">AI Analytics</h1>
      <p className="mt-1 text-sm opacity-70">
        {data.disclaimer} Generated {new Date(data.generated_at).toLocaleString()}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card bg-base-100 shadow">
          <div className="card-body p-5">
            <div className="text-xs uppercase opacity-60">Total revenue</div>
            <div className="text-2xl font-bold">{formatMoney(kpis.total_revenue)}</div>
            {growth !== null && growth !== undefined && (
              <div className={`text-sm ${growth >= 0 ? 'text-success' : 'text-error'}`}>
                {growth >= 0 ? '+' : ''}
                {growth}% vs previous 7 days
              </div>
            )}
          </div>
        </div>
        <div className="card bg-base-100 shadow">
          <div className="card-body p-5">
            <div className="text-xs uppercase opacity-60">Units sold</div>
            <div className="text-2xl font-bold">{formatNumber(kpis.total_units)}</div>
          </div>
        </div>
        <div className="card bg-base-100 shadow">
          <div className="card-body p-5">
            <div className="text-xs uppercase opacity-60">Orders</div>
            <div className="text-2xl font-bold">{formatNumber(kpis.total_orders)}</div>
          </div>
        </div>
        <div className="card bg-base-100 shadow">
          <div className="card-body p-5">
            <div className="text-xs uppercase opacity-60">Avg order value</div>
            <div className="text-2xl font-bold">{formatMoney(kpis.avg_order_value)}</div>
          </div>
        </div>
      </div>

      {recent_daily.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-bold">Revenue, last {recent_daily.length} days</h2>
          <div className="mt-4 rounded-box bg-base-100 p-4 shadow">
            <div className="flex h-40 items-end gap-1">
              {recent_daily.map((d) => (
                <div
                  key={d.sale_date}
                  className="tooltip flex h-full flex-1 items-end"
                  data-tip={`${d.sale_date} - ${formatMoney(d.revenue)}`}
                >
                  <div
                    className="w-full rounded-t bg-primary"
                    style={{ height: `${Math.max(3, (d.revenue / maxDailyRevenue) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {forecast && (
        <section className="mt-8">
          <h2 className="text-2xl font-bold">Next-week demand forecast</h2>
          <p className="mt-1 text-sm opacity-70">
            Model: {forecast.model} · Trained on {forecast.training_periods} weeks ·{' '}
            Validation MAE: {forecast.mae_units} units (held-out week {forecast.holdout_period})
          </p>
          <div className="mt-4 overflow-x-auto rounded-box bg-base-100 shadow">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Forecast units</th>
                  <th>Avg price</th>
                  <th>Forecast revenue</th>
                </tr>
              </thead>
              <tbody>
                {forecast.forecasts.map((item) => (
                  <tr key={item.product_id}>
                    <td>
                      <Link className="link" to={`/products/${item.product_id}`}>
                        {item.product_name}
                      </Link>
                    </td>
                    <td>{formatNumber(item.forecast_units)}</td>
                    <td>{formatMoney(item.avg_unit_price)}</td>
                    <td>{formatMoney(item.forecast_revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {recommendations.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-bold">Related products</h2>
          <p className="mt-1 text-sm opacity-70">{data.recommendation_note}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {recommendations.map((rec) => (
              <div key={rec.product_id} className="card bg-base-100 shadow">
                <div className="card-body p-5">
                  <Link to={`/products/${rec.product_id}`} className="card-title text-lg link">
                    {rec.product_name}
                  </Link>
                  <div className="text-sm opacity-70">Often appears with:</div>
                  <div className="flex flex-wrap gap-2">
                    {rec.similar.map((item) => (
                      <Link
                        key={item.product_id}
                        to={`/products/${item.product_id}`}
                        className="badge badge-outline gap-1"
                      >
                        {item.product_name}
                        <span className="opacity-60">{item.score.toFixed(2)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold">Store ranking by revenue</h2>
          <div className="mt-4 overflow-x-auto rounded-box bg-base-100 shadow">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Store</th>
                  <th>Units</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {store_ranking.map((row) => (
                  <tr key={row.rank}>
                    <td>{row.rank}</td>
                    <td>{row.store_name}</td>
                    <td>{formatNumber(row.units_sold)}</td>
                    <td>{formatMoney(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold">Top products by units</h2>
          <div className="mt-4 overflow-x-auto rounded-box bg-base-100 shadow">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {top_products.map((row) => (
                  <tr key={row.product_name}>
                    <td>{row.product_name}</td>
                    <td>{formatNumber(row.units)}</td>
                    <td>{formatMoney(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}