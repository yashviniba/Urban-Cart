import React, { useState } from 'react';
import { X } from 'lucide-react';

interface SizeGuideModalProps {
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'men' | 'women' | 'kids'>('men');

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-xl w-full border border-neutral-100 overflow-hidden flex flex-col">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide">Official Size Guide</h2>
            <p className="text-xs text-neutral-400 font-light mt-0.5">Find your perfect fit at Urban Cart</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-neutral-50 text-neutral-400 hover:text-neutral-900 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-neutral-100 bg-neutral-50">
          <button
            onClick={() => setActiveTab('men')}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'men' ? 'bg-white text-neutral-900 border-b-2 border-neutral-900' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Men
          </button>
          <button
            onClick={() => setActiveTab('women')}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'women' ? 'bg-white text-neutral-900 border-b-2 border-neutral-900' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Women
          </button>
          <button
            onClick={() => setActiveTab('kids')}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${activeTab === 'kids' ? 'bg-white text-neutral-900 border-b-2 border-neutral-900' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            Kids
          </button>
        </div>

        {/* Modal Content - Sizes Table */}
        <div className="p-6">
          {activeTab === 'men' && (
            <div className="space-y-4">
              <p className="text-xs text-neutral-500 italic">Measurements shown in inches based on chest sizes.</p>
              <table className="w-full text-left text-xs text-neutral-600 border-collapse">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <th className="p-3">Size</th>
                    <th className="p-3">Chest (in)</th>
                    <th className="p-3">Waist (in)</th>
                    <th className="p-3">Sleeve (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">S</td>
                    <td className="p-3">35 - 37</td>
                    <td className="p-3">29 - 31</td>
                    <td className="p-3">32.5</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">M</td>
                    <td className="p-3">38 - 40</td>
                    <td className="p-3">32 - 34</td>
                    <td className="p-3">33.5</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">L</td>
                    <td className="p-3">41 - 43</td>
                    <td className="p-3">35 - 37</td>
                    <td className="p-3">34.5</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">XL</td>
                    <td className="p-3">44 - 46</td>
                    <td className="p-3">38 - 40</td>
                    <td className="p-3">35.5</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'women' && (
            <div className="space-y-4">
              <p className="text-xs text-neutral-500 italic">Measurements shown in inches based on standard women bust scales.</p>
              <table className="w-full text-left text-xs text-neutral-600 border-collapse">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <th className="p-3">Size</th>
                    <th className="p-3">US Size</th>
                    <th className="p-3">Bust (in)</th>
                    <th className="p-3">Waist (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">XS</td>
                    <td className="p-3">0 - 2</td>
                    <td className="p-3">31.5 - 32.5</td>
                    <td className="p-3">24 - 25</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">S</td>
                    <td className="p-3">4 - 6</td>
                    <td className="p-3">33.5 - 34.5</td>
                    <td className="p-3">26 - 27</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">M</td>
                    <td className="p-3">8 - 10</td>
                    <td className="p-3">35.5 - 37.5</td>
                    <td className="p-3">28 - 29</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">L</td>
                    <td className="p-3">12 - 14</td>
                    <td className="p-3">39.0 - 41.5</td>
                    <td className="p-3">30.5 - 32</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'kids' && (
            <div className="space-y-4">
              <p className="text-xs text-neutral-500 italic">Sizing standard based on age/height for organic toddler lines.</p>
              <table className="w-full text-left text-xs text-neutral-600 border-collapse">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <th className="p-3">Age Segment</th>
                    <th className="p-3">Height (in)</th>
                    <th className="p-3">Weight (lbs)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">0 - 3 Months</td>
                    <td className="p-3">19 - 22</td>
                    <td className="p-3">8 - 12</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">3 - 6 Months</td>
                    <td className="p-3">22 - 25</td>
                    <td className="p-3">12 - 16</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">6 - 12 Months</td>
                    <td className="p-3">25 - 28</td>
                    <td className="p-3">16 - 22</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">2T - 3T</td>
                    <td className="p-3">33 - 38</td>
                    <td className="p-3">24 - 30</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">4T - 5Y</td>
                    <td className="p-3">39 - 44</td>
                    <td className="p-3">31 - 38</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-neutral-100 bg-neutral-50 flex justify-end">
          <button
            onClick={onClose}
            className="bg-neutral-950 text-white text-xs font-semibold px-5 py-2.5 rounded-sm hover:bg-neutral-800 cursor-pointer"
          >
            Got It, Close Guide
          </button>
        </div>

      </div>
    </div>
  );
};
