// Procedural sound of the port. Stand-in: silent until the real one is in.
export class Sound { constructor(E) { this.E = E; this.on = false; } toggle() { return this.on = !this.on; } update() { } }
