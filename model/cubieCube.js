class CubieCube {
    static cornerPositions = [
        new Point3D(1, -1, 1),
        new Point3D(-1, -1, 1),
        new Point3D(-1, -1, -1),
        new Point3D(1, -1, -1),
        new Point3D(1, 1, 1),
        new Point3D(-1, 1, 1),
        new Point3D(-1, 1, -1),
        new Point3D(1, 1, -1)
    ];

    static edgePositions = [
        new Point3D(1, -1, 0),
        new Point3D(0, -1, 1),
        new Point3D(-1, -1, 0),
        new Point3D(0, -1, -1),
        new Point3D(1, 1, 0),
        new Point3D(0, 1, 1),
        new Point3D(-1, 1, 0),
        new Point3D(0, 1, -1),
        new Point3D(1, 0, 1),
        new Point3D(-1, 0, 1),
        new Point3D(-1, 0, -1),
        new Point3D(1, 0, -1)
    ];

    static cornerNames = [
        "top-front-right", "top-front-left", "top-back-left", "top-back-right",
        "bottom-front-right", "bottom-front-left", "bottom-back-left", "bottom-back-right"
    ];

    static edgeNames = [
        "top-right", "top-front", "top-left", "top-back",
        "bottom-right", "bottom-front", "bottom-left", "bottom-back",
        "front-right", "front-left", "back-left", "back-right"
    ];

    static colorNames = {
        W: "white",
        Y: "yellow",
        R: "red",
        O: "orange",
        G: "green",
        B: "blue"
    };

    static moveNames = [
        "U", "U2", "U'", "R", "R2", "R'", "F", "F2", "F'",
        "D", "D2", "D'", "L", "L2", "L'", "B", "B2", "B'"
    ];

    static moveCache = null;
    static sliceMasks = [];
    static sliceIndex = new Int16Array(4096).fill(-1);

    static {
        for (let mask = 0; mask < 4096; mask++) {
            let bits = 0;
            for (let i = 0; i < 12; i++) {
                bits += (mask >> i) & 1;
            }
            if (bits == 4) {
                CubieCube.sliceIndex[mask] = CubieCube.sliceMasks.length;
                CubieCube.sliceMasks.push(mask);
            }
        }
    }

    constructor(
        cp = [0, 1, 2, 3, 4, 5, 6, 7],
        co = [0, 0, 0, 0, 0, 0, 0, 0],
        ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ) {
        this.cp = cp;
        this.co = co;
        this.ep = ep;
        this.eo = eo;
    }

    static getMoves() {
        if (!CubieCube.moveCache) {
            CubieCube.moveCache = CubieCube.moveNames.map((name) =>
                CubieCube.fromState(CubeState.solved().apply(name))
            );
        }
        return CubieCube.moveCache;
    }

    static #key(position, normal) {
        return position.x + "," + position.y + "," + position.z + "|" +
            normal.x + "," + normal.y + "," + normal.z;
    }

    static #normalKey(normal) {
        return normal.x + "," + normal.y + "," + normal.z;
    }

    static #normals(position) {
        const normals = [];
        if (position.x != 0) {
            normals.push(new Point3D(position.x, 0, 0));
        }
        if (position.y != 0) {
            normals.push(new Point3D(0, position.y, 0));
        }
        if (position.z != 0) {
            normals.push(new Point3D(0, 0, position.z));
        }
        return normals;
    }

    static #cornerFaces(position) {
        const ny = new Point3D(0, position.y, 0);
        const nx = new Point3D(position.x, 0, 0);
        const nz = new Point3D(0, 0, position.z);
        return position.x * position.y * position.z < 0 ? [ny, nx, nz] : [ny, nz, nx];
    }

    static #describe(colors) {
        return colors.map((c) => CubieCube.colorNames[c]).join(", ");
    }

    static #parity(values) {
        let inversions = 0;
        for (let i = 0; i < values.length; i++) {
            for (let j = i + 1; j < values.length; j++) {
                if (values[i] > values[j]) {
                    inversions++;
                }
            }
        }
        return inversions % 2;
    }

    static #rank(values) {
        const n = values.length;
        let rank = 0;
        for (let i = 0; i < n; i++) {
            let smaller = 0;
            for (let j = i + 1; j < n; j++) {
                if (values[j] < values[i]) {
                    smaller++;
                }
            }
            rank = rank * (n - i) + smaller;
        }
        return rank;
    }

    static #unrank(rank, n) {
        const digits = new Array(n);
        for (let i = n - 1; i >= 0; i--) {
            const base = n - i;
            digits[i] = rank % base;
            rank = Math.floor(rank / base);
        }
        const available = [];
        for (let i = 0; i < n; i++) {
            available.push(i);
        }
        return digits.map((d) => available.splice(d, 1)[0]);
    }

    static fromState(state) {
        const colorAt = new Map();
        for (const s of state.stickers) {
            colorAt.set(CubieCube.#key(s.position, s.normal), s.color);
        }
        if (colorAt.size != 54) {
            throw new CubeError("Color all 54 stickers before solving.");
        }

        const counts = {};
        for (const color of colorAt.values()) {
            counts[color] = (counts[color] || 0) + 1;
        }
        for (const letter of Object.keys(CubieCube.colorNames)) {
            const found = counts[letter] || 0;
            if (found != 9) {
                throw new CubeError(
                    "Each color must appear exactly 9 times, but there are " +
                    found + " " + CubieCube.colorNames[letter] + " stickers."
                );
            }
        }

        const faces = [
            new Point3D(0, -1, 0),
            new Point3D(0, 1, 0),
            new Point3D(0, 0, 1),
            new Point3D(0, 0, -1),
            new Point3D(1, 0, 0),
            new Point3D(-1, 0, 0)
        ];
        const faceColor = new Map();
        for (const normal of faces) {
            faceColor.set(
                CubieCube.#normalKey(normal),
                colorAt.get(CubieCube.#key(normal, normal))
            );
        }
        if (new Set(faceColor.values()).size != 6) {
            throw new CubeError("The 6 center stickers must all have different colors.");
        }

        const colorOfFace = (normal) => faceColor.get(CubieCube.#normalKey(normal));
        const setKey = (colors) => [...colors].sort().join("");

        const cornerHome = CubieCube.cornerPositions.map((p) =>
            CubieCube.#cornerFaces(p).map(colorOfFace)
        );
        const cornerIds = new Map(cornerHome.map((colors, id) => [setKey(colors), id]));

        const edgePrimary = CubieCube.edgePositions.map((p) =>
            colorOfFace(p.y != 0 ? new Point3D(0, p.y, 0) : new Point3D(0, 0, p.z))
        );
        const edgeIds = new Map(
            CubieCube.edgePositions.map((p, id) => [
                setKey(CubieCube.#normals(p).map(colorOfFace)),
                id
            ])
        );

        const cp = [];
        const co = [];
        const ep = [];
        const eo = [];
        const usedCorners = new Set();
        const usedEdges = new Set();

        for (let pos = 0; pos < 8; pos++) {
            const position = CubieCube.cornerPositions[pos];
            const colors = CubieCube.#cornerFaces(position).map((n) =>
                colorAt.get(CubieCube.#key(position, n))
            );
            const name = "The " + CubieCube.cornerNames[pos] + " corner";
            const list = "(" + CubieCube.#describe(colors) + ")";

            if (new Set(colors).size < 3) {
                throw new CubeError(name + " has a repeated color " + list + ".");
            }
            const id = cornerIds.get(setKey(colors));
            if (id === undefined) {
                throw new CubeError(name + " has colors that never meet on a real cube " + list + ".");
            }
            if (usedCorners.has(id)) {
                throw new CubeError(name + " is a duplicate, another corner has the same colors " + list + ".");
            }
            usedCorners.add(id);

            const ori = colors.indexOf(cornerHome[id][0]);
            for (let i = 0; i < 3; i++) {
                if (colors[(ori + i) % 3] != cornerHome[id][i]) {
                    throw new CubeError(name + " has its colors in the wrong order " + list + ", which is impossible on a real cube.");
                }
            }
            cp[pos] = id;
            co[pos] = ori;
        }

        for (let pos = 0; pos < 12; pos++) {
            const position = CubieCube.edgePositions[pos];
            const colors = CubieCube.#normals(position).map((n) =>
                colorAt.get(CubieCube.#key(position, n))
            );
            const name = "The " + CubieCube.edgeNames[pos] + " edge";
            const list = "(" + CubieCube.#describe(colors) + ")";

            if (colors[0] == colors[1]) {
                throw new CubeError(name + " has a repeated color " + list + ".");
            }
            const id = edgeIds.get(setKey(colors));
            if (id === undefined) {
                throw new CubeError(name + " has colors that never meet on a real cube " + list + ".");
            }
            if (usedEdges.has(id)) {
                throw new CubeError(name + " is a duplicate, another edge has the same colors " + list + ".");
            }
            usedEdges.add(id);

            const good = position.y != 0
                ? new Point3D(0, position.y, 0)
                : new Point3D(0, 0, position.z);
            ep[pos] = id;
            eo[pos] = colorAt.get(CubieCube.#key(position, good)) == edgePrimary[id] ? 0 : 1;
        }

        if (co.reduce((a, b) => a + b, 0) % 3 != 0) {
            throw new CubeError("One corner is twisted in place, which is impossible on a real cube. Check the corner colors.");
        }
        if (eo.reduce((a, b) => a + b, 0) % 2 != 0) {
            throw new CubeError("One edge is flipped in place, which is impossible on a real cube. Check the edge colors.");
        }
        if (CubieCube.#parity(cp) != CubieCube.#parity(ep)) {
            throw new CubeError("Two pieces are swapped, which is impossible on a real cube. Check the corner and edge colors.");
        }

        return new CubieCube(cp, co, ep, eo);
    }

    clone() {
        return new CubieCube([...this.cp], [...this.co], [...this.ep], [...this.eo]);
    }

    multiply(move) {
        const cp = [];
        const co = [];
        const ep = [];
        const eo = [];
        for (let i = 0; i < 8; i++) {
            cp[i] = this.cp[move.cp[i]];
            co[i] = (this.co[move.cp[i]] + move.co[i]) % 3;
        }
        for (let i = 0; i < 12; i++) {
            ep[i] = this.ep[move.ep[i]];
            eo[i] = (this.eo[move.ep[i]] + move.eo[i]) % 2;
        }
        return new CubieCube(cp, co, ep, eo);
    }

    getTwist() {
        let twist = 0;
        for (let i = 0; i < 7; i++) {
            twist = twist * 3 + this.co[i];
        }
        return twist;
    }

    setTwist(twist) {
        let sum = 0;
        for (let i = 6; i >= 0; i--) {
            this.co[i] = twist % 3;
            sum += this.co[i];
            twist = Math.floor(twist / 3);
        }
        this.co[7] = (3 - (sum % 3)) % 3;
    }

    getFlip() {
        let flip = 0;
        for (let i = 0; i < 11; i++) {
            flip = flip * 2 + this.eo[i];
        }
        return flip;
    }

    setFlip(flip) {
        let sum = 0;
        for (let i = 10; i >= 0; i--) {
            this.eo[i] = flip % 2;
            sum += this.eo[i];
            flip = Math.floor(flip / 2);
        }
        this.eo[11] = sum % 2;
    }

    getSlice() {
        let mask = 0;
        for (let pos = 0; pos < 12; pos++) {
            if (this.ep[pos] >= 8) {
                mask |= 1 << pos;
            }
        }
        return CubieCube.sliceIndex[mask];
    }

    setSlice(index) {
        const mask = CubieCube.sliceMasks[index];
        let slice = 8;
        let other = 0;
        for (let pos = 0; pos < 12; pos++) {
            this.ep[pos] = mask & (1 << pos) ? slice++ : other++;
        }
    }

    getCornerPerm() {
        return CubieCube.#rank(this.cp);
    }

    setCornerPerm(rank) {
        this.cp = CubieCube.#unrank(rank, 8);
    }

    getEdgePerm() {
        return CubieCube.#rank(this.ep.slice(0, 8));
    }

    setEdgePerm(rank) {
        const perm = CubieCube.#unrank(rank, 8);
        for (let i = 0; i < 8; i++) {
            this.ep[i] = perm[i];
        }
    }

    getSlicePerm() {
        return CubieCube.#rank(this.ep.slice(8).map((v) => v - 8));
    }

    setSlicePerm(rank) {
        const perm = CubieCube.#unrank(rank, 4);
        for (let i = 0; i < 4; i++) {
            this.ep[8 + i] = perm[i] + 8;
        }
    }
}