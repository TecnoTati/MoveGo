import React, { useState, useEffect } from 'react';
import { createStorage } from '../utils/storage';

// Almacenamiento local para vehículos y clientes
const carStorage = createStorage('rentacar_cars', []);
const clientStorage = createStorage('rentacar_clients', []);

const PublicCarList = () => {
  // Estados principales
  const [cars, setCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [proofFile, setProofFile] = useState(null);

  // Datos del cliente
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientLicense, setClientLicense] = useState('');

  // Filtro para la lista de autos
  const [filter, setFilter] = useState('all');

  // Cargar autos al iniciar
  useEffect(() => {
    setCars(carStorage.get());
  }, []);

  // Calcular total a pagar
  const calculateTotal = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return days * (selectedCar?.dailyPrice || 0);
  };

  // Convertir archivo a base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  // Manejar renta
  const handleRent = async () => {
    if (!selectedCar || !startDate || !endDate || !clientName || !clientEmail || !clientPhone || !clientLicense || !proofFile) {
      alert("Por favor completa todos los campos y adjunta comprobante.");
      return;
    }

    let proofBase64 = '';
    try {
      proofBase64 = await fileToBase64(proofFile);
    } catch (error) {
      alert('Error leyendo el archivo comprobante');
      return;
    }

    const clients = clientStorage.get();
    const clientIndex = clients.findIndex(c => c.name.toLowerCase() === clientName.toLowerCase());

    const rental = {
      carId: selectedCar.id,
      carModel: selectedCar.model,
      from: startDate,
      to: endDate,
      totalPrice: calculateTotal(),
      proofName: proofFile.name,
      proofBase64,
    };

    if (clientIndex >= 0) {
      clients[clientIndex] = {
        ...clients[clientIndex],
        email: clientEmail,
        phone: clientPhone,
        licenseNumber: clientLicense,
        rentals: [...(clients[clientIndex].rentals || []), rental],
      };
    } else {
      clients.push({
        id: Math.max(0, ...clients.map(c => c.id)) + 1,
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        licenseNumber: clientLicense,
        rentals: [rental],
      });
    }

    clientStorage.set(clients);

    // Marcar auto como rentado
    const updatedCars = cars.map(car =>
      car.id === selectedCar.id ? { ...car, status: 'rented' } : car
    );
    carStorage.set(updatedCars);
    setCars(updatedCars);

    // Limpiar formulario
    setSelectedCar(null);
    setStartDate('');
    setEndDate('');
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientLicense('');
    setProofFile(null);
  };

  const filteredCars = cars.filter(car => filter === 'all' || car.status === filter);

  return (
    <div className="p-6">
      {/* Filtro de autos */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Vehículos Disponibles</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="p-2 border rounded">
          <option value="all">Todos</option>
          <option value="available">Disponibles</option>
          <option value="rented">Rentados</option>
        </select>
      </div>

      {/* Lista de autos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCars.map(car => (
          <div key={car.id} className="bg-white shadow rounded overflow-hidden">
            <img src={car.image} alt={car.model} className="w-full h-48 object-cover" />
            <div className="p-4">
              <h3 className="text-lg font-bold">{car.model} ({car.year})</h3>
              <p>Placas: {car.plate}</p>
              <p>Precio diario: ${car.dailyPrice}</p>

              {/* Características del vehículo */}
              <div>
                <h4 className="font-semibold mt-2">Características:</h4>
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {car.features && car.features.length > 0 ? (
                    car.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))
                  ) : (
                    <li>No hay características disponibles.</li>
                  )}
                </ul>
              </div>

              <p>Numero de nequi: 3228915887</p>
              <button
                disabled={car.status !== 'available'}
                onClick={() => setSelectedCar(car)}
                className={`mt-4 w-full px-4 py-2 rounded ${car.status === 'available' ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-500'}`}
              >
                {car.status === 'available' ? 'Rentar Ahora' : 'No Disponible'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de renta */}
      {selectedCar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded w-full max-w-md overflow-auto max-h-[90vh]">
            <h2 className="text-lg font-bold mb-4">Rentar: {selectedCar.model}</h2>

            {/* Formulario */}
            <input type="text" placeholder="Nombre del Cliente" className="w-full p-2 border mb-2" value={clientName} onChange={(e) => setClientName(e.target.value)} />
            <input type="email" placeholder="Correo Electrónico" className="w-full p-2 border mb-2" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
            <input type="tel" placeholder="Teléfono" className="w-full p-2 border mb-2" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
            <input type="text" placeholder="Número de Licencia" className="w-full p-2 border mb-2" value={clientLicense} onChange={(e) => setClientLicense(e.target.value)} />

            <input type="date" className="w-full p-2 border mb-2" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <input type="date" className="w-full p-2 border mb-2" value={endDate} onChange={(e) => setEndDate(e.target.value)} />

            <input type="file" accept="image/*,.pdf" className="w-full mb-2" onChange={(e) => setProofFile(e.target.files[0])} />

            <p className="mb-2">Total a pagar: <strong>${calculateTotal()}</strong></p>

            <div className="flex justify-end gap-2">
              <button onClick={handleRent} className="bg-green-600 text-white px-4 py-2 rounded">Confirmar</button>
              <button onClick={() => setSelectedCar(null)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicCarList;
