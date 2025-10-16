
import React from 'react';
import { SceneCard } from './SceneCard';
import type { Scene } from '../types';

interface ResultsDisplayProps {
  scenes: Scene[];
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ scenes }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {scenes.map((scene) => (
        <SceneCard key={scene.id} scene={scene} />
      ))}
    </div>
  );
};
