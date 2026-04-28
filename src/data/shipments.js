// Karnataka corridor — 5 trucks, diverse crop types
export const INITIAL_SHIPMENTS = [
  { id:'KA-TK-001', truckLabel:'Truck Alpha',  crop:'Tomato',        driver:'Ravi Kumar',   origin:'Kolar APMC',         destination:'Bengaluru KR Market',         temperature:24, transitHours:0.5, lat:13.1367, lng:78.1294, emoji:'🍅', rerouteActive:false, rerouteMarket:null, sensorFault:false },
  { id:'KA-MG-002', truckLabel:'Truck Beta',   crop:'Mango',         driver:'Suresh Naidu', origin:'Srinivaspur',         destination:'Bengaluru Electronic City',   temperature:31, transitHours:2.0, lat:13.3379, lng:78.2115, emoji:'🥭', rerouteActive:false, rerouteMarket:null, sensorFault:false },
  { id:'KA-LG-003', truckLabel:'Truck Gamma',  crop:'Leafy Greens',  driver:'Anand Reddy',  origin:'Bangarpet Cold Store',destination:'Bengaluru Yeshwanthpur',      temperature:28, transitHours:1.5, lat:13.0565, lng:78.1736, emoji:'🥬', rerouteActive:false, rerouteMarket:null, sensorFault:false },
  { id:'KA-GR-004', truckLabel:'Truck Delta',  crop:'Grapes',        driver:'Priya Shetty', origin:'Gauribidanur',        destination:'Bengaluru KR Market',         temperature:18, transitHours:3.0, lat:13.6115, lng:77.5179, emoji:'🍇', rerouteActive:false, rerouteMarket:null, sensorFault:false },
  { id:'KA-BN-005', truckLabel:'Truck Epsilon',crop:'Banana',        driver:'Mohan Das',    origin:'Chikkaballapur',      destination:'Hosur Agri Market',           temperature:26, transitHours:1.0, lat:13.4354, lng:77.7277, emoji:'🍌', rerouteActive:false, rerouteMarket:null, sensorFault:false },
];

export const NEAREST_PROCESSING_UNITS = {
  'KA-TK-001': 'Whitefield Cold Chain Hub (12 km)',
  'KA-MG-002': 'Hoskote Processing Centre (8 km)',
  'KA-LG-003': 'Anekal Agri-Park (15 km)',
  'KA-GR-004': 'Doddaballapur Cold Store (18 km)',
  'KA-BN-005': 'Attibele Processing Hub (6 km)',
};
