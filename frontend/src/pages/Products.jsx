
import { useState } from 'react';
import { useFavorites } from '../context/FavoritesContext';

const PRODUCTS = [
  {
    id: 1,
    name: 'Ballpen Black 0.7mm',
    store: 'EduBasic',
    category: 'Writing Supplies',
    price: 10,
    stock: 430,
    image: '/images/ballpen-black.jpg',
  },
  {
    id: 2,
    name: 'Ballpen Blue 0.7mm',
    store: 'EduBasic',
    category: 'Writing Supplies',
    price: 11,
    stock: 270,
    image: '/images/ballpen-blue.jpg',
  },
  {
    id: 3,
    name: 'Bond Paper A4 500 Sheets',
    store: 'EduBasic',
    category: 'Notebooks and Papers',
    price: 175,
    stock: 135,
    image: '/images/bond-paper.jpg',
  },
  {
    id: 4,
    name: 'Crayons 24 Colors',
    store: 'EduBasic',
    category: 'Art Supplies',
    price: 82,
    stock: 190,
    image: '/images/crayons.jpg',
  },
  {
    id: 5,
    name: 'Ruler 12 Inches',
    store: 'EduBasic',
    category: 'Classroom Supplies',
    price: 14,
    stock: 500,
    image: '/images/ruler.jpg',
  },
  {
    id: 6,
    name: 'School Bag',
    store: 'EduBasic',
    category: 'Bags and Accessories',
    price: 329,
    stock: 65,
    image: '/images/school-bag.jpg',
  },
];

export default function Products() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Categories');

  const { addFavorite, removeFavorite, isFavorite } = useFavorites();

  const categories = [
    'All Categories',
    ...new Set(PRODUCTS.map((p) => p.category)),
  ];

  const filtered = PRODUCTS.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All Categories' || p.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full">
      {/* HEADER */}
      <h1 className="text-3xl font-extrabold text-[#26332A] mb-1">
        Products
      </h1>

      <p className="text-sm text-[#6E756D] mb-6">
        Search a product, then compare its prices across stores.
      </p>

      {/* SEARCH AND FILTER */}
      <div className="flex gap-3 flex-wrap mb-6">
        <input
          type="text"
          placeholder="Search product name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[220px] px-4 py-3 rounded-xl border border-[#D6D1C4] bg-white text-sm outline-none focus:border-[#71845F]"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-3 rounded-xl border border-[#D6D1C4] bg-white text-sm outline-none focus:border-[#71845F]"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setSearch(search.trim())}
          className="px-6 py-3 rounded-xl bg-[#E8412C] hover:bg-[#C83220] text-white font-bold text-sm transition-colors"
        >
          Search
        </button>
      </div>

      {/* PRODUCT CARDS */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-[#6E756D]">
          No products found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const fav = isFavorite(product.id);

            return (
              <div
                key={product.id}
                className="group relative bg-white rounded-2xl p-5 border border-[#E6E3D8] shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-[#9CAF88]"
              >
                {/* FAVORITE BUTTON */}
                <button
                  type="button"
                  onClick={() =>
                    fav
                      ? removeFavorite(product.id)
                      : addFavorite(product)
                  }
                  className="absolute top-7 right-7 z-10 w-9 h-9 rounded-full border border-[#E5E2D9] bg-white shadow-sm hover:scale-110 transition-transform"
                  aria-label="Toggle favorite"
                >
                  {fav ? '💜' : '🤍'}
                </button>

                {/* PRODUCT IMAGE */}
                <div className="w-full h-52 bg-[#F7F5EF] rounded-xl overflow-hidden mb-5">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.opacity = '0';
                    }}
                    className="w-full h-full object-contain p-4 transition-transform duration-500 ease-in-out group-hover:scale-110"
                  />
                </div>

                {/* PRODUCT NAME */}
                <h2 className="font-extrabold text-[17px] text-[#26332A] pr-8">
                  {product.name}
                </h2>

                {/* STORE AND CATEGORY */}
                <p className="text-[13px] text-[#6E756D] mt-1 mb-4">
                  {product.store} · {product.category}
                </p>

                {/* PRICE */}
                <p className="font-bold text-sm text-[#26332A] mb-1">
                  Lowest price: ₱{product.price.toFixed(2)}
                </p>

                {/* STOCK */}
                <p className="text-[13px] text-[#4B5563] mb-5">
                  Total stock: {product.stock}
                </p>

                {/* COMPARE BUTTON */}
                <button
                  type="button"
                  className="w-full py-3 rounded-lg bg-[#E8412C] hover:bg-[#C83220] text-white font-bold text-sm transition-all duration-300"
                >
                  Compare Prices
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
