type Piece = string | number | Node | null | undefined | false;
/** A text, a node, or a list of them. `null`, `undefined` and `false` are skipped, so `condition && node` can be written. */
export type Content = Piece | Piece[];
