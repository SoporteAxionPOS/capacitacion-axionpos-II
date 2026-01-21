import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex flex-col items-center justify-center p-4">
      {/* Header with Logo */}
      <div className="mb-12 text-center">
        <img 
          src="/axion-logo.png" 
          alt="AxionPOS Logo" 
          className="w-32 h-32 mx-auto mb-6 drop-shadow-2xl"
        />
        <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
          Sistema de Capacitación
        </h1>
        <p className="text-xl text-white/90 drop-shadow-md">
          Gestiona las capacitaciones de AxionPOS de forma digital
        </p>
      </div>

      {/* Action Cards */}
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
        <button
          onClick={() => navigate('/new-training')}
          className="group bg-white rounded-2xl shadow-2xl p-8 hover:scale-105 transition-all duration-300 hover:shadow-3xl"
          data-testid="new-training-btn"
        >
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-3xl font-bold text-blue-600 mb-3 group-hover:text-blue-700">
            Nueva Capacitación
          </h2>
          <p className="text-gray-600 text-lg">
            Crea una nueva sesión de capacitación para un cliente
          </p>
        </button>

        <button
          onClick={() => navigate('/history')}
          className="group bg-white rounded-2xl shadow-2xl p-8 hover:scale-105 transition-all duration-300 hover:shadow-3xl"
          data-testid="history-btn"
        >
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-3xl font-bold text-purple-600 mb-3 group-hover:text-purple-700">
            Consultar Historial
          </h2>
          <p className="text-gray-600 text-lg">
            Busca capacitaciones anteriores por RUT del cliente
          </p>
        </button>
      </div>

      {/* Footer */}
      <div className="mt-12 text-white/80 text-center">
        <p className="text-sm">Sistema de Capacitación AxionPOS v1.0</p>
      </div>
    </div>
  );
};

export default Home;