import React from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { Heart, Star } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const { wishlist, toggleWishlist } = useApp();
  const isWishlisted = wishlist.includes(product.id);

  // Calculate percentage discount
  const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="group relative bg-white border border-neutral-100/80 rounded-lg overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all duration-300">
      
      {/* Product Image Stage */}
      <div className="relative overflow-hidden bg-neutral-100 aspect-[3/4] cursor-pointer" onClick={onClick}>
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />

        {/* Labels / Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {product.isBestSeller && (
            <span className="bg-neutral-900 text-white text-[8px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm shadow-sm font-mono">
              Best Seller
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-emerald-800 text-white text-[8px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm shadow-sm font-mono">
              New Arrival
            </span>
          )}
          {product.stock <= 0 ? (
            <span className="bg-rose-900 text-white text-[8px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm shadow-sm font-mono">
              Out of Stock
            </span>
          ) : product.stock <= 10 ? (
            <span className="bg-amber-800 text-white text-[8px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm shadow-sm font-mono">
              Low Stock ({product.stock})
            </span>
          ) : null}
        </div>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-2.5 right-2.5 bg-rose-600 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-sm">
            -{discountPercent}%
          </div>
        )}
      </div>

      {/* Wishlist toggle button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        className={`absolute bottom-3 right-3 z-10 p-2.5 rounded-full border shadow-md transition-all duration-300 cursor-pointer ${
          isWishlisted 
            ? 'bg-rose-50 border-rose-100 text-rose-600 hover:bg-rose-100' 
            : 'bg-white border-neutral-200 text-neutral-400 hover:text-neutral-950'
        }`}
        title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
      </button>

      {/* Info segment */}
      <div className="p-4 flex flex-col gap-2.5 flex-1 justify-between">
        
        {/* Brand & Stars */}
        <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono tracking-wider">
          <span>{product.brand.toUpperCase()}</span>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-neutral-700">{product.rating}</span>
            <span className="text-[9px]">({product.reviews.length})</span>
          </div>
        </div>

        {/* Name & Details */}
        <div className="cursor-pointer flex-1" onClick={onClick}>
          <h3 className="text-sm font-bold text-neutral-900 leading-tight group-hover:text-neutral-700 transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-neutral-500 font-light mt-1 line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Price & Action */}
        <div className="pt-2 border-t border-neutral-50 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-neutral-900 font-mono">
              Rs. {product.price.toFixed(2)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-neutral-400 line-through font-mono">
                Rs. {product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          
          <button
            onClick={onClick}
            className="text-[10px] font-semibold uppercase tracking-wider text-neutral-900 hover:underline underline-offset-4 cursor-pointer"
          >
            Configure
          </button>
        </div>

      </div>

    </div>
  );
};
