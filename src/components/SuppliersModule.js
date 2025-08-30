import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import {
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SuppliersModule = () => {
  const [supplierList, setSupplierList] = useState([]);
  const [newSupplier, setNewSupplier] = useState({
    nombre: '',
    empresa: '',
    telefono: '',
    correo: '',
    direccion: '',
    tipoServicio: '',
    tipoVehiculo: '',
    disponibilidad: '',
    costoServicio: '',
    colaboracion: '',
    notas: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [expandedCards, setExpandedCards] = useState({});

  useEffect(() => {
    const q = query(collection(db, 'proveedores'), orderBy('nombre'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const proveedores = [];
      querySnapshot.forEach(doc => {
        proveedores.push({ id: doc.id, ...doc.data() });
      });
      setSupplierList(proveedores);
    });

    return () => unsubscribe();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (["colaboracion", "costoServicio"].includes(name)) {
      if (!value || /^[0-9]*\.?[0-9]*$/.test(value)) {
        setNewSupplier(prev => ({ ...prev, [name]: value }));
      }
    } else {
      setNewSupplier(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddSupplier = async () => {
    if (!newSupplier.nombre || !newSupplier.empresa || !newSupplier.telefono || !newSupplier.correo) {
      alert('Por favor, complete los campos obligatorios.');
      return;
    }

    const supplierToAdd = {
      ...newSupplier,
      colaboracion: parseFloat(newSupplier.colaboracion) || 0,
      costoServicio: parseFloat(newSupplier.costoServicio) || 0
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'proveedores', editingId), supplierToAdd);
        alert('Proveedor actualizado');
      } else {
        await addDoc(collection(db, 'proveedores'), supplierToAdd);
        alert('Proveedor agregado');
      }

      setNewSupplier({
        nombre: '',
        empresa: '',
        telefono: '',
        correo: '',
        direccion: '',
        tipoServicio: '',
        tipoVehiculo: '',
        disponibilidad: '',
        costoServicio: '',
        colaboracion: '',
        notas: ''
      });
      setEditingId(null);
    } catch (error) {
      alert('Error guardando proveedor: ' + error.message);
    }
  };

  const handleEdit = (supplier) => {
    setNewSupplier({
      ...supplier,
      colaboracion: supplier.colaboracion?.toString() || '',
      costoServicio: supplier.costoServicio?.toString() || ''
    });
    setEditingId(supplier.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que quieres eliminar este proveedor?')) return;
    try {
      await deleteDoc(doc(db, 'proveedores', id));
      alert('Proveedor eliminado');
    } catch (error) {
      alert('Error eliminando proveedor: ' + error.message);
    }
  };

  const totalColaboracion = supplierList.reduce((acc, curr) => acc + (curr.colaboracion || 0), 0);

  const descargarPDF = () => {
    const docPDF = new jsPDF();
    autoTable(docPDF, {
      head: [[
        'Nombre', 'Empresa', 'Teléfono', 'Correo', 'Dirección', 'Tipo Servicio', 'Tipo Vehículo', 'Disponibilidad', 'Costo Servicio', 'Colaboración', 'Notas'
      ]],
      body: supplierList.map(s => [
        s.nombre, s.empresa, s.telefono, s.correo, s.direccion,
        s.tipoServicio, s.tipoVehiculo, s.disponibilidad,
        `$${s.costoServicio?.toFixed(2) || '0.00'}`,
        `$${s.colaboracion?.toFixed(2) || '0.00'}`,
        s.notas
      ])
    });
    docPDF.save('proveedores.pdf');
  };

  const toggleExpand = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Módulo de Proveedores</h2>

      <div className="bg-white rounded-lg shadow p-6 mb-6 relative">
        <h3 className="font-medium mb-4">{editingId ? 'Editar Proveedor' : 'Agregar Nuevo Proveedor'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" name="nombre" placeholder="Nombre del contacto" className="p-2 border" value={newSupplier.nombre} onChange={handleInputChange} />
          <input type="text" name="empresa" placeholder="Empresa" className="p-2 border" value={newSupplier.empresa} onChange={handleInputChange} />
          <input type="text" name="telefono" placeholder="Teléfono" className="p-2 border" value={newSupplier.telefono} onChange={handleInputChange} />
          <input type="email" name="correo" placeholder="Correo electrónico" className="p-2 border" value={newSupplier.correo} onChange={handleInputChange} />
          <input type="text" name="direccion" placeholder="Dirección" className="p-2 border" value={newSupplier.direccion} onChange={handleInputChange} />
          <input type="text" name="tipoServicio" placeholder="Tipo de servicio" className="p-2 border" value={newSupplier.tipoServicio} onChange={handleInputChange} />
          <input type="text" name="tipoVehiculo" placeholder="Tipo de vehículo" className="p-2 border" value={newSupplier.tipoVehiculo} onChange={handleInputChange} />
          <input type="text" name="disponibilidad" placeholder="Disponibilidad" className="p-2 border" value={newSupplier.disponibilidad} onChange={handleInputChange} />
          <input type="text" name="costoServicio" placeholder="Costo por servicio" className="p-2 border" value={newSupplier.costoServicio} onChange={handleInputChange} />
          <input type="text" name="colaboracion" placeholder="Colaboración especial" className="p-2 border" value={newSupplier.colaboracion} onChange={handleInputChange} />
          <textarea name="notas" placeholder="Observaciones" className="p-2 border col-span-1 md:col-span-2" value={newSupplier.notas} onChange={handleInputChange} />
        </div>

        <div className="mt-4 flex gap-2">
          <button onClick={handleAddSupplier} className="bg-blue-600 text-white px-4 py-2 rounded">
            {editingId ? 'Actualizar Proveedor' : 'Agregar Proveedor'}
          </button>
          {editingId && (
            <button onClick={() => {
              setNewSupplier({
                nombre: '', empresa: '', telefono: '', correo: '', direccion: '',
                tipoServicio: '', tipoVehiculo: '', disponibilidad: '', costoServicio: '',
                colaboracion: '', notas: ''
              });
              setEditingId(null);
            }} className="bg-gray-600 text-white px-4 py-2 rounded">
              Cancelar
            </button>
          )}
        </div>

        <div className="absolute bottom-4 right-4 bg-gray-100 px-4 py-2 rounded shadow text-sm font-semibold">
          Total Colaboración: <span className="text-green-700">${totalColaboracion.toFixed(2)}</span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex justify-end mb-4">
          <button onClick={descargarPDF} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Descargar PDF</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {supplierList.map(s => (
            <div key={s.id} className="border rounded-lg p-4 shadow bg-white">
              <h3 className="font-semibold text-lg mb-2">{s.nombre}</h3>

              <button onClick={() => toggleExpand(s.id)} className="text-sm text-blue-600 underline mb-2">
                {expandedCards[s.id] ? 'Ocultar detalles' : 'Ver detalles'}
              </button>

              {expandedCards[s.id] && (
                <div className="text-sm space-y-1 mt-2">
                  <p><strong>Empresa:</strong> {s.empresa}</p>
                  <p><strong>Teléfono:</strong> {s.telefono}</p>
                  <p><strong>Correo:</strong> {s.correo}</p>
                  <p><strong>Dirección:</strong> {s.direccion}</p>
                  <p><strong>Tipo Servicio:</strong> {s.tipoServicio}</p>
                  <p><strong>Tipo Vehículo:</strong> {s.tipoVehiculo}</p>
                  <p><strong>Disponibilidad:</strong> {s.disponibilidad}</p>
                  <p><strong>Costo por Servicio:</strong> ${s.costoServicio?.toFixed(2)}</p>
                  <p><strong>Colaboración:</strong> ${s.colaboracion?.toFixed(2)}</p>
                  <p><strong>Notas:</strong> {s.notas}</p>
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <button onClick={() => handleEdit(s)} className="text-blue-600 hover:underline text-sm">Editar</button>
                <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:underline text-sm">Eliminar</button>
              </div>
            </div>
          ))}
          {supplierList.length === 0 && (
            <p className="col-span-full text-center py-4">No hay proveedores registrados.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuppliersModule;
