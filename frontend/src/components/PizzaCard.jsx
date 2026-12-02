import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { Star, Plus, Sliders, Check } from 'lucide-react';

export default function PizzaCard({ pizza }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = React.useState(false);

  const handleAddToCart = () => {
    addToCart({
      pizzaId: pizza._id || pizza.id,
      name: pizza.name,
      description: pizza.description,
      price: pizza.price,
      image: pizza.image,
      base: pizza.base,
      sauce: pizza.sauce,
      cheese: pizza.cheese,
      veggies: pizza.veggies || [],
      isCustom: false,
      quantity: 1
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleCustomize = () => {
    navigate('/builder', { state: { prefillPizza: pizza } });
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group">
      
      {/* Image Banner */}
      <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
        <img
          src={pizza.image}
          alt={pizza.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Category & Rating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs ${
            pizza.category === 'Specialty' 
              ? 'bg-rose-600 text-white' 
              : 'bg-emerald-600 text-white'
          }`}>
            {pizza.category || 'Veg'}
          </span>
          {pizza.isPopular && (
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500 text-white shadow-xs">
              Popular
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1 bg-stone-900/80 backdrop-blur-sm text-amber-400 text-xs font-black px-2.5 py-1 rounded-full shadow-xs">
          <Star className="w-3.5 h-3.5 fill-amber-400" />
          <span>{pizza.rating || 4.8}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-black text-lg text-stone-900 group-hover:text-orange-600 transition-colors">
            {pizza.name}
          </h3>
          <p className="text-xs text-stone-500 line-clamp-2 mt-1.5 leading-relaxed">
            {pizza.description}
          </p>

          {/* Key ingredients chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {pizza.ingredients?.slice(0, 3).map((ing, i) => (
              <span key={i} className="text-[11px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md font-medium">
                {ing}
              </span>
            ))}
            {pizza.ingredients?.length > 3 && (
              <span className="text-[11px] text-stone-400 font-medium self-center">
                +{pizza.ingredients.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Actions */}
        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs text-stone-400 font-medium">Price</span>
            <p className="text-xl font-black text-stone-900">₹{pizza.price}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCustomize}
              title="Customize crust, sauce & toppings"
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50/60 transition-colors"
            >
              <Sliders className="w-4 h-4" />
            </button>

            <button
              onClick={handleAddToCart}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs ${
                added 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-orange-600 hover:bg-orange-700 text-white hover:shadow-md hover:shadow-orange-600/25'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
