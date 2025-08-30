import React, { useState, useEffect } from 'react';
import LoginForm from './components/LoginForm';
import PublicCarList from './components/PublicCarList';
import ERPHeader from './components/ERPHeader';
import ClientModule from './components/ClientModule';
import CarModule from './components/CarModule';
import MaintenanceModule from './components/MaintenanceModule';
import PayrollModule from './components/PayrollModule';
import RentalForm from './components/RentalForm';
import SuppliersModule from './components/SuppliersModule';
import { createStorage } from './utils/storage';

const userStorage = createStorage('rentacar_currentUser', null);

// Initialize mock data if empty
const initializeData = () => {
  const carStorage = createStorage('rentacar_cars', []);
  const clientStorage = createStorage('rentacar_clients', []);
  const payrollStorage = createStorage('rentacar_payroll', []);
  const maintenanceStorage = createStorage('rentacar_maintenance', []);

  if (carStorage.get().length === 0) {
    import('./mock/cars').then(module => {
      carStorage.set(module.default);
    });
  }

  if (clientStorage.get().length === 0) {
    import('./mock/clients').then(module => {
      clientStorage.set(module.default);
    });
  }

  if (payrollStorage.get().length === 0) {
    import('./mock/employees').then(module => {
      payrollStorage.set(module.default);
    });
  }
};

const App = () => {
  const [user, setUser] = useState(null);
  const [currentModule, setCurrentModule] = useState('dashboard');
  const [stats, setStats] = useState({
    rentedCars: 0,
    maintenanceCars: 0,
    availableCars: 0,
    totalClients: 0,
    activeMaintenance: 0
  });
  const [showRentalForm, setShowRentalForm] = useState(false);
  const [selectedCar, setSelectedCar] = useState(null);
  const [rentalComplete, setRentalComplete] = useState(false);

  useEffect(() => {
    initializeData();

    // Check if user is already logged in
    const savedUser = userStorage.get();
    if (savedUser) {
      setUser(savedUser);
      if (savedUser.role === 'customer') {
        setCurrentModule('public');
      } else {
        setCurrentModule('dashboard');
      }
    } else {
      setCurrentModule('login');
    }
  }, []);

  useEffect(() => {
    if (user) {
      updateStats();
    }
  }, [user, currentModule]);

  const updateStats = () => {
    const carStorage = createStorage('rentacar_cars', []);
    const clientStorage = createStorage('rentacar_clients', []);
    const maintenanceStorage = createStorage('rentacar_maintenance', []);

    const cars = carStorage.get();
    const clients = clientStorage.get();
    const maintenance = maintenanceStorage.get();

    const rentedCars = cars.filter(car => car.status === 'rented').length;
    const maintenanceCars = cars.filter(car => car.status === 'maintenance').length;
    const availableCars = cars.filter(car => car.status === 'available').length;
    const totalClients = clients.length;
    const activeMaintenance = maintenance.filter(m => m.status !== 'completed').length;

    setStats({
      rentedCars,
      maintenanceCars,
      availableCars,
      totalClients,
      activeMaintenance
    });
  };

  const handleLoginSuccess = (user) => {
    setUser(user);
    userStorage.set(user);
    if (user.role === 'customer') {
      setCurrentModule('public');
    } else {
      setCurrentModule('dashboard');
    }
  };

  const handleLogout = () => {
    userStorage.set(null);
    setUser(null);
    setCurrentModule('login');
  };

  const handleModuleChange = (module) => {
    setCurrentModule(module);
    localStorage.setItem('currentModule', JSON.stringify(module));
  };

  const handleRentClick = (car) => {
    setSelectedCar(car);
    setShowRentalForm(true);
  };

  const handleRentalSubmit = (rentalData) => {
    setShowRentalForm(false);
    setRentalComplete(true);
    setTimeout(() => setRentalComplete(false), 5000);
    updateStats();
  };

  const renderModule = () => {
    if (!user) {
      return <LoginForm onLoginSuccess={handleLoginSuccess} />;
    }

    if (user.role === 'customer') {
      return <PublicCarList onRentClick={handleRentClick} />;
    }

    switch (currentModule) {
      case 'clients':
        return <ClientModule />;
      case 'cars':
        return <CarModule />;
      case 'maintenance':
        return <MaintenanceModule />;
      case 'payroll':
        return <PayrollModule />;
      case 'suppliers': 
        return <SuppliersModule />;
      default:
        return (
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-6">Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 p-6 rounded-lg shadow border border-blue-100">
                <h3 className="font-bold text-lg text-blue-800 mb-2">Vehículos Rentados</h3>
                <p className="text-3xl font-bold text-blue-600">{stats.rentedCars}</p>
                <p className="text-sm text-blue-500 mt-2">En uso actualmente</p>
              </div>
              <div className="bg-green-50 p-6 rounded-lg shadow border border-green-100">
                <h3 className="font-bold text-lg text-green-800 mb-2">Vehículos Disponibles</h3>
                <p className="text-3xl font-bold text-green-600">{stats.availableCars}</p>
                <p className="text-sm text-green-500 mt-2">Listos para rentar</p>
              </div>
              <div className="bg-yellow-50 p-6 rounded-lg shadow border border-yellow-100">
                <h3 className="font-bold text-lg text-yellow-800 mb-2">En Mantenimiento</h3>
                <p className="text-3xl font-bold text-yellow-600">{stats.maintenanceCars}</p>
                <p className="text-sm text-yellow-500 mt-2">Servicios activos: {stats.activeMaintenance}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-bold text-lg mb-4">Resumen de Clientes</h3>
                <div className="flex items-center justify-between">
                  <p className="text-gray-600">Clientes registrados:</p>
                  <p className="text-xl font-semibold">{stats.totalClients}</p>
                </div>
                <button 
                  onClick={() => handleModuleChange('clients')}
                  className="mt-4 text-blue-600 hover:text-blue-800 text-sm flex items-center"
                >
                  Ver módulo de clientes →
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {user && (
        <ERPHeader 
          user={user} 
          onLogout={handleLogout} 
          onModuleChange={handleModuleChange} 
        />
      )}
      
      <main className="container mx-auto py-4">
        {rentalComplete && (
          <div className="mb-4 p-4 bg-green-100 text-green-800 rounded-lg">
            ¡Renta registrada exitosamente! El vehículo ahora aparece como rentado.
          </div>
        )}
        
        {renderModule()}
        
        {showRentalForm && (
          <RentalForm 
            car={selectedCar}
            onCancel={() => setShowRentalForm(false)}
            onSubmit={handleRentalSubmit}
          />
        )}
      </main>
    </div>
  );
};

export default App;
