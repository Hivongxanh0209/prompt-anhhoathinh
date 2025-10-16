import React, { useState, useCallback } from 'react';
import { ScriptInput } from './components/ScriptInput';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Loader } from './components/Loader';
import { generatePromptsAndImages } from './services/geminiService';
import type { Scene } from './types';

function App() {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async (script: string) => {
    if (!script.trim()) {
      setError('Vui lòng nhập kịch bản.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setScenes([]);
    setLoadingMessage('Đang phân tích kịch bản và tạo prompt...');

    try {
      await generatePromptsAndImages(script, (newScene, isImageUpdate) => {
        if (isImageUpdate) {
            setLoadingMessage(`Đang tạo hình ảnh cho cảnh ${newScene.id}...`);
            setScenes(prevScenes =>
            prevScenes.map(s => (s.id === newScene.id ? newScene : s))
          );
        } else {
            setScenes(prevScenes => [...prevScenes, newScene].sort((a, b) => a.id - b.id));
        }
      });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định. Vui lòng kiểm tra API key và thử lại.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, []);

  const downloadAllPrompts = () => {
    const csvHeader = 'Cảnh,Mô tả,Prompt Video\n';

    const escapeCsvField = (field: string) => {
        if (/[,"\n]/.test(field)) {
            return `"${field.replace(/"/g, '""')}"`;
        }
        return field;
    };

    const csvRows = scenes.map(scene => {
        const sceneNumber = `Cảnh ${scene.id}`;
        const description = escapeCsvField(scene.description);
        const prompt = escapeCsvField(scene.videoPrompt);
        return [sceneNumber, description, prompt].join(',');
    }).join('\n');

    const csvContent = csvHeader + csvRows;

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'prompts_video.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Trình tạo Prompt Video Hoạt hình
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            Biến kịch bản của bạn thành các prompt video 3D và hình ảnh nhân vật nhất quán.
          </p>
        </header>

        <ScriptInput onGenerate={handleGenerate} isLoading={isLoading} />

        {error && (
          <div className="mt-6 bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg text-center">
            <p><strong>Lỗi:</strong> {error}</p>
          </div>
        )}

        {isLoading && <Loader message={loadingMessage} />}

        {scenes.length > 0 && (
          <div className="mt-10">
            <div className="flex justify-center items-center gap-4 mb-6">
                <button
                    onClick={downloadAllPrompts}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300"
                >
                    Tải tất cả Prompts
                </button>
            </div>
            <ResultsDisplay scenes={scenes} />
          </div>
        )}
      </main>
      <footer className="text-center py-4 text-gray-500 text-sm">
        <p>Được tạo bởi AI dành cho nhà sáng tạo.</p>
      </footer>
    </div>
  );
}

export default App;
