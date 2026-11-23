class Solver {
    static phase2Moves = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16];
    static maxLength = 30;
    static improveMs = 250;
    static #tables = null;

    static solve(state) {
        const cubie = CubieCube.fromState(state);
        if (!Solver.#tables) {
            Solver.#tables = Solver.#buildTables();
        }

        const solver = new Solver(Solver.#tables, cubie);
        const moves = solver.search();

        if (!state.clone().applyAll(moves).isSolved()) {
            throw new Error("The solution does not solve the cube.");
        }
        return moves;
    }

    static #simplify(names) {
        const result = [];
        for (const name of names) {
            const face = name[0];
            const turns = name.endsWith("2") ? 2 : name.endsWith("'") ? 3 : 1;
            const last = result[result.length - 1];
            if (last && last.face == face) {
                last.turns = (last.turns + turns) % 4;
                if (last.turns == 0) {
                    result.pop();
                }
            } else {
                result.push({ face, turns });
            }
        }
        return result.map(({ face, turns }) =>
            turns == 1 ? face : turns == 2 ? face + "2" : face + "'"
        );
    }

    static #moveTable(size, moveIds, decode, encode) {
        const moves = CubieCube.getMoves();
        const table = new Int32Array(size * moveIds.length);
        for (let i = 0; i < size; i++) {
            const cube = new CubieCube();
            decode(cube, i);
            for (let k = 0; k < moveIds.length; k++) {
                table[i * moveIds.length + k] = encode(cube.multiply(moves[moveIds[k]]));
            }
        }
        return table;
    }

    static #pruningTable(sizeA, sizeB, moveCount, moveA, moveB, startA, startB) {
        const total = sizeA * sizeB;
        const table = new Uint8Array(total).fill(255);
        table[startA * sizeB + startB] = 0;

        let filled = 1;
        for (let depth = 0; filled < total && depth < 40; depth++) {
            for (let index = 0; index < total; index++) {
                if (table[index] != depth) {
                    continue;
                }
                const a = Math.floor(index / sizeB);
                const b = index % sizeB;
                for (let m = 0; m < moveCount; m++) {
                    const next = moveA[a * moveCount + m] * sizeB + moveB[b * moveCount + m];
                    if (table[next] == 255) {
                        table[next] = depth + 1;
                        filled++;
                    }
                }
            }
        }
        return table;
    }

    static #buildTables() {
        const all = [];
        for (let i = 0; i < 18; i++) {
            all.push(i);
        }
        const second = Solver.phase2Moves;

        const twistMove = Solver.#moveTable(2187, all, (c, i) => c.setTwist(i), (c) => c.getTwist());
        const flipMove = Solver.#moveTable(2048, all, (c, i) => c.setFlip(i), (c) => c.getFlip());
        const sliceMove = Solver.#moveTable(495, all, (c, i) => c.setSlice(i), (c) => c.getSlice());

        const cornerMove = Solver.#moveTable(40320, second, (c, i) => c.setCornerPerm(i), (c) => c.getCornerPerm());
        const edgeMove = Solver.#moveTable(40320, second, (c, i) => c.setEdgePerm(i), (c) => c.getEdgePerm());
        const slicePermMove = Solver.#moveTable(24, second, (c, i) => c.setSlicePerm(i), (c) => c.getSlicePerm());

        const goalSlice = new CubieCube().getSlice();

        return {
            twistMove, flipMove, sliceMove,
            cornerMove, edgeMove, slicePermMove,
            twistSlice: Solver.#pruningTable(2187, 495, 18, twistMove, sliceMove, 0, goalSlice),
            flipSlice: Solver.#pruningTable(2048, 495, 18, flipMove, sliceMove, 0, goalSlice),
            cornerSlice: Solver.#pruningTable(40320, 24, 10, cornerMove, slicePermMove, 0, 0),
            edgeSlice: Solver.#pruningTable(40320, 24, 10, edgeMove, slicePermMove, 0, 0)
        };
    }

    constructor(tables, cubie) {
        this.tables = tables;
        this.cubie = cubie;
        this.path1 = [];
        this.path2 = [];
        this.best = null;
        this.deadline = Infinity;
        this.nodes = 0;
    }

    search() {
        const twist = this.cubie.getTwist();
        const flip = this.cubie.getFlip();
        const slice = this.cubie.getSlice();

        for (let depth = 0; depth <= 12; depth++) {
            if (this.best && depth >= this.best.length) {
                break;
            }
            this.path1 = [];
            if (this.#searchFirst(twist, flip, slice, depth, -1)) {
                break;
            }
        }

        if (!this.best) {
            throw new Error("No solution found.");
        }
        return this.best;
    }

    #searchFirst(twist, flip, slice, depthLeft, lastFace) {
        if ((++this.nodes & 8191) == 0 && Date.now() > this.deadline) {
            return true;
        }
        const t = this.tables;
        const h = Math.max(t.twistSlice[twist * 495 + slice], t.flipSlice[flip * 495 + slice]);
        if (h > depthLeft) {
            return false;
        }
        if (this.best && this.path1.length + h >= this.best.length) {
            return false;
        }
        if (depthLeft == 0) {
            return this.#startSecond();
        }

        for (let m = 0; m < 18; m++) {
            const face = Math.floor(m / 3);
            if (face == lastFace || lastFace - face == 3) {
                continue;
            }
            this.path1.push(m);
            const stop = this.#searchFirst(
                t.twistMove[twist * 18 + m],
                t.flipMove[flip * 18 + m],
                t.sliceMove[slice * 18 + m],
                depthLeft - 1,
                face
            );
            this.path1.pop();
            if (stop) {
                return true;
            }
        }
        return false;
    }

    #startSecond() {
        const moves = CubieCube.getMoves();
        let cube = this.cubie;
        for (const m of this.path1) {
            cube = cube.multiply(moves[m]);
        }

        const corner = cube.getCornerPerm();
        const edge = cube.getEdgePerm();
        const slicePerm = cube.getSlicePerm();

        const t = this.tables;
        const h = Math.max(t.cornerSlice[corner * 24 + slicePerm], t.edgeSlice[edge * 24 + slicePerm]);
        const limitTotal = this.best ? this.best.length - 1 : Solver.maxLength;
        const maxDepth = Math.min(18, limitTotal - this.path1.length);

        for (let limit = h; limit <= maxDepth; limit++) {
            this.path2 = [];
            if (this.#searchSecond(corner, edge, slicePerm, limit, -1)) {
                const names = Solver.#simplify(
                    [...this.path1, ...this.path2].map((m) => CubieCube.moveNames[m])
                );
                if (!this.best || names.length < this.best.length) {
                    this.best = names;
                    if (this.deadline == Infinity) {
                        this.deadline = Date.now() + Solver.improveMs;
                    }
                }
                break;
            }
        }
        return Date.now() > this.deadline;
    }

    #searchSecond(corner, edge, slicePerm, depthLeft, lastFace) {
        const t = this.tables;
        const h = Math.max(t.cornerSlice[corner * 24 + slicePerm], t.edgeSlice[edge * 24 + slicePerm]);
        if (h > depthLeft) {
            return false;
        }
        if (depthLeft == 0) {
            return true;
        }

        for (let k = 0; k < 10; k++) {
            const m = Solver.phase2Moves[k];
            const face = Math.floor(m / 3);
            if (face == lastFace || lastFace - face == 3) {
                continue;
            }
            this.path2.push(m);
            const found = this.#searchSecond(
                t.cornerMove[corner * 10 + k],
                t.edgeMove[edge * 10 + k],
                t.slicePermMove[slicePerm * 10 + k],
                depthLeft - 1,
                face
            );
            if (found) {
                return true;
            }
            this.path2.pop();
        }
        return false;
    }
}