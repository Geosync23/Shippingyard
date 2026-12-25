// The parts of the simulation in the order they are made. One line per part, so that several people can add theirs.
import { weather } from './weather.js';
import { harbour } from './harbour/index.js';
import { stub } from './stub.js';
import { crew } from './crew/index.js';
import { terminal } from './terminal/index.js';
import { goods } from '../goods/index.js';
import { gate, customs, rail, road } from './landside/index.js';
import { hub } from './hub/index.js';
import { story } from '../story/sim.js';
import { promenade } from './promenade.js';
export const parts = [
  ['goods', goods], // what is in every box and parcel
  ['weather', weather],
  ['harbour', harbour],
  ['crew', crew], // the ground for walkers, the port's people
  ['terminal', terminal], // ships' calls, cranes, yard, tractors
  ['gate', gate], // road trucks, appointments
  ['customs', customs],
  ['rail', rail], // trains and the two rail gantries
  ['road', road], // public traffic, buses, drays to the hub
  ['hub', hub], // Magpie Parcels: parcels, belts, vans, trailers, shifts
  ['story', story], // follows one package from the ship to the van
  ['promenade', promenade], // townspeople along the waterfront
  ['stub', stub], // boxes, trucks and people standing in for the parts that are still being built
];
