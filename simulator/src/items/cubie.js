class Cubie {
    constructor(gx, gy, gz, size) {
        this.size = size;
        this.grid = new Point3D(gx, gy, gz);
        this.center = scale3d(this.grid, size);
        this.points = this.#generatePoints();
        this.faces = this.#generateFaces();
    }

    #generatePoints() {
        const r = this.size / 2;
        const c = this.center;
        return [
            new Point3D(c.x - r, c.y - r, c.z - r),
            new Point3D(c.x + r, c.y - r, c.z - r),
            new Point3D(c.x + r, c.y + r, c.z - r),
            new Point3D(c.x - r, c.y + r, c.z - r),
            new Point3D(c.x - r, c.y - r, c.z + r),
            new Point3D(c.x + r, c.y - r, c.z + r),
            new Point3D(c.x + r, c.y + r, c.z + r),
            new Point3D(c.x - r, c.y + r, c.z + r)
        ];
    }

    #generateFaces() {
        const white = { r: 245, g: 245, b: 245 };
        const yellow = { r: 255, g: 213, b: 0 };
        const red = { r: 183, g: 18, b: 52 };
        const orange = { r: 255, g: 88, b: 0 };
        const green = { r: 0, g: 155, b: 72 };
        const blue = { r: 0, g: 70, b: 173 };
        const inner = { r: 25, g: 25, b: 25 };
        const { x, y, z } = this.grid;

        return [
            { indices: [4, 5, 6, 7], normal: new Point3D(0, 0, 1), color: z == 1 ? green : inner },
            { indices: [1, 0, 3, 2], normal: new Point3D(0, 0, -1), color: z == -1 ? blue : inner },
            { indices: [5, 1, 2, 6], normal: new Point3D(1, 0, 0), color: x == 1 ? red : inner },
            { indices: [0, 4, 7, 3], normal: new Point3D(-1, 0, 0), color: x == -1 ? orange : inner },
            { indices: [0, 1, 5, 4], normal: new Point3D(0, -1, 0), color: y == -1 ? white : inner },
            { indices: [7, 6, 2, 3], normal: new Point3D(0, 1, 0), color: y == 1 ? yellow : inner }
        ];
    }

    isInLayer(axis, layer) {
        return this.grid[axis] == layer;
    }

    rotate(axis, angle) {
        this.points = this.points.map((p) => round3d(rotateAxis(p, axis, angle)));
        this.center = round3d(rotateAxis(this.center, axis, angle));
        this.grid = new Point3D(
            Math.round(this.center.x / this.size),
            Math.round(this.center.y / this.size),
            Math.round(this.center.z / this.size)
        );
        for (const face of this.faces) {
            face.normal = round3d(rotateAxis(face.normal, axis, angle));
        }
    }

    getFaces(transform) {
        const r = this.size / 2;
        return this.faces.map((face) => {
            const faceCenter = add3d(this.center, scale3d(face.normal, r));
            return {
                points: face.indices.map((i) => transform(this.points[i])),
                normal: transform(face.normal),
                center: transform(faceCenter),
                color: face.color
            };
        });
    }
}