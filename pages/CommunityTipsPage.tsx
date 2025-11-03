// pages/CommunityTipsPage.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';

const CommunityTipsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">Community Water Tips</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Tip 1: Water Conservation at Home */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-blue-600 mb-3">💧 Water Conservation at Home</h2>
          <p className="text-gray-700 leading-relaxed">
            Reducing water usage is crucial. Simple changes like taking shorter showers, turning off the tap while brushing teeth, and using water-efficient appliances can make a big difference. Consider collecting rainwater for gardening!
          </p>
          <ul className="list-disc list-inside text-gray-600 mt-4 space-y-1">
            <li>Check for leaks regularly in faucets and toilets.</li>
            <li>Run dishwashers and washing machines only when full.</li>
            <li>Water plants in the early morning or late evening to minimize evaporation.</li>
            <li>Install low-flow showerheads and aerators on faucets.</li>
          </ul>
        </div>

        {/* Tip 2: Detecting Leaks */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-green-600 mb-3">🔍 Detecting Leaks Early</h2>
          <p className="text-gray-700 leading-relaxed">
            Even small leaks can waste thousands of gallons of water per year. Regularly inspect your plumbing, both indoors and outdoors.
          </p>
          <ul className="list-disc list-inside text-gray-600 mt-4 space-y-1">
            <li><strong>Toilet Leaks:</strong> Put a few drops of food coloring into the toilet tank. If color appears in the bowl within 15 minutes, you have a leak.</li>
            <li><strong>Faucet Leaks:</strong> Listen for dripping sounds. Even a slow drip can waste a lot of water.</li>
            <li><strong>Invisible Leaks:</strong> Check your water meter. If it's moving when no water is being used, you likely have a hidden leak.</li>
          </ul>
        </div>

        {/* Tip 3: Understanding Water Quality */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-yellow-600 mb-3">🧪 Understanding Water Quality</h2>
          <p className="text-gray-700 leading-relaxed">
            Your tap water is treated to meet safety standards, but occasional issues can arise. Knowing what to look for can help you identify contamination.
          </p>
          <ul className="list-disc list-inside text-gray-600 mt-4 space-y-1">
            <li><strong>Cloudy Water:</strong> Often caused by air bubbles, usually harmless. Let it sit to see if it clears.</li>
            <li><strong>Discolored Water:</strong> Brown, yellow, or rusty water can indicate pipe corrosion or sediment disturbance. Avoid drinking until it clears.</li>
            <li><strong>Unusual Taste/Odor:</strong> A chlorine taste is normal, but metallic, chemical, or sewage-like odors warrant concern.</li>
            <li><strong>Particulates:</strong> Black specks or white particles can indicate various issues, including pipe degradation.</li>
          </ul>
        </div>

        {/* Tip 4: Emergency Preparedness */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-3">🚨 Emergency Preparedness</h2>
          <p className="text-gray-700 leading-relaxed">
            Knowing what to do in a water emergency can prevent significant damage and ensure safety.
          </p>
          <ul className="list-disc list-inside text-gray-600 mt-4 space-y-1">
            <li><strong>Know your main shut-off valve:</strong> Locate it and learn how to turn off your water supply quickly.</li>
            <li><strong>Burst Pipes:</strong> Turn off the main water supply immediately and call a plumber.</li>
            <li><strong>No Water Supply:</strong> Check if neighbors are affected; if so, report it to your water provider. Keep emergency water supply stored.</li>
            <li><strong>Boil Water Advisories:</strong> Always follow local health authority guidelines. Boil water for at least one minute before consumption.</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 text-center text-gray-600">
        <p>
          If you detect any severe water supply issues, please <NavLink to="/user/report" className="text-blue-600 hover:underline">report it immediately</NavLink> using Hydro Help.
        </p>
      </div>
    </div>
  );
};

export default CommunityTipsPage;