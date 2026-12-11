/* Estado inicial ficticio. Fechas fijas para reproducir las mismas capturas. */
const MOCK_TRIPS = [
  {
    id: 'trip-lisbon', name: 'Escapada a Lisboa', startDate: '2027-04-10', endDate: '2027-04-12',
    activities: [
      { id: 'a1', title: 'Desayuno en el centro', date: '2027-04-10', startTime: '09:00', endTime: '10:00' },
      { id: 'a2', title: 'Paseo por Alfama', date: '2027-04-10', startTime: '11:00', endTime: '12:30' },
      { id: 'a3', title: 'Almuerzo', date: '2027-04-10', startTime: '14:00', endTime: '15:00' },
      { id: 'a4', title: 'Visita al barrio de Belém', date: '2027-04-11', startTime: '10:00', endTime: '12:30' },
      { id: 'a5', title: 'Paseo junto al Tajo', date: '2027-04-11', startTime: '16:00', endTime: '17:30' },
      { id: 'a6', title: 'Último paseo por la ciudad', date: '2027-04-12', startTime: '10:00', endTime: '11:30' }
    ]
  },
  {
    id: 'trip-madrid', name: 'Fin de semana en Madrid', startDate: '2027-05-21', endDate: '2027-05-22',
    activities: [
      { id: 'a7', title: 'Visita al Museo del Prado', date: '2027-05-21', startTime: '10:00', endTime: '12:30' },
      { id: 'a8', title: 'Paseo por el Retiro', date: '2027-05-21', startTime: '16:00', endTime: '17:30' },
      { id: 'a9', title: 'Desayuno en el centro', date: '2027-05-22', startTime: '09:30', endTime: '10:30' },
      { id: 'a10', title: 'Paseo por el Madrid de los Austrias', date: '2027-05-22', startTime: '11:00', endTime: '13:00' }
    ]
  }
];
