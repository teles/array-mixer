// Logic of the playground page that does not touch the DOM, so it can be unit tested.

/**
 * Splits a mixed result back into the rounds that produced it.
 *
 * In each round, every entry of the pattern takes up to `count` consecutive
 * items of its own source. An entry whose source has run out takes none.
 *
 * @template Item
 * @param {Array<{ source: unknown, count: number }>} pattern The entries, in call order.
 * @param {Item[]} result What arrayMixer returned for that pattern.
 * @param {(item: Item) => unknown} sourceOf Tells which source an item came from.
 * @returns {Array<Array<{ entry: number, items: Item[] }>>} One array per round, with one part per entry.
 */
export function splitRounds(pattern, result, sourceOf) {
    const rounds = [];
    let position = 0;

    while (position < result.length) {
        const start = position;
        const round = pattern.map(({ source, count }, entry) => {
            const items = [];

            while (items.length < count && position < result.length && sourceOf(result[position]) === source) {
                items.push(result[position]);
                position++;
            }

            return { entry, items };
        });

        // An item that no entry accepts cannot be placed: stop instead of looping forever.
        if (position === start) {
            break;
        }

        rounds.push(round);
    }

    return rounds;
}
