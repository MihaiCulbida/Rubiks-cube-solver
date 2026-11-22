class Cube {
    constructor(cubieSize = 70) {
        this.cubieSize = cubieSize;
        this.cubies = this.#generateCubies();
        this.light = normalize3d(new Point3D(-0.4, -0.6, 0.7));

        this.moves = {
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

        this.queue = [];
        this.current = null;
        this.turnSpeed = Math.PI / 2 / 15;
    }

    #generateCubies() {
        const cubies = [];
        for (let x = -1; x <= 1; x++) {
            for (let y = -1; y <= 1; y++) {
                for (let z = -1; z <= 1; z++) {
                    cubies.push(new Cubie(x, y, z, this.cubieSize));
                }
            }
        }
        return cubies;
    }

    move(name) {
        const base = this.moves[name[0]];
        if (!base) {
            return;
        }
        const prime = name.endsWith("'");
        this.queue.push({
            axis: base.axis,
            layer: base.layer,
            dir: prime ? -base.dir : base.dir,
            angle: 0
        });
    }

    scramble(count = 20) {
        const faces = ["L", "R", "U", "D", "F", "B"];
        let last = null;
        for (let i = 0; i < count; i++) {
            let face;
            do {
                face = faces[Math.floor(Math.random() * faces.length)];
            } while (face == last);
            last = face;
            this.move(Math.random() < 0.5 ? face : face + "'");
        }
    }    

    update() {
        if (!this.current && this.queue.length > 0) {
            this.current = this.queue.shift();
        }
        if (!this.current) {
            return;
        }

        const speed = this.queue.length > 0 ? this.turnSpeed * 3 : this.turnSpeed;
        this.current.angle += speed;
        if (this.current.angle >= Math.PI / 2 - 0.0001) {
            const { axis, layer, dir } = this.current;
            for (const cubie of this.cubies) {
                if (cubie.isInLayer(axis, layer)) {
                    cubie.rotate(axis, dir * Math.PI / 2);
                }
            }
            this.current = null;
        }
    }

    #applyTurn(cubie, point) {
        if (this.current && cubie.isInLayer(this.current.axis, this.current.layer)) {
            return rotateAxis(point, this.current.axis, this.current.dir * this.current.angle);
        }
        return point;
    }

    draw(ctx, viewport) {
        const camera = viewport.getCameraPosition();
        const faces = [];

        for (const cubie of this.cubies) {
            const transform = (p) => viewport.transform(this.#applyTurn(cubie, p));
            for (const face of cubie.getFaces(transform)) {
                const toCamera = subtract3d(camera, face.center);
                if (dot3d(face.normal, toCamera) <= 0) {
                    continue;
                }
                face.depth = magnitude3d(toCamera);
                faces.push(face);
            }
        }

        faces.sort((a, b) => b.depth - a.depth);

        for (const face of faces) {
            const brightness = Math.max(0, dot3d(face.normal, this.light));
            const shade = lerp(0.75, 1, brightness);
            const color = "rgb(" +
                Math.round(face.color.r * shade) + "," +
                Math.round(face.color.g * shade) + "," +
                Math.round(face.color.b * shade) + ")";

            const poly = new Polygon(face.points.map((p) => viewport.project(p)));
            poly.draw(ctx, { fill: color, stroke: "#000", lineWidth: 2, join: "round" });
        }
    }
}