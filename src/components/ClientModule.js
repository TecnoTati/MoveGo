import React, { useState, useEffect } from 'react';
import { createStorage } from '../utils/storage';

const clientStorage = createStorage('rentacar_clients', []);

const ClientModule = () => {
  const [clients, setClients] = useState([]);
  const [editingClient, setEditingClient] = useState(null);

  useEffect(() => {
    setClients(clientStorage.get());
  }, []);

  const saveClients = (newClients) => {
    setClients(newClients);
    clientStorage.set(newClients);
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Eliminar cliente?')) {
      const filtered = clients.filter(c => c.id !== id);
      saveClients(filtered);
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
  };

  const handleChange = (e) => {
    setEditingClient({
      ...editingClient,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveEdit = () => {
    const newClients = clients.map(c =>
      c.id === editingClient.id ? editingClient : c
    );
    saveClients(newClients);
    setEditingClient(null);
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Clientes Registrados</h2>

      <table className="table-auto w-full border-collapse border border-gray-300 mb-6">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-gray-300 px-2 py-1">Nombre</th>
            <th className="border border-gray-300 px-2 py-1">Email</th>
            <th className="border border-gray-300 px-2 py-1">Teléfono</th>
            <th className="border border-gray-300 px-2 py-1">Licencia</th>
            <th className="border border-gray-300 px-2 py-1">Última Renta</th>
            <th className="border border-gray-300 px-2 py-1">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clients.map(client => {
            const lastRental = client.rentals?.length > 0 ? client.rentals[client.rentals.length - 1] : null;

            return (
              <tr key={client.id} className="text-center border border-gray-300">
                <td className="border border-gray-300 px-2 py-1">{client.name}</td>
                <td className="border border-gray-300 px-2 py-1">{client.email}</td>
                <td className="border border-gray-300 px-2 py-1">{client.phone}</td>
                <td className="border border-gray-300 px-2 py-1">{client.licenseNumber}</td>
                <td className="border border-gray-300 px-2 py-1">
                  {lastRental ? (
                    <>
                      <div>Vehículo: {lastRental.carModel || 'No especificado'}</div>
                      <div>Desde: {lastRental.from}</div>
                      <div>Hasta: {lastRental.to}</div>
                      <div>Total: ${lastRental.totalPrice}</div>
                      {lastRental.proofBase64 ? (
                        <a
                          href={lastRental.proofBase64}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          Ver comprobante
                        </a>
                      ) : (
                        'No hay comprobante'
                      )}
                    </>
                  ) : (
                    'Sin rentas'
                  )}
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <button
                    onClick={() => handleEdit(client)}
                    className="bg-blue-400 px-2 py-1 rounded mr-2"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(client.id)}
                    className="bg-red-600 text-white px-2 py-1 rounded"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Formulario de edición */}
      {editingClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Editar Cliente</h3>
            <input
              type="text"
              name="name"
              placeholder="Nombre completo"
              value={editingClient.name}
              onChange={handleChange}
              className="w-full p-2 border mb-2"
            />
            <input
              type="email"
              name="email"
              placeholder="Correo electrónico"
              value={editingClient.email}
              onChange={handleChange}
              className="w-full p-2 border mb-2"
            />
            <input
              type="tel"
              name="phone"
              placeholder="Teléfono"
              value={editingClient.phone}
              onChange={handleChange}
              className="w-full p-2 border mb-2"
            />
            <input
              type="text"
              name="licenseNumber"
              placeholder="Número de licencia"
              value={editingClient.licenseNumber}
              onChange={handleChange}
              className="w-full p-2 border mb-2"
            />
            <div className="flex justify-end">
              <button
                onClick={handleSaveEdit}
                className="bg-green-600 text-white px-4 py-2 rounded mr-2"
              >
                Guardar
              </button>
              <button
                onClick={() => setEditingClient(null)}
                className="bg-gray-500 text-white px-4 py-2 rounded"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientModule;
