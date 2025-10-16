
import React, { useState } from 'react';

interface ScriptInputProps {
  onGenerate: (script: string) => void;
  isLoading: boolean;
}

export const ScriptInput: React.FC<ScriptInputProps> = ({ onGenerate, isLoading }) => {
  const [script, setScript] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(script);
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-700">
      <form onSubmit={handleSubmit}>
        <label htmlFor="script-input" className="block mb-2 text-sm font-medium text-gray-300">
          Nhập kịch bản của bạn
        </label>
        <textarea
          id="script-input"
          rows={10}
          value={script}
          onChange={(e) => setScript(e.target.value)}
          className="w-full p-4 bg-gray-900 border border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
          placeholder="Ví dụ: Một phi hành gia trẻ tuổi tên là Kael đang khám phá một hành tinh lạ. Anh ta tìm thấy một bông hoa phát sáng kỳ lạ..."
          disabled={isLoading}
        />
        <div className="mt-6 flex justify-center">
          <button
            type="submit"
            disabled={isLoading || !script}
            className="px-8 py-3 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {isLoading ? 'Đang xử lý...' : 'Tạo Prompts & Hình ảnh'}
          </button>
        </div>
      </form>
    </div>
  );
};
