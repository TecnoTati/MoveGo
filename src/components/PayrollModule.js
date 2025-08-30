import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { db } from '../firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  doc,
} from 'firebase/firestore';

const payrollCollection = collection(db, 'nomina');

const PayrollModule = () => {
  const [listaEmpleados, setListaEmpleados] = useState([]);
  const [seccionActual, setSeccionActual] = useState('basica');
  const [idEdicion, setIdEdicion] = useState(null);
  const [idExpandido, setIdExpandido] = useState(null);

  const empleadoVacio = {
    nombre: '',
    cargo: '',
    salario: '',
    fechaIngreso: '',
    telefono: '',
    direccion: '',
    contactoEmergenciaNombre: '',
    contactoEmergenciaTelefono: '',
    observaciones: '',
    auxilioTransporte: '',
    bonificaciones: '',
    comisiones: '',
    horasExtras: '',
    recargosNocturnos: '',
    viaticos: '',
    deduccionSalud: '',
    deduccionPension: '',
    deduccionPrestamos: '',
    otrasDeducciones: '',
  };

  const [nuevoEmpleado, setNuevoEmpleado] = useState(empleadoVacio);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const snapshot = await getDocs(payrollCollection);
        const empleados = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setListaEmpleados(empleados);
      } catch (error) {
        alert('Error cargando datos de Firebase: ' + error.message);
      }
    };
    cargarDatos();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoEmpleado(prev => ({ ...prev, [name]: value }));
  };

  const calcularPagoNeto = (emp) => {
    const parseNum = (val) => parseFloat(val) || 0;

    const totalDevengado = parseNum(emp.salario) +
      parseNum(emp.auxilioTransporte) +
      parseNum(emp.bonificaciones) +
      parseNum(emp.comisiones) +
      parseNum(emp.horasExtras) +
      parseNum(emp.recargosNocturnos) +
      parseNum(emp.viaticos);

    const totalDeducciones = parseNum(emp.deduccionSalud) +
      parseNum(emp.deduccionPension) +
      parseNum(emp.deduccionPrestamos) +
      parseNum(emp.otrasDeducciones);

    return (totalDevengado - totalDeducciones).toFixed(2);
  };

  const validarCampos = () => {
    const camposBasicos = ['nombre', 'cargo', 'salario', 'fechaIngreso', 'telefono', 'direccion', 'contactoEmergenciaNombre', 'contactoEmergenciaTelefono'];
    const camposDevengado = ['auxilioTransporte', 'bonificaciones', 'comisiones', 'horasExtras', 'recargosNocturnos', 'viaticos'];
    const camposDeducciones = ['deduccionSalud', 'deduccionPension', 'otrasDeducciones', 'deduccionPrestamos'];

    let camposARellenar = [];
    if (seccionActual === 'basica') camposARellenar = camposBasicos;
    else if (seccionActual === 'devengado') camposARellenar = camposDevengado;
    else if (seccionActual === 'deducciones') camposARellenar = camposDeducciones;

    return camposARellenar.every(campo => nuevoEmpleado[campo] !== '' && nuevoEmpleado[campo] !== null);
  };

  const handleAddOrUpdateEmployee = async () => {
    if (!validarCampos()) {
      alert('Por favor, complete todos los campos de la sección actual antes de guardar.');
      return;
    }

    const empToSave = { ...nuevoEmpleado };
    empToSave.pagoNeto = calcularPagoNeto(empToSave);

    try {
      if (idEdicion) {
        const empDoc = doc(db, 'nomina', idEdicion);
        const { id, ...empDataWithoutId } = empToSave;
        await updateDoc(empDoc, empDataWithoutId);

        setListaEmpleados(prev =>
          prev.map(emp => (emp.id === idEdicion ? { id: idEdicion, ...empDataWithoutId } : emp))
        );
      } else {
        const docRef = await addDoc(payrollCollection, empToSave);
        setListaEmpleados(prev => [...prev, { id: docRef.id, ...empToSave }]);
      }

      setIdEdicion(null);
      setNuevoEmpleado(empleadoVacio);
      setSeccionActual('basica');
    } catch (error) {
      alert('Error guardando en Firebase: ' + error.message);
    }
  };

  const handleEdit = (emp) => {
    setNuevoEmpleado(emp);
    setIdEdicion(emp.id);
    setSeccionActual('basica');
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, 'nomina', id));
      const filtrados = listaEmpleados.filter(emp => emp.id !== id);
      setListaEmpleados(filtrados);
      if (idEdicion === id) {
        setIdEdicion(null);
        setNuevoEmpleado(empleadoVacio);
      }
      if (idExpandido === id) setIdExpandido(null);
    } catch (error) {
      alert('Error eliminando documento: ' + error.message);
    }
  };

  const toggleExpand = (id) => {
    setIdExpandido(idExpandido === id ? null : id);
  };

  const renderSection = () => {
    const input = (label, name, type = 'text') => (
      <input
        key={name}
        type={type}
        name={name}
        placeholder={label}
        value={nuevoEmpleado[name]}
        onChange={handleInputChange}
        className="border rounded p-2 w-full"
      />
    );

    switch (seccionActual) {
      case 'basica':
        return (
          <>
            {input('Nombre completo', 'nombre')}
            {input('Cargo', 'cargo')}
            {input('Salario mensual', 'salario', 'number')}
            {input('Fecha de ingreso', 'fechaIngreso', 'date')}
            {input('Teléfono', 'telefono')}
            {input('Dirección', 'direccion')}
            {input('Nombre contacto emergencia', 'contactoEmergenciaNombre')}
            {input('Teléfono contacto emergencia', 'contactoEmergenciaTelefono')}
            <textarea
              name="observaciones"
              placeholder="Observaciones"
              value={nuevoEmpleado.observaciones}
              onChange={handleInputChange}
              className="border rounded p-2 w-full mt-2"
              rows={3}
            />
          </>
        );
      case 'devengado':
        return (
          <>
            {input('Auxilio de transporte', 'auxilioTransporte', 'number')}
            {input('Bonificaciones', 'bonificaciones', 'number')}
            {input('Comisiones', 'comisiones', 'number')}
            {input('Horas extras', 'horasExtras', 'number')}
            {input('Recargos nocturnos', 'recargosNocturnos', 'number')}
            {input('Viáticos', 'viaticos', 'number')}
          </>
        );
      case 'deducciones':
        return (
          <>
            {input('Salud (4%)', 'deduccionSalud', 'number')}
            {input('Pensión (4%)', 'deduccionPension', 'number')}
            {input('Préstamos', 'deduccionPrestamos', 'number')}
            {input('Otras deducciones', 'otrasDeducciones', 'number')}
          </>
        );
      default:
        return null;
    }
  };

  const descargarPDF = () => {
    const doc = new jsPDF();

    doc.text('Lista de Empleados - Nómina Colombia', 14, 20);

    const columnas = [
      { header: 'Nombre', dataKey: 'nombre' },
      { header: 'Cargo', dataKey: 'cargo' },
      { header: 'Salario', dataKey: 'salario' },
      { header: 'Fecha Ingreso', dataKey: 'fechaIngreso' },
      { header: 'Teléfono', dataKey: 'telefono' },
      { header: 'Dirección', dataKey: 'direccion' },
      { header: 'Contacto Emergencia', dataKey: 'contactoEmergenciaNombre' },
      { header: 'Teléfono Emergencia', dataKey: 'contactoEmergenciaTelefono' },
      { header: 'Pago Neto', dataKey: 'pagoNeto' },
    ];

    const filas = listaEmpleados.map(emp => ({
      nombre: emp.nombre,
      cargo: emp.cargo,
      salario: `$${parseFloat(emp.salario).toFixed(2)}`,
      fechaIngreso: emp.fechaIngreso,
      telefono: emp.telefono,
      direccion: emp.direccion,
      contactoEmergenciaNombre: emp.contactoEmergenciaNombre,
      contactoEmergenciaTelefono: emp.contactoEmergenciaTelefono,
      pagoNeto: `$${emp.pagoNeto}`
    }));

    autoTable(doc, {
      columns: columnas,
      body: filas,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 160, 133] }
    });

    doc.save('lista_empleados_nomina.pdf');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Módulo de Nómina - Colombia</h2>

      <div className="mb-4 flex space-x-2">
        <button
          onClick={() => setSeccionActual('basica')}
          className={`px-4 py-2 rounded ${seccionActual === 'basica' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Información básica
        </button>
        <button
          onClick={() => setSeccionActual('devengado')}
          className={`px-4 py-2 rounded ${seccionActual === 'devengado' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Ingresos
        </button>
        <button
          onClick={() => setSeccionActual('deducciones')}
          className={`px-4 py-2 rounded ${seccionActual === 'deducciones' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Deducciones
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 mb-4">
        {renderSection()}
      </div>

      <div className="flex space-x-2 mb-4">
        <button
          onClick={handleAddOrUpdateEmployee}
          className="bg-blue-700 text-white px-6 py-2 rounded hover:bg-blue-800"
        >
          {idEdicion ? 'Actualizar Empleado' : 'Agregar Empleado'}
        </button>

        {idEdicion && (
          <button
            onClick={() => {
              setIdEdicion(null);
              setNuevoEmpleado(empleadoVacio);
              setSeccionActual('basica');
            }}
            className="bg-gray-400 text-black px-6 py-2 rounded hover:bg-gray-500"
          >
            Cancelar
          </button>
        )}
      </div>

      <hr className="my-6" />

      <h3 className="text-xl font-semibold mb-3">Lista de empleados</h3>

      {listaEmpleados.length === 0 && <p>No hay empleados registrados.</p>}

      <ul>
        {listaEmpleados.map(emp => (
          <li key={emp.id} className="border rounded p-3 mb-3 shadow">
            <div className="flex justify-between items-center">
              <div>
                <strong>{emp.nombre}</strong> — {emp.cargo}
              </div>
              <div>
                <button
                  onClick={() => toggleExpand(emp.id)}
                  className="text-blue-600 hover:underline mr-2"
                >
                  {idExpandido === emp.id ? 'Ocultar detalles' : 'Ver detalles'}
                </button>
                <button
                  onClick={() => handleEdit(emp)}
                  className="text-green-600 hover:underline mr-2"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(emp.id)}
                  className="text-red-600 hover:underline"
                >
                  Eliminar
                </button>
              </div>
            </div>
            {idExpandido === emp.id && (
              <div className="mt-2 text-sm">
                <p><strong>Salario:</strong> ${parseFloat(emp.salario).toFixed(2)}</p>
                <p><strong>Fecha Ingreso:</strong> {emp.fechaIngreso}</p>
                <p><strong>Teléfono:</strong> {emp.telefono}</p>
                <p><strong>Dirección:</strong> {emp.direccion}</p>
                <p><strong>Contacto Emergencia:</strong> Nombre: {emp.contactoEmergenciaNombre}, Número: {emp.contactoEmergenciaTelefono}</p>
                <p><strong>Ingresos:</strong> Auxilio transporte: ${emp.auxilioTransporte || 0}, Bonificaciones: ${emp.bonificaciones || 0}, Comisiones: ${emp.comisiones || 0}, Horas extras: ${emp.horasExtras || 0}, Recargos nocturnos: ${emp.recargosNocturnos || 0}, Viáticos: ${emp.viaticos || 0}</p>
                <p><strong>Deducciones:</strong> Salud: ${emp.deduccionSalud || 0}, Pensión: ${emp.deduccionPension || 0}, Préstamos: ${emp.deduccionPrestamos || 0}, Otras: ${emp.otrasDeducciones || 0}</p>
                <p><strong>Pago Neto:</strong> ${emp.pagoNeto}</p>
                <p><strong>Observaciones:</strong> {emp.observaciones}</p>
              </div>
            )}
          </li>
        ))}
      </ul>

      <button
        onClick={descargarPDF}
        className="mt-4 bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
      >
        Descargar PDF
      </button>
    </div>
  );
};

export default PayrollModule;
