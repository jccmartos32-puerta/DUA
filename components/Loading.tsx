import React from 'react';

const Loading: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <div className="w-16 h-16 border-4 border-green-600 border-dashed rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Generando tu Plan DUA...</h2>
        <p className="text-gray-600 max-w-md">
            Estamos aplicando los principios del Diseño Universal para el Aprendizaje para crear una experiencia educativa inclusiva y personalizada. ¡Un momento, por favor!
        </p>
    </div>
  );
};

export default Loading;