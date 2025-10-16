
import React from 'react';

interface LoaderProps {
    message: string;
}

export const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="mt-10 flex flex-col items-center justify-center p-6 bg-gray-800/50 rounded-lg">
      <div className="w-12 h-12 border-4 border-t-indigo-500 border-gray-600 rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-300 text-center">{message || 'Đang tải...'}</p>
      <p className="text-sm text-gray-500 mt-2">Quá trình này có thể mất vài phút. Vui lòng không đóng tab.</p>
    </div>
  );
};
