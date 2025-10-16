import React, { useState } from 'react';
import type { Scene } from '../types';
import { CopyIcon } from './icons/CopyIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface SceneCardProps {
  scene: Scene;
}

export const SceneCard: React.FC<SceneCardProps> = ({ scene }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(scene.videoPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadImage = () => {
    if (!scene.imageUrl || scene.imageUrl === 'error') return;
    const link = document.createElement('a');
    link.href = scene.imageUrl;
    link.download = `canh_${scene.id}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const ImagePlaceholder: React.FC<{ message: string; isError?: boolean }> = ({ message, isError = false }) => (
    <div className={`w-full h-full flex items-center justify-center ${isError ? 'bg-red-900/40' : 'bg-gray-700'}`}>
        <div className="text-center text-gray-400 p-4">
            {isError ? '❌' : '🖼️'}
            <p className="mt-2 text-sm">{message}</p>
        </div>
    </div>
  );

  return (
    <div className="bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-700 flex flex-col transition-transform duration-300 hover:scale-105 hover:shadow-indigo-500/20">
      <div className="relative w-full aspect-video bg-gray-700">
        {!scene.imageUrl ? (
            <ImagePlaceholder message="Đang chờ tạo ảnh..." />
        ) : scene.imageUrl === 'error' ? (
            <ImagePlaceholder message="Lỗi tạo ảnh" isError={true} />
        ) : (
          <img src={scene.imageUrl} alt={`Hình ảnh cho cảnh ${scene.id}`} className="w-full h-full object-cover" />
        )}
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-indigo-300 mb-2">Cảnh {scene.id}</h3>
        <p className="text-sm text-gray-400 mb-4 flex-grow">
            {scene.description}
        </p>
        
        <div className="mt-auto space-y-3">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Prompt Video (8 giây)</label>
            <p className="mt-1 text-xs bg-gray-900 p-3 rounded-md text-gray-300 font-mono h-24 overflow-y-auto">
              {scene.videoPrompt}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
                onClick={handleCopy}
                className="flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
                title="Sao chép prompt"
            >
                <CopyIcon className="w-4 h-4 mr-2" />
                <span>{copied ? 'Đã chép!' : 'Chép'}</span>
            </button>
            <button
                onClick={handleDownloadImage}
                disabled={!scene.imageUrl || scene.imageUrl === 'error'}
                className="flex items-center justify-center px-3 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                title="Tải ảnh"
            >
                <DownloadIcon className="w-4 h-4 mr-2" />
                <span>Ảnh</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
