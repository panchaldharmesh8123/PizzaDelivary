import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import LivePizzaPreview from '../components/LivePizzaPreview.jsx';
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  ShoppingBag, 
  AlertCircle, 
  Flame, 
  Sparkles,
  Info
} from 'lucide-react';

export default function CustomPizzaBuilderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [currentStep, setCurrentStep] = useState(1);
  const [inventory, setInventory] = useState({
    bases: [],
    sauces: [],
    cheeses: [],
    veggies: []
  });
  const [loading, setLoading] = useState(true);

  // Selected State
  const [selectedBase, setSelectedBase] = useState(null);
  const [selectedSauce, setSelectedSauce] = useState(null);
  const [selectedCheese, setSelectedCheese] = useState(null);
  const [selectedVeggies, setSelectedVeggies] = useState([]);
  const [addedNotice, setAddedNotice] = useState(false);

  // Fetch inventory data
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const res = await api.inventory.getAll();
        if (res.success && res.grouped) {
          setInventory(res.grouped);

          // If coming with prefill pizza from menu
          const prefill = location.state?.prefillPizza;
          if (prefill) {
            const foundBase = res.grouped.bases.find(b => b.name === prefill.base) || res.grouped.bases[0];
            const foundSauce = res.grouped.sauces.find(s => s.name === prefill.sauce) || res.grouped.sauces[0];
            const foundCheese = res.grouped.cheeses.find(c => c.name === prefill.cheese) || res.grouped.cheeses[0];
            const foundVeggies = res.grouped.veggies.filter(v => (prefill.veggies || []).includes(v.name));

            setSelectedBase(foundBase);
            setSelectedSauce(foundSauce);
            setSelectedCheese(foundCheese);
            setSelectedVeggies(foundVeggies);
          } else {
            // Default selections
            if (res.grouped.bases.length > 0) setSelectedBase(res.grouped.bases[0]);
            if (res.grouped.sauces.length > 0) setSelectedSauce(res.grouped.sauces[0]);
            if (res.grouped.cheeses.length > 0) setSelectedCheese(res.grouped.cheeses[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load inventory for builder:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [location.state]);

  // Toggle vegetable multi-select
  const toggleVeggie = (veggie) => {
    if (veggie.stock <= 0) return; // cannot select out of stock
    setSelectedVeggies(prev => {
      const exists = prev.some(v => v._id === veggie._id || v.id === veggie.id || v.name === veggie.name);
      if (exists) {
        return prev.filter(v => (v._id || v.id || v.name) !== (veggie._id || veggie.id || veggie.name));
      } else {
        return [...prev, veggie];
      }
    });
  };

  // Price calculation
  const basePrice = selectedBase?.price || 0;
  const saucePrice = selectedSauce?.price || 0;
  const cheesePrice = selectedCheese?.price || 0;
  const veggiesPrice = selectedVeggies.reduce((sum, v) => sum + (v.price || 0), 0);
  const totalCustomPrice = basePrice + saucePrice + cheesePrice + veggiesPrice;

  // Step completion validation
  const isStepComplete = (stepNumber) => {
    if (stepNumber === 1) return !!selectedBase;
    if (stepNumber === 2) return !!selectedSauce;
    if (stepNumber === 3) return !!selectedCheese;
    if (stepNumber === 4) return selectedVeggies.length > 0;
    return false;
  };

  const handleNextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handlePrevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // Add Custom Pizza to Cart
  const handleAddCustomPizzaToCart = () => {
    const customPizzaItem = {
      name: `Custom Artisanal Pie (${selectedBase?.name?.replace(' Crust', '') || 'Custom'})`,
      isCustom: true,
      base: selectedBase?.name,
      sauce: selectedSauce?.name,
      cheese: selectedCheese?.name,
      veggies: selectedVeggies.map(v => v.name),
      price: totalCustomPrice,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80'
    };

    addToCart(customPizzaItem);
    setAddedNotice(true);
    setTimeout(() => {
      setAddedNotice(false);
      navigate('/cart');
    }, 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-bold text-stone-700">Loading Artisan Ingredients & Stock Levels...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-10 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-6">
          <span className="text-xs font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
            Interactive Gourmet Studio
          </span>
          <h1 className="font-display font-black text-3xl sm:text-4xl text-stone-900 mt-2">
            Custom Pizza Builder
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Choose your dough, woodfired sauce, molten cheese, and crisp garden toppings. Watch your pie take form live!
          </p>
        </div>

        {/* Step Indicator */}
        <StepIndicator 
          currentStep={currentStep} 
          setStep={setCurrentStep} 
          isStepComplete={isStepComplete} 
        />

        {/* Main 2-Column Studio Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Step Selection Cards (Col span 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* STEP 1: PIZZA BASE (5 options) */}
            {currentStep === 1 && (
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display font-black text-xl text-stone-900">
                      Step 1: Choose Your Pizza Base
                    </h2>
                    <p className="text-xs text-stone-500">Select 1 of our 5 fresh hand-crafted crust recipes.</p>
                  </div>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                    5 Options
                  </span>
                </div>

                <div className="space-y-3 mt-4">
                  {inventory.bases.map((base) => {
                    const isSelected = selectedBase?._id === base._id || selectedBase?.name === base.name;
                    const isOutOfStock = base.stock <= 0;

                    return (
                      <div
                        key={base._id || base.id}
                        onClick={() => !isOutOfStock && setSelectedBase(base)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isOutOfStock 
                            ? 'opacity-50 cursor-not-allowed bg-stone-100 border-stone-200'
                            : isSelected
                              ? 'border-orange-500 bg-orange-50/50 shadow-xs'
                              : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-orange-600 bg-orange-600 text-white' : 'border-stone-300'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-base text-stone-900">{base.name}</h4>
                            <p className="text-xs text-stone-500">{base.description}</p>
                            <span className="text-[10px] font-bold text-stone-400 mt-1 inline-block">
                              Stock: {base.stock} available
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-black text-stone-900">₹{base.price}</p>
                          {isOutOfStock && (
                            <span className="text-[10px] font-bold text-rose-600 uppercase">Out of Stock</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: ARTISAN SAUCE (5 options) */}
            {currentStep === 2 && (
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display font-black text-xl text-stone-900">
                      Step 2: Choose Your Gourmet Sauce
                    </h2>
                    <p className="text-xs text-stone-500">Select 1 of our 5 woodfired artisanal base sauces.</p>
                  </div>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
                    5 Options
                  </span>
                </div>

                <div className="space-y-3 mt-4">
                  {inventory.sauces.map((sauce) => {
                    const isSelected = selectedSauce?._id === sauce._id || selectedSauce?.name === sauce.name;
                    const isOutOfStock = sauce.stock <= 0;

                    return (
                      <div
                        key={sauce._id || sauce.id}
                        onClick={() => !isOutOfStock && setSelectedSauce(sauce)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isOutOfStock 
                            ? 'opacity-50 cursor-not-allowed bg-stone-100 border-stone-200'
                            : isSelected
                              ? 'border-rose-500 bg-rose-50/50 shadow-xs'
                              : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-rose-600 bg-rose-600 text-white' : 'border-stone-300'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-base text-stone-900">{sauce.name}</h4>
                            <p className="text-xs text-stone-500">{sauce.description}</p>
                            <span className="text-[10px] font-bold text-stone-400 mt-1 inline-block">
                              Stock: {sauce.stock} available
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-black text-stone-900">₹{sauce.price}</p>
                          {isOutOfStock && (
                            <span className="text-[10px] font-bold text-rose-600 uppercase">Out of Stock</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: CHEESE SELECTION */}
            {currentStep === 3 && (
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display font-black text-xl text-stone-900">
                      Step 3: Choose Cheese Blend
                    </h2>
                    <p className="text-xs text-stone-500">Pick your favorite melted cheese profile.</p>
                  </div>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                    Gourmet Melts
                  </span>
                </div>

                <div className="space-y-3 mt-4">
                  {inventory.cheeses.map((cheese) => {
                    const isSelected = selectedCheese?._id === cheese._id || selectedCheese?.name === cheese.name;
                    const isOutOfStock = cheese.stock <= 0;

                    return (
                      <div
                        key={cheese._id || cheese.id}
                        onClick={() => !isOutOfStock && setSelectedCheese(cheese)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isOutOfStock 
                            ? 'opacity-50 cursor-not-allowed bg-stone-100 border-stone-200'
                            : isSelected
                              ? 'border-amber-500 bg-amber-50/50 shadow-xs'
                              : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-amber-600 bg-amber-600 text-white' : 'border-stone-300'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-base text-stone-900">{cheese.name}</h4>
                            <p className="text-xs text-stone-500">{cheese.description}</p>
                            <span className="text-[10px] font-bold text-stone-400 mt-1 inline-block">
                              Stock: {cheese.stock} available
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-black text-stone-900">₹{cheese.price}</p>
                          {isOutOfStock && (
                            <span className="text-[10px] font-bold text-rose-600 uppercase">Out of Stock</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: FRESH VEGETABLES (Multiple select) */}
            {currentStep === 4 && (
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-xs animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display font-black text-xl text-stone-900">
                      Step 4: Select Fresh Vegetables
                    </h2>
                    <p className="text-xs text-stone-500">Pick any combination of garden toppings (select multiple).</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    {selectedVeggies.length} Selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  {inventory.veggies.map((veggie) => {
                    const isSelected = selectedVeggies.some(v => v._id === veggie._id || v.name === veggie.name);
                    const isOutOfStock = veggie.stock <= 0;

                    return (
                      <div
                        key={veggie._id || veggie.id}
                        onClick={() => toggleVeggie(veggie)}
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isOutOfStock
                            ? 'opacity-50 cursor-not-allowed bg-stone-100 border-stone-200'
                            : isSelected
                              ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                              : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                            isSelected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-stone-300'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-stone-900">{veggie.name}</h4>
                            <span className="text-[10px] text-stone-400">Stock: {veggie.stock}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-stone-800">+₹{veggie.price}</span>
                          {isOutOfStock && (
                            <span className="block text-[9px] font-bold text-rose-600">Out</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step Navigation Controls */}
            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={currentStep === 1}
                className="px-5 py-3 rounded-2xl border border-stone-200 text-stone-700 font-bold text-sm flex items-center gap-2 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm flex items-center gap-2 shadow-md transition-all hover:scale-102"
                >
                  <span>Next: Step {currentStep + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddCustomPizzaToCart}
                  disabled={addedNotice}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-orange-500/30 transition-all hover:scale-102"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addedNotice ? 'Added to Cart!' : `Add Custom Pie (₹${totalCustomPrice})`}</span>
                </button>
              )}
            </div>

          </div>

          {/* Right Column: Live Visual Canvas & Item Summary (Col span 5) */}
          <div className="lg:col-span-5 sticky top-28 space-y-5">
            
            <LivePizzaPreview
              base={selectedBase}
              sauce={selectedSauce}
              cheese={selectedCheese}
              veggies={selectedVeggies}
              price={totalCustomPrice}
            />

            {/* Quick Price Breakdown Card */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3">
              <h4 className="font-display font-black text-sm uppercase tracking-wider text-stone-900 pb-2 border-b border-stone-100">
                Custom Bill Breakdown
              </h4>

              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Crust ({selectedBase?.name || 'Base'}):</span>
                  <span className="font-bold text-stone-900">₹{basePrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sauce ({selectedSauce?.name || 'Sauce'}):</span>
                  <span className="font-bold text-stone-900">₹{saucePrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cheese ({selectedCheese?.name || 'Cheese'}):</span>
                  <span className="font-bold text-stone-900">₹{cheesePrice}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vegetables ({selectedVeggies.length} items):</span>
                  <span className="font-bold text-stone-900">₹{veggiesPrice}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                <span className="font-bold text-stone-800 text-sm">Total Custom Pie</span>
                <span className="font-black text-xl text-orange-600">₹{totalCustomPrice}</span>
              </div>

              <button
                type="button"
                onClick={handleAddCustomPizzaToCart}
                className="w-full mt-2 py-3.5 px-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-orange-600/20 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add This Pie to Cart</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
