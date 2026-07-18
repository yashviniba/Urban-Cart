import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Tag, Send, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export const PromoBanner: React.FC = () => {
  const { addToast } = useApp();
  const [email, setEmail] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  
  // Flash sale countdown timer simulation (always set to a future hour)
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 24, minutes: 0, seconds: 0 }; // reset
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }
    addToast('Thank you for subscribing! Your 15% discount code is coming to your inbox.', 'success');
    setEmail('');
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    addToast(`Coupon code "${code}" copied to clipboard!`, 'success');
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      
      {/* Hero Banner with Sliding Promo */}
      <div className="relative overflow-hidden bg-neutral-900 text-white rounded-lg p-8 sm:p-12 md:p-16 flex flex-col justify-center min-h-[360px]">
        {/* Abstract design elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-neutral-800 rounded-full filter blur-3xl opacity-30 -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-neutral-800 rounded-full filter blur-2xl opacity-25 -mb-20"></div>

        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 bg-neutral-800 border border-neutral-700/80 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest text-neutral-300 font-mono mb-4">
            <Zap className="h-3 w-3 text-amber-500 fill-amber-500" />
            <span>Seasonal Flash Sale</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-sans font-bold tracking-tight text-white mb-4 leading-none">
            REDEFINE YOUR STYLE.
          </h1>
          <p className="text-sm sm:text-base text-neutral-400 font-sans font-light mb-8 max-w-md">
            Discover modern, meticulously crafted apparel designed for style and comfort. Enjoy massive discounts this weekend only.
          </p>

          <div className="flex flex-wrap gap-4 items-center">
            {/* Coupon codes widgets */}
            <div 
              onClick={() => copyCoupon('URBAN20')}
              className="group flex items-center justify-between gap-3.5 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 p-2.5 px-4 rounded-md cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-amber-500" />
                <span className="font-mono text-xs font-bold text-neutral-200 group-hover:text-amber-50">URBAN20</span>
              </div>
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">
                {copiedCode === 'URBAN20' ? 'Copied' : '20% OFF'}
              </span>
            </div>

            <div 
              onClick={() => copyCoupon('WELCOME50')}
              className="group flex items-center justify-between gap-3.5 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 p-2.5 px-4 rounded-md cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-emerald-500" />
                <span className="font-mono text-xs font-bold text-neutral-200 group-hover:text-emerald-50">WELCOME50</span>
              </div>
              <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">
                {copiedCode === 'WELCOME50' ? 'Copied' : 'Rs. 500 OFF'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Countdown clock on Right side */}
        <div className="absolute right-8 bottom-8 md:right-12 md:top-1/2 md:-translate-y-1/2 bg-neutral-950/80 backdrop-blur-md border border-neutral-800 p-5 rounded-md flex flex-col gap-2 shadow-2xl">
          <p className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider font-semibold text-center">
            Flash Sale Ends In
          </p>
          <div className="flex items-center gap-2.5 text-center font-mono text-white">
            <div>
              <span className="text-xl font-bold bg-neutral-900 border border-neutral-800 px-2 py-1 rounded block w-10">
                {timeLeft.hours.toString().padStart(2, '0')}
              </span>
              <span className="text-[9px] text-neutral-500 block mt-1 uppercase font-semibold">HR</span>
            </div>
            <span className="text-lg font-bold text-neutral-600 mb-4">:</span>
            <div>
              <span className="text-xl font-bold bg-neutral-900 border border-neutral-800 px-2 py-1 rounded block w-10">
                {timeLeft.minutes.toString().padStart(2, '0')}
              </span>
              <span className="text-[9px] text-neutral-500 block mt-1 uppercase font-semibold">MIN</span>
            </div>
            <span className="text-lg font-bold text-neutral-600 mb-4">:</span>
            <div>
              <span className="text-xl font-bold bg-neutral-900 border border-neutral-800 px-2 py-1 rounded block w-10 text-amber-500">
                {timeLeft.seconds.toString().padStart(2, '0')}
              </span>
              <span className="text-[9px] text-neutral-500 block mt-1 uppercase font-semibold">SEC</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mini Promotion Bar with Referral banner / Newsletter signup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Referral Box */}
        <div className="bg-neutral-50 border border-neutral-200/80 p-5 rounded-lg flex items-center justify-between">
          <div className="max-w-xs">
            <span className="text-[9px] font-mono uppercase bg-neutral-200 text-neutral-700 font-bold px-2 py-0.5 rounded-full">
              Referral Program
            </span>
            <h3 className="text-sm font-bold text-neutral-900 mt-1.5">Share style, get rewarded</h3>
            <p className="text-xs text-neutral-500 mt-1 font-light">
              Invite friends to Urban Cart. They get 15% off their first purchase, and you earn a Rs. 1000 gift voucher!
            </p>
          </div>
          <button 
            onClick={() => addToast('Referral link copied to clipboard!', 'success')}
            className="text-xs font-semibold uppercase tracking-wider text-neutral-900 border border-neutral-300 px-3 py-2 rounded hover:bg-neutral-100 transition-all cursor-pointer flex items-center gap-1 shrink-0"
          >
            <span>Invite</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Newsletter subscription box */}
        <div className="bg-neutral-50 border border-neutral-200/80 p-5 rounded-lg">
          <h3 className="text-sm font-bold text-neutral-900">Join the Circle</h3>
          <p className="text-xs text-neutral-500 mt-1 font-light">
            Subscribe to our newsletter for exclusive style edits, flash sales access, and new collection launches.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2 mt-3.5">
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-white border border-neutral-300 text-neutral-800 text-xs px-3.5 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            <button
              type="submit"
              className="bg-neutral-950 text-white p-2.5 px-4 rounded-md hover:bg-neutral-800 transition-all cursor-pointer flex items-center gap-1 shrink-0 text-xs font-semibold uppercase tracking-wider"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Join</span>
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
