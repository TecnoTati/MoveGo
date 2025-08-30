import React from 'react';

const ERPHeader = ({ user, onLogout, onModuleChange }) => {
  const handleNavClick = (module) => {
    onModuleChange(module);  // Actualiza el módulo en App
  };

  return (
    <header className="bg-black text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">MoveGo ERP</h1>
        
        {user && user.role !== 'customer' ? (
          <nav>
            <ul className="flex space-x-6">
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={() => handleNavClick('dashboard')}
              >
                Inicio
              </li>
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={() => handleNavClick('clients')}
              >
                Clientes
              </li>
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={() => handleNavClick('cars')}
              >
                Vehículos
              </li>
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={() => handleNavClick('maintenance')}
              >
                Mantenimiento
              </li>
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={() => handleNavClick('payroll')}
              >
                Nómina
              </li>
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={() => handleNavClick('suppliers')}
              >
                Proveedores
              </li>
              <li 
                className="hover:text-gray-300 cursor-pointer"
                onClick={onLogout}
              >
                Cerrar Sesión
              </li>
            </ul>
          </nav>
        ) : user ? (
          <div className="flex items-center space-x-4">
            <span>Modo Cliente</span>
            <button 
              onClick={onLogout}
              className="hover:text-gray-300"
            >
              Cerrar Sesión
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
};

export default ERPHeader;
