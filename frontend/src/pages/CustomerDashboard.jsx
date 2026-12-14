/*
import { Link } from 'react-router-dom';

export default function CustomerDashboard() {
  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <p className="text-sm font-semibold text-success">
            CUSTOMER PORTAL
          </p>
          <h1 className="text-3xl font-bold mt-2">
            Welcome, Customer!
          </h1>
          <p className="opacity-70 mt-2">
            Discover affordable school supplies near you.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">

          <Link to="/products" className="card bg-base-100 shadow-md hover:shadow-xl transition">
            <div className="card-body">
              <span className="text-4xl">📚</span>
              <h2 className="card-title">Browse Products</h2>
              <p>Find school supplies you need.</p>
            </div>
          </Link>

          <Link to="/stores" className="card bg-base-100 shadow-md hover:shadow-xl transition">
            <div className="card-body">
              <span className="text-4xl">🏪</span>
              <h2 className="card-title">Find Stores</h2>
              <p>Discover registered school supply stores.</p>
            </div>
          </Link>

          <Link to="/analytics" className="card bg-base-100 shadow-md hover:shadow-xl transition">
            <div className="card-body">
              <span className="text-4xl">📊</span>
              <h2 className="card-title">Product Insights</h2>
              <p>Explore product demand information.</p>
            </div>
          </Link>

        </div>

        <div className="mt-8">
          <Link to="/" className="btn btn-outline btn-success">
            Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}*/

import { useState } from 'react';
import { Link } from 'react-router-dom';

const menuItems = [
  { name: 'Dashboard', icon: '⌂', id: 'dashboard' },
  { name: 'Find Products', icon: '⌕', id: 'products' },
  { name: 'Categories', icon: '▦', id: 'categories' },
  { name: 'Compare Prices', icon: '⇄', id: 'compare' },
  { name: 'Explore Stores', icon: '▣', id: 'stores' },
  { name: 'AI Recommendations', icon: '✦', id: 'recommendations' },
];

const accountItems = [
  { name: 'My Profile', icon: '♙', id: 'profile' },
  { name: 'Settings', icon: '⚙', id: 'settings' },
];

export default function CustomerDashboard() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeItem = [...menuItems, ...accountItems].find(
    (item) => item.id === activePage
  );

  const pageDescriptions = {
    dashboard: 'Discover affordable school supplies near you.',
    products: 'Search for the school supplies you need.',
    categories: 'Browse school supplies by category.',
    compare: 'Compare product prices from different stores.',
    stores: 'Discover registered school supply stores.',
    recommendations: 'Explore AI-powered product suggestions.',
    profile: 'Manage your customer information.',
    settings: 'Customize your account preferences.',
  };

  function renderMenu(items) {
    return items.map((item) => (
      <button
        key={item.id}
        onClick={() => {
          setActivePage(item.id);
          setSidebarOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl
          text-left transition-all duration-200 hover:translate-x-1
          ${
            activePage === item.id
              ? 'bg-[#71845f] text-white shadow-md'
              : 'text-[#52604c] hover:bg-[#dfe7d7] hover:shadow-sm'
          }`}
      >
        <span className="text-xl w-6 text-center">{item.icon}</span>
        <span className="text-sm font-semibold">{item.name}</span>
        {activePage === item.id && (
          <span className="ml-auto w-2 h-2 rounded-full bg-[#E8412C]" />
        )}
      </button>
    ));
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#343b32]">

      {/* MOBILE MENU BUTTON */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-[#71845f] text-white p-3 rounded-xl shadow-lg"
        aria-label="Toggle sidebar"
      >
        ☰
      </button>

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-72 bg-[#edf1e7]
        border-r border-[#e0e5d9] p-5 flex flex-col
        transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      >
        {/* BRAND */}
        <div className="flex items-center gap-3 px-2 py-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#71845f] text-white flex items-center justify-center text-2xl shadow-md">
            🎓
          </div>
          <div>
            <h2 className="font-extrabold text-lg leading-tight">
              EduStore
            </h2>
            <p className="text-xs text-[#71845f] font-semibold">
              CONNECT AI
            </p>
          </div>
        </div>

        {/* MAIN MENU */}
        <div className="mb-4">
          <p className="text-xs font-bold tracking-widest text-[#8a9580] px-4 mb-3">
            MAIN MENU
          </p>
          <nav className="space-y-2">
            {renderMenu(menuItems)}
          </nav>
        </div>

        {/* ACCOUNT MENU */}
        <div className="mt-7">
          <p className="text-xs font-bold tracking-widest text-[#8a9580] px-4 mb-3">
            ACCOUNT
          </p>
          <nav className="space-y-2">
            {renderMenu(accountItems)}
          </nav>
        </div>

        {/* SIDEBAR FOOTER */}
        <div className="mt-auto bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-2xl mb-2">❤️</div>
          <p className="font-bold text-sm">Study smarter!</p>
          <p className="text-xs text-gray-500 mt-1">
            Find affordable school supplies with EduStore.
          </p>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          aria-label="Close sidebar"
        />
      )}

      {/* MAIN CONTENT */}
      <main className="lg:ml-72 min-h-screen">

        {/* TOP NAVIGATION */}
        <header className="h-20 bg-white border-b border-[#e7e6dc] px-6 lg:px-10 flex items-center justify-between">
          <div className="pl-12 lg:pl-0">
            <p className="text-xs text-gray-400 font-semibold">
              CUSTOMER PORTAL
            </p>
            <p className="font-bold text-sm">
              EduStore Connect AI
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              className="relative w-10 h-10 rounded-xl bg-[#F7F5EF] hover:bg-[#edf1e7] transition"
              aria-label="Notifications"
            >
              🔔
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#E8412C]" />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-[#71845f] text-white flex items-center justify-center font-bold">
                C
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold">Customer</p>
                <p className="text-xs text-gray-400">Student Account</p>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="p-6 lg:p-10">

          <div className="mb-8">
            <p className="text-sm font-bold text-[#E8412C] mb-2">
              WELCOME BACK!
            </p>
            <h1 className="text-2xl lg:text-3xl font-extrabold">
              {activePage === 'dashboard'
                ? 'Welcome, Customer! 👋'
                : activeItem?.name}
            </h1>
            <p className="text-gray-500 mt-2 text-sm">
              {pageDescriptions[activePage]}
            </p>
          </div>

          {activePage === 'dashboard' ? (
            <>
              {/* SEARCH */}
              <div className="bg-white rounded-2xl p-5 shadow-sm mb-8">
                <h2 className="font-bold mb-3">
                  What school supplies are you looking for?
                </h2>
                <Link
                  to="/products"
                  className="flex items-center gap-3 bg-[#F7F5EF] rounded-xl px-4 py-4 hover:shadow-md transition"
                >
                  <span className="text-xl">🔍</span>
                  <span className="text-sm text-gray-400">
                    Search notebooks, pens, bags, calculators...
                  </span>
                  <span className="ml-auto text-[#71845f] font-bold">
                    →
                  </span>
                </Link>
              </div>

              {/* QUICK ACCESS */}
              <div className="mb-8">
                <h2 className="text-lg font-bold mb-4">
                  Quick Access
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {[
                    {
                      title: 'Find Products',
                      desc: 'Discover school essentials.',
                      icon: '📚',
                      color: 'bg-[#edf1e7]',
                      page: 'products',
                    },
                    {
                      title: 'Compare Prices',
                      desc: 'Find affordable prices.',
                      icon: '💰',
                      color: 'bg-[#fff0eb]',
                      page: 'compare',
                    },
                    {
                      title: 'Explore Stores',
                      desc: 'Discover nearby stores.',
                      icon: '🏪',
                      color: 'bg-[#f0eee4]',
                      page: 'stores',
                    },
                  ].map((card) => (
                    <button
                      key={card.page}
                      onClick={() => setActivePage(card.page)}
                      className="text-left bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                    >
                      <div className={`w-14 h-14 ${card.color} rounded-2xl flex items-center justify-center text-3xl mb-4`}>
                        {card.icon}
                      </div>
                      <h3 className="font-bold text-base">
                        {card.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-2">
                        {card.desc}
                      </p>
                      <p className="text-sm text-[#E8412C] font-bold mt-4">
                        Explore →
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* AI RECOMMENDATIONS */}
              <div className="bg-[#71845f] text-white rounded-2xl p-7 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-white/80 font-semibold">
                      ✨ SMART SHOPPING
                    </p>
                    <h2 className="text-xl font-extrabold mt-2">
                      AI Recommendations
                    </h2>
                    <p className="text-sm text-white/80 mt-2">
                      Discover school supplies recommended for you.
                    </p>
                  </div>
                  <button
                    onClick={() => setActivePage('recommendations')}
                    className="bg-[#E8412C] hover:bg-[#c93220] px-5 py-3 rounded-xl text-sm font-bold transition shadow-md"
                  >
                    View Recommendations →
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <div className="text-4xl mb-4">✨</div>
              <h2 className="text-xl font-bold">{activeItem?.name}</h2>
              <p className="text-gray-500 text-sm mt-2">
                {pageDescriptions[activePage]}
              </p>

              {activePage === 'products' && (
                <Link to="/products" className="inline-block mt-5 bg-[#71845f] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#526b43] transition">
                  Browse Products →
                </Link>
              )}

              {activePage === 'stores' && (
                <Link to="/stores" className="inline-block mt-5 bg-[#71845f] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#526b43] transition">
                  View Stores →
                </Link>
              )}

              {activePage === 'compare' && (
                <Link to="/products" className="inline-block mt-5 bg-[#71845f] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#526b43] transition">
                  Find Products to Compare →
                </Link>
              )}

              {activePage === 'recommendations' && (
                <Link to="/analytics" className="inline-block mt-5 bg-[#71845f] text-white px-5 py-3 rounded-xl font-semibold hover:bg-[#526b43] transition">
                  View Product Insights →
                </Link>
              )}
            </div>
          )}

          <footer className="text-center text-xs text-gray-400 mt-12">
            © 2026 EduStore Connect AI · Digos City
          </footer>
        </div>
      </main>
    </div>
  );
}

