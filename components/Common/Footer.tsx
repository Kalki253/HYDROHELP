// components/Common/Footer.tsx
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-100 text-gray-600 py-6 text-center shadow-inner mt-8">
      <div className="container mx-auto">
        <p>&copy; {new Date().getFullYear()} Hydro Help. All rights reserved.</p>
        <p className="mt-2 text-sm">
          Part of a Community Service Project (3-credit experiential elective).
        </p>
        <p className="mt-2 text-sm">
          <a
            href="https://ai.google.dev/gemini-api/docs/billing"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Google AI Studio Billing Information
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;