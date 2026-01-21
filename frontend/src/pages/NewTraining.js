import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const NewTraining = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    client_name: '',
    rut: '',
    local_name: '',
    giro: '',
    address: '',
    phone: '',
    anydesk: '',
    email: '',
    points: '',
    balances: '',
    pos_type: 'Lite',
    trainer_name: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.client_name || !formData.rut || !formData.trainer_name) {
      alert('Por favor completa los campos obligatorios: Nombre Cliente, RUT y Nombre del Capacitador');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/trainings`, formData);
      alert('¡Capacitación creada exitosamente!');
      navigate(`/module/${response.data.id}/0`);
    } catch (error) {
      console.error('Error creating training:', error);
      alert('Error al crear la capacitación. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <img 
            src="/axion-logo.png" 
            alt="AxionPOS Logo" 
            className="w-20 h-20 mx-auto mb-4 drop-shadow-2xl"
          />
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
            Nueva Capacitación
          </h1>
          <p className="text-white/90">Completa los datos del cliente y la capacitación</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Client Data Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-4">📋 Datos del Cliente</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Nombre Cliente <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="client_name"
                  value={formData.client_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Ej: Supermercado El Buen Precio"
                  required
                  data-testid="client-name-input"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  RUT <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="rut"
                  value={formData.rut}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Ej: 12.345.678-9"
                  required
                  data-testid="rut-input"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Nombre Local</label>
                <input
                  type="text"
                  name="local_name"
                  value={formData.local_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Nombre del local"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Giro</label>
                <input
                  type="text"
                  name="giro"
                  value={formData.giro}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Giro del negocio"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Dirección</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Dirección del local"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Teléfono</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Teléfono de contacto"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">AnyDesk</label>
                <input
                  type="text"
                  name="anydesk"
                  value={formData.anydesk}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="ID AnyDesk"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Correo</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Puntos</label>
                <input
                  type="text"
                  name="points"
                  value={formData.points}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Infraestructura"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Balanzas</label>
                <input
                  type="text"
                  name="balances"
                  value={formData.balances}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Cantidad de balanzas"
                />
              </div>
            </div>
          </div>

          {/* POS Type Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-purple-600 mb-4">💻 Tipo de POS</h2>
            <div className="flex gap-4">
              {['Lite', 'Pro', 'Full'].map(type => (
                <label key={type} className="flex-1">
                  <input
                    type="radio"
                    name="pos_type"
                    value={type}
                    checked={formData.pos_type === type}
                    onChange={handleChange}
                    className="hidden"
                  />
                  <div className={`p-4 border-2 rounded-lg text-center font-semibold cursor-pointer transition-all ${
                    formData.pos_type === type 
                      ? 'border-purple-600 bg-purple-50 text-purple-600' 
                      : 'border-gray-300 bg-white text-gray-700 hover:border-purple-400'
                  }`}>
                    {type}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Training Info Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-green-600 mb-4">👤 Información de Capacitación</h2>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Nombre del Capacitador <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="trainer_name"
                value={formData.trainer_name}
                onChange={handleChange}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none"
                placeholder="Nombre completo del capacitador"
                required
                data-testid="trainer-name-input"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50"
              data-testid="continue-to-modules-btn"
            >
              {loading ? 'Creando...' : 'Continuar a Módulos'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTraining;