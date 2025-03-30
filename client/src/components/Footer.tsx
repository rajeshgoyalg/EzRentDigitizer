const Footer = () => {
  return (
    <footer className="bg-white border-t py-4 text-center text-sm text-gray-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p>&copy; {new Date().getFullYear()} EZPG. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
