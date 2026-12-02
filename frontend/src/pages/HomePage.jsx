import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import PizzaCard from '../components/PizzaCard.jsx';
import { 
  Sparkles, 
  Flame, 
  ShieldCheck, 
  Clock, 
  ArrowRight, 
  Filter, 
  Pizza as PizzaIcon,
  Search
} from 'lucide-react';

export default function HomePage() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        const res = await api.pizzas.getAll();
        if (res.success) {
          setPizzas(res.pizzas || []);
        }
      } catch (err) {
        console.error('Error fetching pizzas:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPizzas();
  }, []);

  const filteredPizzas = pizzas.filter(pizza => {
    const matchesCategory = categoryFilter === 'All' || pizza.category === categoryFilter;
    const matchesSearch = pizza.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          pizza.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-stone-900 text-white py-16 sm:py-24">
        {/* Glow ambient background circles */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Woodfired Mastery & Custom Oven Crafting</span>
              </div>

              <h1 className="font-display font-black text-4xl sm:text-6xl tracking-tight leading-none text-white">
                Gourmet Pizzas Crafted <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 bg-clip-text text-transparent">
                  Your Exact Way.
                </span>
              </h1>

              <p className="text-stone-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                Hand-stretched sourdough, slow-simmered San Marzano marinara, artisanal molten cheeses, and fresh farm harvests. Order signature pies or craft your masterpiece with our 4-step live pizza builder!
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/builder"
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-102 transition-all"
                >
                  <Sparkles className="w-5 h-5 text-amber-200" />
                  <span>Build Custom Pizza (4 Steps)</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <a
                  href="#menu"
                  className="px-6 py-3.5 rounded-2xl bg-stone-800/80 hover:bg-stone-800 text-stone-200 font-bold text-sm sm:text-base border border-stone-700 transition-colors"
                >
                  Explore Menu
                </a>
              </div>

              {/* Feature Badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-800 text-left">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-orange-950/80 border border-orange-800/50 flex items-center justify-center text-orange-400">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white leading-tight">500°C Oven</p>
                    <p className="text-[10px] text-stone-400">Authentic bake</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white leading-tight">Live Tracking</p>
                    <p className="text-[10px] text-stone-400">Real-time status</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-sky-950/80 border border-sky-800/50 flex items-center justify-center text-sky-400">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white leading-tight">Razorpay Test</p>
                    <p className="text-[10px] text-stone-400">Instant checkout</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Hero Visual Right Image */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-4 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-3xl opacity-30 blur-2xl group-hover:opacity-50 transition-opacity" />
                <div className="relative rounded-3xl overflow-hidden border-2 border-stone-700/80 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
                    alt="Artisan Margherita Woodfired Pizza"
                    className="w-full max-w-[420px] h-auto object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute bottom-4 left-4 right-4 bg-stone-900/90 backdrop-blur-md p-4 rounded-2xl border border-stone-700/80">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">Chef's Signature</p>
                        <h4 className="font-display font-extrabold text-base text-white">Margherita Rustica</h4>
                      </div>
                      <span className="text-lg font-black text-white">₹320</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Custom Pizza Builder Teaser Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
              Interactive 4-Step Builder
            </span>
            <h3 className="font-display font-black text-2xl sm:text-3xl text-white">
              Want 100% custom toppings, sauce & cheese?
            </h3>
            <p className="text-sm text-white/90 max-w-xl">
              Choose from 5 dough bases, 5 artisanal sauces, gourmet cheeses, and multiple garden-fresh vegetables with real-time pizza visual rendering!
            </p>
          </div>

          <Link
            to="/builder"
            className="px-6 py-3.5 rounded-2xl bg-white text-orange-600 hover:bg-stone-50 font-black text-sm uppercase tracking-wider shadow-lg hover:shadow-xl transition-all shrink-0 flex items-center gap-2"
          >
            <span>Launch Pizza Builder</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Menu & Catalog Section */}
      <section id="menu" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        
        {/* Section Header with Category Filters & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-stone-200">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
              Fresh From Our Ovens
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-stone-900 mt-2">
              Our Artisanal Pizza Varieties
            </h2>
            <p className="text-sm text-stone-500 mt-1">
              Select any specialty pizza for quick order or customize its ingredients.
            </p>
          </div>

          {/* Search & Category Filter Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search pizzas or toppings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 bg-white shadow-2xs w-full sm:w-56"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
              {['All', 'Veg', 'Specialty'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    categoryFilter === cat
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>
        </div>

        {/* Pizza Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-bold text-stone-600">Firing up the oven & fetching pizzas...</p>
          </div>
        ) : filteredPizzas.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-stone-200 p-8 my-8">
            <PizzaIcon className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="font-display font-bold text-lg text-stone-800">No pizzas found</h3>
            <p className="text-xs text-stone-500 mt-1">Try resetting your search query or category filter.</p>
            <button
              onClick={() => { setCategoryFilter('All'); setSearchQuery(''); }}
              className="mt-4 px-4 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold hover:bg-stone-200"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-8">
            {filteredPizzas.map((pizza) => (
              <PizzaCard key={pizza._id || pizza.id} pizza={pizza} />
            ))}
          </div>
        )}

      </section>

    </div>
  );
}
