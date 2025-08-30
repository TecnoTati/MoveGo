// src/mock/initialCars.js

const initialCars = [
  {
    id: 1,
    model: "Toyota Corolla",
    year: 2022,
    plate: "ABC123",
    status: "available",
    dailyPrice: 1200,
    maintenance: [],
    image: "https://via.placeholder.com/300x200?text=Toyota+Corolla",
    features: ["Aire Acondicionado", "Bluetooth", "4 Puertas"]
  },
  {
    id: 2,
    model: "Nissan Sentra",
    year: 2021,
    plate: "DEF456",
    status: "rented",
    dailyPrice: 1100,
    maintenance: [1],
    image: "https://via.placeholder.com/300x200?text=Nissan+Sentra",
    features: ["GPS", "Asientos de Piel", "Cámara de Reversa"]
  }
];

export default initialCars;
