import React, { useState } from 'react';
import { createStorage } from '../utils/storage';

const userStorage = createStorage('rentacar_currentUser', null);

const LoginForm = ({ onLoginSuccess }) => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Simulación de autenticación - en un caso real sería una API
    import('../mock/users').then(module => {
      const users = module.default;
      const user = users.find(u => 
        u.email === credentials.email && u.password === credentials.password
      );

      if (user) {
        userStorage.set(user);
        onLoginSuccess(user);
      } else {
        setError('Credenciales incorrectas. Intente nuevamente.');
      }
    });
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-6">Iniciar Sesión</h2>
      {error && (
        <div className="mb-4 p-2 bg-red-100 text-red-700 rounded text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
            Correo Electrónico
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={credentials.email}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
            Contraseña
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={credentials.password}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          Ingresar
        </button>
      </form>
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          ¿Eres cliente? <button 
            onClick={() => onLoginSuccess({ role: 'customer' })}
            className="text-blue-600 hover:underline"
          >
            Continuar como invitado
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;