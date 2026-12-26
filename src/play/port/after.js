// WHAT BRINGS SOMEBODY BACK: the best result so far, and a word from the people one worked with. For every game of the port.
// best(K, 'crane.first', 41, {less: true, show: v => `${v} s`}) -> a row for the end sheet: [name, text]
export function best(K, key, v, { less = false, show = String } = {}) { const B = K.load('best', {}), old = B[key]; if (old == null || (less ? v < old : v > old)) { B[key] = v; if (!K.bot) K.save('best', B); } return old == null ? ['Your first result', show(v)] : (less ? v < old : v > old) ? ['New best', `${show(v)}, before ${show(old)}`] : ['Your best so far', show(old)]; }
// one of several remarks, not the one from last time. L: [[who, text], ..]
export function word(K, key, L) { const M = K.load('said', {}); let i = 0; do i = K.rng() * L.length | 0; while (L.length > 1 && i == M[key]); M[key] = i; if (!K.bot) K.save('said', M); return `${L[i][0]}: "${L[i][1]}"`; }
