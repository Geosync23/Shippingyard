// waits until a test is true, looking twice a second instead of ten times: people may be a little slow to notice, and it costs a fifth
export function* slow(test, every = .5) { let r; while (!(r = test())) yield every; return r; }
