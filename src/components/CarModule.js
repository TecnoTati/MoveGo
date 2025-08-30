import React, { useState, useEffect } from 'react';
import { createStorage } from '../utils/storage';

const carStorage = createStorage('rentacar_cars', []);

const CarModule = () => {
  const [carList, setCarList] = useState(carStorage.get());
  const [newCar, setNewCar] = useState({
    model: '',
    year: '',
    plate: '',
    dailyPrice: '',
    status: 'available',
    features: [],
    image: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const handleStorageChange = () => {
      setCarList(carStorage.get());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCar(prev => ({ ...prev, [name]: value }));
  };

  const handleFeatureChange = (e) => {
    const { value, checked } = e.target;
    setNewCar(prev => ({
      ...prev,
      features: checked 
        ? [...prev.features, value]
        : prev.features.filter(f => f !== value)
    }));
  };

  const handleAddCar = () => {
    const carToAdd = {
      ...newCar,
      id: editingId || Math.max(0, ...carList.map(c => c.id)) + 1,
      year: parseInt(newCar.year),
      dailyPrice: parseFloat(newCar.dailyPrice),
      maintenance: []
    };

    const updatedCars = editingId
      ? carList.map(c => c.id === editingId ? carToAdd : c)
      : [...carList, carToAdd];

    carStorage.set(updatedCars);
    setNewCar({
      model: '',
      year: '',
      plate: '',
      dailyPrice: '',
      status: 'available',
      features: [],
      image: ''
    });
    setEditingId(null);
  };

  const handleEdit = (car) => {
    setNewCar({
      model: car.model,
      year: car.year.toString(),
      plate: car.plate,
      dailyPrice: car.dailyPrice.toString(),
      status: car.status,
      features: [...car.features],
      image: car.image || ''
    });
    setEditingId(car.id);
  };

  const handleDelete = (id) => {
    const updatedCars = carList.filter(car => car.id !== id);
    carStorage.set(updatedCars);
  };

  const handleStatusChange = (id, newStatus) => {
    const updatedCars = carList.map(car => 
      car.id === id ? { ...car, status: newStatus } : car
    );
    carStorage.set(updatedCars);
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Módulo de Vehículos</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="font-medium mb-4">
          {editingId ? 'Editar Vehículo' : 'Agregar Nuevo Vehículo'}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="model"
            placeholder="Modelo"
            className="p-2 border border-gray-300 rounded"
            value={newCar.model}
            onChange={handleInputChange}
          />
          <input
            type="number"
            name="year"
            placeholder="Año"
            className="p-2 border border-gray-300 rounded"
            value={newCar.year}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="plate"
            placeholder="Placas"
            className="p-2 border border-gray-300 rounded"
            value={newCar.plate}
            onChange={handleInputChange}
          />
          <input
            type="number"
            name="dailyPrice"
            placeholder="Precio diario"
            className="p-2 border border-gray-300 rounded"
            value={newCar.dailyPrice}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="image"
            placeholder="URL de imagen"
            className="p-2 border border-gray-300 rounded"
            value={newCar.image}
            onChange={handleInputChange}
          />
          <select
            name="status"
            className="p-2 border border-gray-300 rounded"
            value={newCar.status}
            onChange={handleInputChange}
          >
            <option value="available">Disponible</option>
            <option value="rented">Rentado</option>
            <option value="maintenance">En Mantenimiento</option>
          </select>
        </div>

        <div className="mt-4">
          <h4 className="font-medium mb-2">Características:</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
  'Aire Acondicionado',
  'GPS',
  'Asientos de Piel',
  'Cámara de Reversa',
  'Bluetooth',
  '4 Puertas',
  'Sensores de Estacionamiento',
  'Control de Crucero',
  'Techo Solar',
  'Luces LED',
  'Asistente de Carril',
  'Frenado Automático de Emergencia',
  'Encendido sin Llave',
  'Espejos Eléctricos',
  'Asientos Calefactables',
  'Pantalla Táctil',
  'Apple CarPlay',
  'Android Auto',
  'Cargador Inalámbrico',
  'Rines de Aleación',
  'Transmisión Automática',
  'Sistema de Navegación Avanzado',
  'Vidrios Eléctricos',
  'Alarma Antirrobo',
  'Cámara 360°',
  'Control de Estabilidad',
  'Tracción 4x4',
  'Volante Multifunción',
  'Puerto USB'
].map(feature => (
              <label key={feature} className="flex items-center">
                <input
                  type="checkbox"
                  value={feature}
                  checked={newCar.features.includes(feature)}
                  onChange={handleFeatureChange}
                  className="mr-2"
                />
                {feature}
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={handleAddCar}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          {editingId ? 'Actualizar Vehículo' : 'Agregar Vehículo'}
        </button>
        {editingId && (
          <button
            onClick={() => {
              setNewCar({
                model: '',
                year: '',
                plate: '',
                dailyPrice: '',
                status: 'available',
                features: [],
                image: ''
              });
              setEditingId(null);
            }}
            className="mt-4 ml-2 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
          >
            Cancelar
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {carList.map(car => (
          <div key={car.id} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="h-48 bg-gray-200 overflow-hidden">
              <img 
                src={car.image || 'https://via.placeholder.com/300x200?text=Sin+Imagen'} 
                alt={car.model}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg">{car.model} ({car.year})</h3>
              <p className="text-gray-600">Placas: {car.plate}</p>
              <p className="text-gray-600">Precio diario: ${car.dailyPrice}</p>
              <p className="text-gray-600">Numero de nequi: 3228915887</p>
              
              <div className="flex items-center mt-2">
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                  car.status === 'available' ? 'bg-green-100 text-green-800' :
                  car.status === 'rented' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {car.status === 'available' ? 'Disponible' : 
                   car.status === 'rented' ? 'Rentado' : 'En Mantenimiento'}
                </span>
                
                <select
                  value={car.status}
                  onChange={(e) => handleStatusChange(car.id, e.target.value)}
                  className="ml-2 p-1 text-xs border rounded"
                >
                  <option value="available">Disponible</option>
                  <option value="rented">Rentado</option>
                  <option value="maintenance">Mantenimiento</option>
                </select>
              </div>
              
              <div className="mt-2">
                <h4 className="font-medium text-sm">Características:</h4>
                <ul className="text-xs text-gray-600">
                  {car.features.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-4 flex justify-between">
                <button
                  onClick={() => handleEdit(car)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(car.id)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CarModule;