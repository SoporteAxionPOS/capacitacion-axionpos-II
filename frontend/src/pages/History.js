import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const History = () => {
  const navigate = useNavigate();
  const [rut, setRut] = useState('');
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!rut.trim()) {
      alert('Por favor ingresa un RUT');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(`${API}/trainings/rut/${rut}`);
      setTrainings(response.data);
      setSearched(true);
    } catch (error) {
      console.error('Error fetching trainings:', error);
      alert('Error al buscar capacitaciones');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-CL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <img 
            src="/axion-logo.png" 
            alt="AxionPOS Logo" 
            className="w-20 h-20 mx-auto mb-4 drop-shadow-2xl"
          />
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
            Consultar Historial
          </h1>
          <p className="text-white/90">Busca capacitaciones por RUT del cliente</p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              value={rut}
              onChange={(e) => setRut(e.target.value)}
              placeholder="Ingresa el RUT del cliente (Ej: 12.345.678-9)"
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
              data-testid="rut-search-input"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-lg transition-all disabled:opacity-50"
              data-testid="search-btn"
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </form>
        </div>

        {/* Results */}
        {searched && (
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            {trainings.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-xl text-gray-600">No se encontraron capacitaciones para este RUT</p>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-blue-600 mb-6">
                  Se encontraron {trainings.length} capacitación(es)
                </h2>
                <div className="grid gap-4">
                  {trainings.map((training) => (
                    <div
                      key={training.id}
                      onClick={() => navigate(`/training/${training.id}`)}
                      className="border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer"
                      data-testid={`training-card-${training.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-800">
                              {training.client_name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              training.completed 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {training.completed ? '✓ Completado' : '⏳ En Proceso'}
                            </span>
                          </div>
                          <div className="space-y-1 text-gray-600">
                            <p><span className="font-semibold">RUT:</span> {training.rut}</p>
                            <p><span className="font-semibold">Tipo POS:</span> {training.pos_type}</p>
                            <p><span className="font-semibold">Capacitador:</span> {training.trainer_name}</p>
                            <p><span className="font-semibold">Fecha:</span> {formatDate(training.start_datetime)}</p>
                          </div>
                        </div>
                        <div className="text-4xl">👉</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Back Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/')}
            className="bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-8 rounded-lg shadow-lg transition-all"
          >
            ← Volver al Inicio
          </button>
        </div>
      </div>
    </div>
  );
};

export default History;