import React from 'react';

const Loader = ({ text = 'Loading...', className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
      {text && <p className="text-gray-600">{text}</p>}
    </div>
  );
};

export default Loader;
