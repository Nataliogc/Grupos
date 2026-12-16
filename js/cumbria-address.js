// Corrige el domicilio antiguo al leer configuraciones guardadas.
window.cumbriaAddress = function (hotel = {}) {
  const legacy = /fuencaliente/i.test(hotel.address || '');
  return {
    ...hotel,
    address: legacy || !hotel.address ? 'Carretera de Toledo, 26' : hotel.address,
    cp: legacy || !hotel.cp || String(hotel.cp).trim() === '13004' ? '13005' : hotel.cp
  };
};
