import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ModuleEditor = () => {
  const { trainingId, moduleIndex } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [training, setTraining] = useState(null);
  const [module, setModule] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchTraining();
  }, [trainingId]);

  const fetchTraining = async () => {
    try {
      const response = await axios.get(`${API}/trainings/${trainingId}`);
      setTraining(response.data);
      const currentModule = response.data.modules[parseInt(moduleIndex)];
      setModule(currentModule);
      setTasks(currentModule.tasks);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching training:', error);
      alert('Error al cargar la capacitación');
      navigate('/');
    }
  };

  const handleTaskChange = (taskIndex, field) => {
    const newTasks = [...tasks];
    newTasks[taskIndex][field] = !newTasks[taskIndex][field];
    setTasks(newTasks);
  };

  const handleAllAplica = () => {
    const newTasks = tasks.map(t => ({ ...t, aplica: true }));
    setTasks(newTasks);
  };

  const handleNoneAplica = () => {
    const newTasks = tasks.map(t => ({ ...t, aplica: false }));
    setTasks(newTasks);
  };

  const handleAllEntregado = () => {
    const newTasks = tasks.map(t => ({ ...t, entregado: true }));
    setTasks(newTasks);
  };

  const handleNoneEntregado = () => {
    const newTasks = tasks.map(t => ({ ...t, entregado: false }));
    setTasks(newTasks);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Update the specific module
      const updatedModules = [...training.modules];
      updatedModules[parseInt(moduleIndex)] = {
        ...module,
        tasks: tasks
      };

      await axios.put(`${API}/trainings/${trainingId}`, {
        modules: updatedModules
      });

      alert('Módulo guardado exitosamente');
      navigate('/');
    } catch (error) {
      console.error('Error saving module:', error);
      alert('Error al guardar el módulo');
    } finally {
      setSaving(false);
    }
  };

  const handleFinalize = async () => {
    // First save current module
    const updatedModules = [...training.modules];
    updatedModules[parseInt(moduleIndex)] = {
      ...module,
      tasks: tasks
    };

    try {
      await axios.put(`${API}/trainings/${trainingId}`, {
        modules: updatedModules
      });

      // Now try to complete
      const response = await axios.post(`${API}/trainings/${trainingId}/complete`);
      alert('¡Capacitación finalizada y PDF generado exitosamente!');
      navigate(`/training/${trainingId}`);
    } catch (error) {
      console.error('Error completing training:', error);
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (detail.count) {
          alert(`No se puede completar la capacitación.\n\nHay ${detail.count} tareas con "Aplica=Sí" pero "Entregado=No".\n\nPor favor, corrige estas tareas antes de finalizar.`);
        } else {
          alert(detail.message || 'Error al completar la capacitación');
        }
      } else {
        alert('Error al completar la capacitación');
      }
    }
  };

  const getWarningTasks = () => {
    return tasks.filter(t => t.aplica && !t.entregado);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-white text-2xl">Cargando...</div>
      </div>
    );
  }

  const warningTasks = getWarningTasks();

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
            {module.name}
          </h1>
          <p className="text-white/90">
            Cliente: {training.client_name} | RUT: {training.rut}
          </p>
        </div>

        {/* Warning Banner */}
        {warningTasks.length > 0 && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6 rounded-lg" data-testid="warning-banner">
            <p className="font-bold">⚠️ Advertencia</p>
            <p>Hay {warningTasks.length} tarea(s) con "Aplica=Sí" pero "Entregado=No". Esto debe corregirse antes de finalizar.</p>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-2xl p-6">
          {/* Quick Actions */}
          <div className="mb-6 flex flex-wrap gap-3">
            <button
              onClick={handleAllAplica}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              data-testid="all-aplica-btn"
            >
              ✓ Todos Aplica
            </button>
            <button
              onClick={handleNoneAplica}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              data-testid="none-aplica-btn"
            >
              ✗ Ninguno Aplica
            </button>
            <button
              onClick={handleAllEntregado}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              data-testid="all-entregado-btn"
            >
              ✓ Todos Entregado
            </button>
            <button
              onClick={handleNoneEntregado}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              data-testid="none-entregado-btn"
            >
              ✗ Ninguno Entregado
            </button>
          </div>

          {/* Tasks Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Tarea</th>
                  <th className="p-3 text-center">Aplica</th>
                  <th className="p-3 text-center">Entregado</th>
                  <th className="p-3 text-center">Adquirido</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task, index) => (
                  <tr 
                    key={task.id} 
                    className={`border-b hover:bg-blue-50 ${
                      task.aplica && !task.entregado ? 'bg-yellow-50' : index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                    }`}
                    data-testid={`task-row-${index}`}
                  >
                    <td className="p-3 font-semibold text-gray-600">{index + 1}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span>{task.name}</span>
                        {task.aplica && !task.entregado && (
                          <span className="text-yellow-600 text-sm font-semibold">⚠️ Aplica pero no entregado</span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={task.aplica}
                        onChange={() => handleTaskChange(index, 'aplica')}
                        className="w-5 h-5 cursor-pointer"
                        data-testid={`task-${index}-aplica`}
                      />
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={task.entregado}
                        onChange={() => handleTaskChange(index, 'entregado')}
                        className="w-5 h-5 cursor-pointer"
                        data-testid={`task-${index}-entregado`}
                      />
                    </td>
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={task.adquirido}
                        onChange={() => handleTaskChange(index, 'adquirido')}
                        className="w-5 h-5 cursor-pointer"
                        data-testid={`task-${index}-adquirido`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Statistics */}
          <div className="mt-6 p-4 bg-gray-100 rounded-lg">
            <p className="font-semibold text-gray-700">
              Total: {tasks.length} | 
              Aplica: {tasks.filter(t => t.aplica).length} | 
              Entregado: {tasks.filter(t => t.entregado).length} | 
              Adquirido: {tasks.filter(t => t.adquirido).length}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Volver al Inicio
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
              data-testid="save-module-btn"
            >
              {saving ? 'Guardando...' : 'Guardar y Volver'}
            </button>
            <button
              onClick={handleFinalize}
              disabled={saving}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50"
              data-testid="finalize-training-btn"
            >
              {saving ? 'Finalizando...' : 'Finalizar y Generar PDF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModuleEditor;