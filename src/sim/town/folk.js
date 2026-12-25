// RESIDENTS OF THE FIRST STREET: households, days, needs. First line of it: the list.
export const folk = (sim, town) => { const F = { list: [], start() {}, report: () => ({ residents: F.list.length }), ui: () => ({ sentence: '' }) }; return F; };
