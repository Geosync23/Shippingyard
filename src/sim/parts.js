// The parts of the simulation in the order they are made. One line per part, so that several people can add theirs.
import { weather } from './weather.js';
import { harbour } from './harbour/index.js';
import { stub } from './stub.js';
import { crew } from './crew/index.js';
import { terminal } from './terminal/index.js';
import { goods } from '../goods/index.js';
import { gate, customs } from './landside/index.js';
export const parts = [
  ['goods', goods], // what is in every box and parcel
  ['weather', weather],
  ['harbour', harbour],
  ['crew', crew], // the ground for walkers, the port's people
  ['terminal', terminal], // ships' calls, cranes, yard, tractors
  ['gate', gate], // road trucks, appointments
  ['customs', customs],
  ['stub', stub], // boxes, trucks and people standing in for the parts that are still being built
];
