class CubeState {
    static moves = {
        R: { axis: "x", layer: 1, dir: 1 },
        L: { axis: "x", layer: -1, dir: -1 },
        U: { axis: "y", layer: -1, dir: -1 },
        D: { axis: "y", layer: 1, dir: 1 },
        F: { axis: "z", layer: 1, dir: 1 },
        B: { axis: "z", layer: -1, dir: -1 },
        M: { axis: "x", layer: 0, dir: -1 },
        E: { axis: "y", layer: 0, dir: 1 },
        S: { axis: "z", layer: 0, dir: 1 }
    };

    constructor(stickers = []) {
        this.stickers = stickers;
    }

    static solved() {
        const faces = [
            { normal: new Point3D(0, -1, 0), color: "W" },
            { normal: new Point3D(0, 1, 0), color: "Y" },
            { normal: new Point3D(0, 0, 1), color: "G" },
            { normal: new Point3D(0, 0, -1), color: "B" },
            { normal: new Point3D(1, 0, 0), color: "R" },
            { normal: new Point3D(-1, 0, 0), color: "O" }
        ];

        const stickers = [];
        for (const face of faces) {
            for (let x = -1; x <= 1; x++) {
                for (let y = -1; y <= 1; y++) {
                    for (let z = -1; z <= 1; z++) {
                        const position = new Point3D(x, y, z);
                        if (dot3d(position, face.normal) == 1) {
                            stickers.push({
                                position,
                                normal: face.normal,
                                color: face.color
                            });
                        }
                    }
                }
            }
        }
        return new CubeState(stickers);
    }

    static fromCube(cube) {
        const letters = {
            "245,245,245": "W",
            "255,213,0": "Y",
            "0,155,72": "G",
            "0,70,173": "B",
            "183,18,52": "R",
            "255,88,0": "O"
        };

        const stickers = [];
        for (const cubie of cube.cubies) {
            for (const face of cubie.faces) {
                const { r, g, b } = face.color;
                const color = letters[r + "," + g + "," + b];
                if (!color) {
                    continue;
                }
                stickers.push({
                    position: new Point3D(cubie.grid.x, cubie.grid.y, cubie.grid.z),
                    normal: new Point3D(face.normal.x, face.normal.y, face.normal.z),
                    color
                });
            }
        }
        return new CubeState(stickers);
    }

    static #key(position, normal) {
        return position.x + "," + position.y + "," + position.z + "|" +
            normal.x + "," + normal.y + "," + normal.z;
    }

    clone() {
        return new CubeState([...this.stickers]);
    }

    apply(name) {
        const base = CubeState.moves[name[0]];
        if (!base) {
            return this;
        }
        const dir = name.endsWith("'") ? -base.dir : base.dir;
        const turns = name.endsWith("2") ? 2 : 1;
        const angle = dir * Math.PI / 2;

        for (let i = 0; i < turns; i++) {
            this.stickers = this.stickers.map((s) => {
                if (s.position[base.axis] != base.layer) {
                    return s;
                }
                return {
                    position: round3d(rotateAxis(s.position, base.axis, angle)),
                    normal: round3d(rotateAxis(s.normal, base.axis, angle)),
                    color: s.color
                };
            });
        }
        return this;
    }

    applyAll(sequence) {
        const moves = typeof sequence == "string"
            ? sequence.trim().split(/\s+/)
            : sequence;
        for (const move of moves) {
            this.apply(move);
        }
        return this;
    }

    getColor(position, normal) {
        const sticker = this.stickers.find((s) =>
            s.position.equals(position) && s.normal.equals(normal)
        );
        return sticker ? sticker.color : null;
    }

    isSolved() {
        const colors = new Map();
        for (const s of this.stickers) {
            const key = s.normal.x + "," + s.normal.y + "," + s.normal.z;
            if (colors.has(key) && colors.get(key) != s.color) {
                return false;
            }
            colors.set(key, s.color);
        }
        return true;
    }

    equals(other) {
        if (this.stickers.length != other.stickers.length) {
            return false;
        }
        const map = new Map();
        for (const s of other.stickers) {
            map.set(CubeState.#key(s.position, s.normal), s.color);
        }
        return this.stickers.every((s) =>
            map.get(CubeState.#key(s.position, s.normal)) == s.color
        );
    }
}