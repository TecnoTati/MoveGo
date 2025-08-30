import React, { useState, useEffect } from 'react';
import { createStorage } from '../utils/storage';

const maintenanceStorage = createStorage('rentacar_maintenance', []);
const carStorage = createStorage('rentacar_cars', []);

const MaintenanceModule = () => {
  const [maintenanceList, setMaintenanceList] = useState(maintenanceStorage.get());
  const [carList, setCarList] = useState(carStorage.get());
  const [newMaintenance, setNewMaintenance] = useState({
    carId: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    cost: '',
    status: 'pending'
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setMaintenanceList(maintenanceStorage.get());
      setCarList(carStorage.get());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewMaintenance(prev => ({ ...prev, [name]: value }));
  };

  const handleAddMaintenance = () => {
    const maintenanceToAdd = {
      ...newMaintenance,
      id: Math.max(0, ...maintenanceList.map(m => m.id)) + 1,
      carId: parseInt(newMaintenance.carId),
      cost: parseFloat(newMaintenance.cost)
    };

    const updatedMaintenance = [...maintenanceList, maintenanceToAdd];
    maintenanceStorage.set(updatedMaintenance);

    // Update car status if needed
    if (newMaintenance.status === 'in_progress') {
      const updatedCars = carList.map(car => 
        car.id === parseInt(newMaintenance.carId) 
          ? { ...car, status: 'maintenance' } 
          : car
      );
      carStorage.set(updatedCars);
    }

    setNewMaintenance({
      carId: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      cost: '',
      status: 'pending'
    });
  };

  const handleStatusChange = (id, newStatus) => {
    const updatedMaintenance = maintenanceList.map(item => 
      item.id === id ? { ...item, status: newStatus } : item
    );
    maintenanceStorage.set(updatedMaintenance);

    // Update car status if maintenance is completed
    if (newStatus === 'completed') {
      const maintenanceItem = maintenanceList.find(item => item.id === id);
      const updatedCars = carList.map(car => 
        car.id === maintenanceItem.carId 
          ? { ...car, status: 'available' } 
          : car
      );
      carStorage.set(updatedCars);
    }
  };

  const handleDelete = (id) => {
    const updatedMaintenance = maintenanceList.filter(item => item.id !== id);
    maintenanceStorage.set(updatedMaintenance);
  };

  const getCarModel = (carId) => {
    const car = carList.find(c => c.id === carId);
    return car ? `${car.model} (${car.plate})` : 'Vehículo no encontrado';
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Módulo de Mantenimiento</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="font-medium mb-4">Agendar Mantenimiento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select
            name="carId"
            className="p-2 border border-gray-300 rounded"
            value={newMaintenance.carId}
            onChange={handleInputChange}
          >
            <option value="">Seleccionar Vehículo</option>
            {carList.map(car => (
              <option key={car.id} value={car.id}>
                {car.model} ({car.plate})
              </option>
            ))}
          </select>
          <input
            type="text"
            name="description"
            placeholder="Descripción del mantenimiento"
            className="p-2 border border-gray-300 rounded"
            value={newMaintenance.description}
            onChange={handleInputChange}
          />
          <input
            type="date"
            name="date"
            className="p-2 border border-gray-300 rounded"
            value={newMaintenance.date}
            onChange={handleInputChange}
          />
          <input
            type="number"
            name="cost"
            placeholder="Costo"
            className="p-2 border border-gray-300 rounded"
            value={newMaintenance.cost}
            onChange={handleInputChange}
          />
          <select
            name="status"
            className="p-2 border border-gray-300 rounded"
            value={newMaintenance.status}
            onChange={handleInputChange}
          >
            <option value="pending">Pendiente</option>
            <option value="in_progress">En Progreso</option>
            <option value="completed">Completado</option>
          </select>
        </div>
        <button
          onClick={handleAddMaintenance}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Agregar Mantenimiento
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehículo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Costo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {maintenanceList.map(item => (
              <tr key={item.id}>
                <td className="px-6 py-4 whitespace-nowrap">{getCarModel(item.carId)}</td>
                <td className="px-6 py-4 whitespace-nowrap">{item.description}</td>
                <td className="px-6 py-4 whitespace-nowrap">{item.date}</td>
                <td className="px-6 py-4 whitespace-nowrap">${item.cost.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    className="p-1 text-xs border rounded"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="in_progress">En Progreso</option>
                    <option value="completed">Completado</option>
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MaintenanceModule;