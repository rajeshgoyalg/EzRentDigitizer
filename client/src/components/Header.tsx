import { useState } from "react";
import { Link } from "wouter";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = { name: "Admin User", initials: "AU" };

  return (
    <header className="bg-white shadow-md z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-center">
              <span className="material-icons text-primary mr-2">description</span>
              <h1 className="text-xl font-bold text-gray-900">EZPG</h1>
          </Link>
          <div className="flex items-center space-x-3">
            <div className="hidden md:block">
              <span className="text-sm text-gray-700">{user.name}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
              <span className="text-sm font-medium">{user.initials}</span>
            </div>
            <div className="relative">
              <button 
                className="p-1 rounded-full hover:bg-gray-100"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <span className="material-icons text-gray-700">more_vert</span>
              </button>
              
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Your Profile
                  </a>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Settings
                  </a>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Sign out
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
