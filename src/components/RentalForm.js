import React, { useState } from 'react';
import { createStorage } from '../utils/storage';

const clientStorage = createStorage('rentacar_clients', []);
const carStorage = createStorage('rentacar_cars', []);

const RentalForm = ({ car, onCancel, onSubmit }) => {
  const [clientInfo, setClientInfo] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    rentalDays: 1
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setClientInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Crear o actualizar cliente
    const clients = clientStorage.get();
    const existingClient = clients.find(c => c.email === clientInfo.email);
    
    let clientToAdd;
    if (existingClient) {
      clientToAdd = {
        ...existingClient,
        name: clientInfo.name,
        phone: clientInfo.phone,
        licenseNumber: clientInfo.licenseNumber,
        rentals: [...(existingClient.rentals || []), car.id]
      };
    } else {
      clientToAdd = {
        ...clientInfo,
        id: Math.max(0, ...clients.map(c => c.id)) + 1,
        rentals: [car.id]
      };
    }
    
    const updatedClients = existingClient
      ? clients.map(c => c.id === existingClient.id ? clientToAdd : c)
      : [...clients, clientToAdd];
    
    clientStorage.set(updatedClients);
    
    // Actualizar estado del carro
    const cars = carStorage.get();
    const updatedCars = cars.map(c => 
      c.id === car.id ? { ...c, status: 'rented' } : c
    );
    carStorage.set(updatedCars);
    
    onSubmit({
      car,
      client: clientToAdd,
      rentalDays: parseInt(clientInfo.rentalDays),
      total: car.dailyPrice * parseInt(clientInfo.rentalDays)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Formulario de Renta</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Vehículo a rentar
            </label>
            <p className="p-2 bg-gray-100 rounded">{car.model} ({car.plate})</p>
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Nombre Completo
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={clientInfo.name}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Correo Electrónico
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={clientInfo.email}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="phone">
              Teléfono
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={clientInfo.phone}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="licenseNumber">
              Número de Licencia
            </label>
            <input
              type="text"
              id="licenseNumber"
              name="licenseNumber"
              value={clientInfo.licenseNumber}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="rentalDays">
              Días de Renta
            </label>
            <input
              type="number"
              id="rentalDays"
              name="rentalDays"
              min="1"
              value={clientInfo.rentalDays}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
              required
            />
          </div>
          
          <div className="mb-4 p-3 bg-blue-50 rounded">
            <p className="font-semibold">Total estimado:</p>
            <p className="text-xl">${(car.dailyPrice * clientInfo.rentalDays).toFixed(2)}</p>
          </div>
          
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Confirmar Renta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RentalForm;