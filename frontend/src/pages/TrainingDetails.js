import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TrainingDetails = () => {
  const { trainingId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(null);

  useEffect(() => {
    fetchTraining();
  }, [trainingId]);

  const fetchTraining = async () => {
    try {
      const response = await axios.get(`${API}/trainings/${trainingId}`);
      setTraining(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching training:', error);
      alert('Error al cargar la capacitación');
      navigate('/');
    }
  };

  const handleDownloadPDF = () => {
    window.open(`${API}/trainings/${trainingId}/pdf`, '_blank');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-white text-2xl">Cargando...</div>
      </div>
    );
  }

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
            Detalles de Capacitación
          </h1>
          <div className="inline-block">
            <span className={`px-4 py-2 rounded-full text-lg font-semibold ${
              training.completed 
                ? 'bg-green-400 text-green-900' 
                : 'bg-yellow-400 text-yellow-900'
            }`}>
              {training.completed ? '✓ Completada' : '⏳ En Proceso'}
            </span>
          </div>
        </div>

        {/* Client Information */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-blue-600 mb-4">📋 Información del Cliente</h2>
          <div className="grid md:grid-cols-2 gap-4 text-gray-700">
            <div><span className="font-semibold">Cliente:</span> {training.client_name}</div>
            <div><span className="font-semibold">RUT:</span> {training.rut}</div>
            {training.local_name && <div><span className="font-semibold">Local:</span> {training.local_name}</div>}
            {training.giro && <div><span className="font-semibold">Giro:</span> {training.giro}</div>}
            {training.address && <div><span className="font-semibold">Dirección:</span> {training.address}</div>}
            {training.phone && <div><span className="font-semibold">Teléfono:</span> {training.phone}</div>}
            {training.anydesk && <div><span className="font-semibold">AnyDesk:</span> {training.anydesk}</div>}
            {training.email && <div><span className="font-semibold">Correo:</span> {training.email}</div>}
            {training.points && <div><span className="font-semibold">Puntos:</span> {training.points}</div>}
            {training.balances && <div><span className="font-semibold">Balanzas:</span> {training.balances}</div>}
          </div>
        </div>

        {/* Training Information */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-purple-600 mb-4">💻 Información de Capacitación</h2>
          <div className="grid md:grid-cols-2 gap-4 text-gray-700">
            <div><span className="font-semibold">Tipo POS:</span> {training.pos_type}</div>
            <div><span className="font-semibold">Capacitador:</span> {training.trainer_name}</div>
            <div><span className="font-semibold">Inicio:</span> {formatDate(training.start_datetime)}</div>
            {training.end_datetime && (
              <div><span className="font-semibold">Finalización:</span> {formatDate(training.end_datetime)}</div>
            )}
          </div>
        </div>

        {/* Modules Statistics */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-green-600 mb-4">📊 Estadísticas por Módulo</h2>
          <div className="space-y-4">
            {training.modules.map((module, index) => {
              const totalTasks = module.tasks.length;
              const aplicaCount = module.tasks.filter(t => t.aplica).length;
              const entregadoCount = module.tasks.filter(t => t.entregado).length;
              const adquiridoCount = module.tasks.filter(t => t.adquirido).length;
              const percentage = totalTasks > 0 ? Math.round((entregadoCount / totalTasks) * 100) : 0;

              return (
                <div key={module.id} className="border-2 border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{module.name}</h3>
                  <div className="grid grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <div className="font-semibold text-gray-700">Total</div>
                      <div className="text-2xl font-bold text-blue-600">{totalTasks}</div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-700">Aplica</div>
                      <div className="text-2xl font-bold text-green-600">{aplicaCount}</div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-700">Entregado</div>
                      <div className="text-2xl font-bold text-purple-600">{entregadoCount}</div>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-700">Adquirido</div>
                      <div className="text-2xl font-bold text-orange-600">{adquiridoCount}</div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="font-semibold text-gray-700">{percentage}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-6 rounded-lg shadow-lg transition-all"
          >
            ← Volver al Inicio
          </button>
          {training.completed && (
            <button
              onClick={handleDownloadPDF}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-all"
              data-testid="download-pdf-btn"
            >
              📄 Descargar PDF
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainingDetails;