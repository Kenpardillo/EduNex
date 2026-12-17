import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAnalyticsSummary } from '../services/api';
import { clearSession, getStoredUser } from '../services/auth';
import { checkSalesUpdates } from '../services/notifications';
import NotificationBell from '../components/NotificationBell';
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  ChevronDown,
  Clock,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import './Analytics.css';

const sidebarItems = [
  { label: 'Dashboard', to: '/dashboard/admin', Icon: LayoutDashboard },
  { label: 'Analytics', to: '/analytics', Icon: BarChart3 },
  { label: 'Products', to: '/products', Icon: Package },
  { label: 'Stores', to: '/stores', Icon: Store },
  { label: 'Settings', to: '/settings', Icon: Settings },
];

const formatMoney = (value) => `PHP ${Number(value || 0).toLocaleString('en-PH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}`;

const formatNumber = (value) => Number(value || 0).toLocaleString('en-PH');

function getDisplayDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function RevenueChart({ days }) {
  const width = 780;
  const height = 260;
  const padding = { top: 17, right: 16, bottom: 42, left: 62 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const maxRevenue = Math.max(...days.map((day) => Number(day.revenue || 0)), 1);
  const scaleMax = maxRevenue * 1.15;
  const points = days.map((day, index) => ({
    day,
    x: padding.left + (days.length > 1 ? (index / (days.length - 1)) * plotWidth : plotWidth / 2),
    y: padding.top + (1 - Number(day.revenue || 0) / scaleMax) * plotHeight,
  }));
  const linePath = points.map((point, index) => (
    `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
  )).join(' ');
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`
    : '';
  const yTicks = [0, .25, .5, .75, 1];
  const xIndexes = [...new Set([0, 2, 4, 6, 8, 10, 12, days.length - 1])]
    .filter((index) => index >= 0 && index < days.length);

  return (
    <div className="analytics-chart-wrap">
      <svg
        className="analytics-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Daily revenue from ${getDisplayDate(days[0].sale_date)} to ${getDisplayDate(days[days.length - 1].sale_date)}`}
      >
        <defs>
          <linearGradient id="revenue-area-gradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#8174E8" stopOpacity=".22" />
            <stop offset="100%" stopColor="#8174E8" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {yTicks.map((tick) => {
          const y = padding.top + (1 - tick) * plotHeight;
          const value = scaleMax * tick;
          return (
            <g key={tick}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y}
                y2={y}
                className="analytics-chart__gridline"
              />
              <text x={padding.left - 10} y={y + 4} textAnchor="end" className="analytics-chart__axis-label">
                {value === 0 ? '0' : `${(value / 1000).toFixed(value < 10000 ? 1 : 0)}k`}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#revenue-area-gradient)" />
        <path d={linePath} className="analytics-chart__line" />
        {points.map(({ day, x, y }) => (
          <circle key={day.sale_date} cx={x} cy={y} r="3.5" className="analytics-chart__point">
            <title>{`${getDisplayDate(day.sale_date)}: ${formatMoney(day.revenue)}`}</title>
          </circle>
        ))}
        {xIndexes.map((index) => (
          <text
            key={days[index].sale_date}
            x={points[index].x}
            y={height - 13}
            textAnchor="middle"
            className="analytics-chart__axis-label"
          >
            {getDisplayDate(days[index].sale_date)}
          </text>
        ))}
      </svg>
    </div>
  );
}

function MetricCard({ title, value, note, Icon, tone }) {
  return (
    <article className="analytics-metric-card">
      <div className="analytics-metric-card__top">
        <span>{title}</span>
        <span className={`analytics-metric-card__icon ${tone}`}>
          <Icon size={19} strokeWidth={1.8} />
        </span>
      </div>
      <strong className="analytics-metric-card__value">{value}</strong>
      {note && <span className="analytics-metric-card__note">{note}</span>}
    </article>
  );
}

function EmptyRows({ children, columns }) {
  return (
    <tr>
      <td colSpan={columns} className="analytics-table-empty">{children}</td>
    </tr>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAnalyticsSummary()
      .then((result) => {
        if (active) {
          const user = getStoredUser();
          const accountKey = `${result.scope || 'admin'}:${user?.id ?? user?.email ?? 'account'}`;
          checkSalesUpdates(result, accountKey);
          setData(result);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const user = getStoredUser();
  const accountName = user?.name || user?.fullName || user?.email || 'Admin User';
  const initials = accountName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const report = data || {};
  const isSeller = report.scope === 'seller';
  const visibleSidebarItems = isSeller
    ? sidebarItems.map((item) => item.label === 'Dashboard' ? { ...item, to: '/dashboard/seller' } : item)
    : sidebarItems;
  const kpis = report.kpis || {};
  const recentDaily = report.recent_daily || [];
  const storeRanking = report.store_ranking || [];
  const topProducts = report.top_products || [];
  const forecast = report.forecast || null;
  const recommendations = report.recommendations || [];
  const forecastRows = forecast?.forecasts || [];
  const inventory = report.inventory || [];
  const query = search.trim().toLowerCase();

  const filteredRecommendations = recommendations.filter((item) => (
      !query
      || item.product_name?.toLowerCase().includes(query)
      || item.similar?.some((similar) => similar.product_name?.toLowerCase().includes(query))
  ));
  const filteredForecasts = forecastRows.filter((item) => !query || item.product_name?.toLowerCase().includes(query));
  const filteredStores = storeRanking.filter((item) => !query || item.store_name?.toLowerCase().includes(query));
  const filteredProducts = topProducts.filter((item) => !query || item.product_name?.toLowerCase().includes(query));
  const filteredInventory = inventory.filter((item) => (
    !query
    || item.product_name?.toLowerCase().includes(query)
    || item.category_name?.toLowerCase().includes(query)
  ));

  if (loading) {
    return (
      <main className="analytics-state-page">
        <div className="analytics-state-card">
          <span className="analytics-loader" />
          <p>Loading AI analytics...</p>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="analytics-state-page">
        <div className="analytics-state-card analytics-state-card--error">
          <AlertCircle size={42} />
          <h1>Analytics are unavailable</h1>
          <p>{error || 'Run the Python AI pipeline first.'}</p>
          <code>python .\ai\03_forecast_demand.py → 04_recommend_products.py → 05_build_analytics.py</code>
          <Link to="/products">Browse products</Link>
        </div>
      </main>
    );
  }

  const growth = Number(kpis.revenue_growth_7d_pct || 0);

  return (
    <main className="analytics-app">
      {sidebarOpen && (
        <button
          type="button"
          className="analytics-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={`analytics-sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <Link to="/" className="analytics-brand">
          <span className="analytics-brand__mark"><ShoppingBag size={21} /></span>
          <span><strong>EduStore</strong><small>CONNECT AI</small></span>
        </Link>

        <div className="analytics-sidebar__section-label">WORKSPACE</div>
        <nav className="analytics-sidebar__nav" aria-label="Main navigation">
          {visibleSidebarItems.map(({ label, to, Icon }) => (
            <Link
              key={label}
              to={to}
              className={`analytics-sidebar__link${label === 'Analytics' ? ' is-active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {label === 'Analytics' && <span className="analytics-sidebar__active-dot" />}
            </Link>
          ))}
        </nav>

        <div className="analytics-sidebar__bottom">
          <div className="analytics-workspace-card">
            <span className="analytics-workspace-card__icon"><TrendingUp size={17} /></span>
            <div><strong>AI Insights</strong><small>Data-driven decisions</small></div>
          </div>
          <button type="button" className="analytics-sidebar__logout" onClick={clearSession}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <section className="analytics-main">
        <header className="analytics-topbar">
          <button
            type="button"
            className="analytics-mobile-menu"
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <label className="analytics-global-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search anything..."
              aria-label="Search analytics"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>

          <div className="analytics-topbar__actions">
            <NotificationBell />

            <div className="analytics-popover-wrap">
              <button
                type="button"
                className="analytics-profile-button"
                aria-expanded={accountOpen}
                onClick={() => {
                  setAccountOpen(!accountOpen);
                }}
              >
                <span className="analytics-avatar">{initials || 'AD'}</span>
                <span className="analytics-profile-button__name">{accountName}</span>
                <ChevronDown size={15} />
              </button>
              {accountOpen && (
                <div className="analytics-popover analytics-popover--account">
                  <span>{accountName}</span>
                  <Link to="/settings" onClick={() => setAccountOpen(false)}>Account settings</Link>
                  <button type="button" onClick={clearSession}><LogOut size={15} /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="analytics-content">
          <div className="analytics-page-heading">
            <div>
              <div className="analytics-breadcrumb">Workspace <span>/</span> Analytics</div>
              <h1>{isSeller ? 'Store Analytics' : 'AI Analytics'}</h1>
              <p>
                {isSeller
                  ? `Revenue and inventory for ${report.store_name || 'your store'}.`
                  : 'Track performance and make smarter decisions across all stores.'}
              </p>
            </div>
            <div className="analytics-date-range">
              <CalendarDays size={16} />
              <span>Last 14 days</span>
              <ChevronDown size={14} />
            </div>
          </div>

          {!isSeller && report.disclaimer && (
            <p className="analytics-disclaimer">{report.disclaimer}</p>
          )}

          <section className="analytics-metrics" aria-label="Business performance">
            {isSeller ? (
              <>
                <MetricCard
                  title="Total Sales Revenue"
                  value={formatMoney(kpis.total_revenue)}
                  note={<span>From your store&apos;s sales</span>}
                  Icon={DollarSign}
                  tone="tone-purple"
                />
                <MetricCard
                  title="Units Sold"
                  value={formatNumber(kpis.total_units)}
                  note={<span>Across your products</span>}
                  Icon={Package}
                  tone="tone-blue"
                />
                <MetricCard
                  title="Products In Stock"
                  value={formatNumber(kpis.products_in_stock)}
                  note={<span>Available product listings</span>}
                  Icon={ShoppingBag}
                  tone="tone-pink"
                />
                <MetricCard
                  title="Units In Stock"
                  value={formatNumber(kpis.total_stock_units)}
                  note={<span>Current available inventory</span>}
                  Icon={Store}
                  tone="tone-lilac"
                />
              </>
            ) : (
              <>
                <MetricCard
                  title="Total Revenue"
                  value={formatMoney(kpis.total_revenue)}
                  note={<span className={growth >= 0 ? 'is-positive' : 'is-negative'}>{growth >= 0 ? '+' : ''}{growth.toFixed(1)}% <span>vs. previous 7 days</span></span>}
                  Icon={DollarSign}
                  tone="tone-purple"
                />
                <MetricCard
                  title="Units Sold"
                  value={formatNumber(kpis.total_units)}
                  note={<span>Across all products</span>}
                  Icon={Package}
                  tone="tone-blue"
                />
                <MetricCard
                  title="Orders"
                  value={formatNumber(kpis.total_orders)}
                  note={<span>Completed transactions</span>}
                  Icon={ShoppingBag}
                  tone="tone-pink"
                />
                <MetricCard
                  title="Average Order Value"
                  value={formatMoney(kpis.avg_order_value)}
                  note={<span>Revenue per order</span>}
                  Icon={Clock}
                  tone="tone-lilac"
                />
              </>
            )}
          </section>

          <section className="analytics-panel analytics-revenue-panel">
            <div className="analytics-panel__heading">
              <div>
                <span className="analytics-section-kicker">{isSeller ? 'YOUR STORE' : 'REVENUE OVERVIEW'}</span>
                <h2>Revenue — Last {recentDaily.length} Days</h2>
              </div>
              <span className="analytics-panel-badge"><span /> Daily revenue</span>
            </div>
            {recentDaily.length > 0 ? (
              <RevenueChart days={recentDaily} />
            ) : (
              <p className="analytics-table-empty">No daily revenue data is available.</p>
            )}
          </section>

          {isSeller ? (
            <section className="analytics-panel">
              <div className="analytics-panel__heading">
                <div>
                  <span className="analytics-section-kicker">CURRENT INVENTORY</span>
                  <h2>Products In Stock</h2>
                  <p>Stock levels and prices across your store listings.</p>
                </div>
                <span className="analytics-method-badge">{formatNumber(kpis.total_stock_units)} units available</span>
              </div>
              <div className="analytics-table-scroll">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Stock</th>
                      <th>Unit Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventory.map((item) => (
                      <tr key={item.product_id}>
                        <td>{item.product_name}</td>
                        <td>{item.category_name || 'Uncategorized'}</td>
                        <td>{formatNumber(item.stock_quantity)}</td>
                        <td>{item.price === null ? '—' : formatMoney(item.price)}</td>
                        <td>
                          <span className={`analytics-stock-status${item.stock_quantity > 0 ? '' : ' is-out'}`}>
                            {item.stock_quantity > 0 ? 'In stock' : 'Out of stock'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredInventory.length === 0 && (
                      <EmptyRows columns={5}>
                        {inventory.length === 0
                          ? 'No product listings are assigned to your store yet.'
                          : `No inventory matches “${search}”.`}
                      </EmptyRows>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section className="analytics-panel">
            <div className="analytics-panel__heading">
              <div>
                <span className="analytics-section-kicker">RECOMMENDATION ENGINE</span>
                <h2>Related Products</h2>
                <p>Products frequently purchased together, ranked by similarity.</p>
              </div>
              <span className="analytics-method-badge">Cosine similarity</span>
            </div>
            <div className="analytics-recommendation-grid">
              {filteredRecommendations.map((recommendation) => (
                <article className="analytics-recommendation-card" key={recommendation.product_id}>
                  <div className="analytics-recommendation-card__title">
                    <span><Package size={17} /></span>
                    <h3>{recommendation.product_name}</h3>
                  </div>
                  <div className="analytics-similar-list">
                    {(recommendation.similar || []).map((similar) => {
                      const score = Number(similar.score || 0);
                      return (
                        <div className="analytics-similar-item" key={similar.product_id}>
                          <span>{similar.product_name}</span>
                          <div className="analytics-similar-meter">
                            <span style={{ width: `${Math.min(100, Math.max(0, score * 100))}%` }} />
                          </div>
                          <strong>{score.toFixed(3)}</strong>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
              {filteredRecommendations.length === 0 && (
                <p className="analytics-table-empty">No related products match “{search}”.</p>
              )}
            </div>
            <p className="analytics-panel-footnote">
              Similarities are calculated from synthetic co-purchase basket data.
            </p>
            </section>
          )}

          {!isSeller && <section className="analytics-panel">
            <div className="analytics-panel__heading analytics-panel__heading--forecast">
              <div>
                <span className="analytics-section-kicker">MACHINE LEARNING</span>
                <h2>Next-Week Demand Forecast</h2>
                <p>Predicted demand to help stores prepare their inventory.</p>
              </div>
              <div className="analytics-model-badge">
                <span>MODEL</span>
                <strong>Ridge Regression</strong>
                <small>MAE {forecast?.mae_units ?? '—'} units</small>
              </div>
            </div>
            <div className="analytics-table-scroll">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Forecast Units</th>
                    <th>Average Price</th>
                    <th>Forecast Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredForecasts.map((item) => (
                    <tr key={item.product_id}>
                      <td><Link to={`/products/${item.product_id}`}>{item.product_name}</Link></td>
                      <td>{formatNumber(item.forecast_units)} <span className="analytics-table-unit">units</span></td>
                      <td>{formatMoney(item.avg_unit_price)}</td>
                      <td className="analytics-table-highlight">{formatMoney(item.forecast_revenue)}</td>
                    </tr>
                  ))}
                  {filteredForecasts.length === 0 && (
                    <EmptyRows columns={4}>No forecast products match “{search}”.</EmptyRows>
                  )}
                </tbody>
              </table>
            </div>
          </section>}

          {!isSeller && <div className="analytics-bottom-grid">
            <section className="analytics-panel">
              <div className="analytics-panel__heading">
                <div>
                  <span className="analytics-section-kicker">STORE PERFORMANCE</span>
                  <h2>Store Ranking by Revenue</h2>
                </div>
                <span className="analytics-heading-icon"><Store size={18} /></span>
              </div>
              <div className="analytics-table-scroll">
                <table className="analytics-table">
                  <thead>
                    <tr><th>Rank</th><th>Store Name</th><th>Units Sold</th><th>Revenue</th></tr>
                  </thead>
                  <tbody>
                    {filteredStores.map((row) => (
                      <tr key={row.rank}>
                        <td><span className={`analytics-rank${row.rank === 1 ? ' is-first' : ''}`}>{row.rank}</span></td>
                        <td>{row.store_name}</td>
                        <td>{formatNumber(row.units_sold)}</td>
                        <td className="analytics-table-highlight">{formatMoney(row.revenue)}</td>
                      </tr>
                    ))}
                    {filteredStores.length === 0 && <EmptyRows columns={4}>No stores match “{search}”.</EmptyRows>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="analytics-panel">
              <div className="analytics-panel__heading">
                <div>
                  <span className="analytics-section-kicker">BEST SELLERS</span>
                  <h2>Top Products by Units</h2>
                </div>
                <span className="analytics-heading-icon"><TrendingUp size={18} /></span>
              </div>
              <div className="analytics-table-scroll">
                <table className="analytics-table">
                  <thead>
                    <tr><th>Rank</th><th>Product Name</th><th>Units Sold</th><th>Revenue</th></tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((row, index) => (
                      <tr key={row.product_name}>
                        <td><span className={`analytics-rank${index === 0 ? ' is-first' : ''}`}>{index + 1}</span></td>
                        <td>{row.product_name}</td>
                        <td>{formatNumber(row.units)}</td>
                        <td className="analytics-table-highlight">{formatMoney(row.revenue)}</td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && <EmptyRows columns={4}>No products match “{search}”.</EmptyRows>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>}

          <footer className="analytics-footer">
            <span>EduStore Connect AI · {isSeller ? report.store_name : 'Analytics'}</span>
            <span>Updated {report.generated_at ? new Date(report.generated_at).toLocaleString() : 'recently'}</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
