class Cube {
    constructor(size = 200) {
        this.size = size;
        this.points = this.#generatePoints();
        this.faces = this.#generateFaces();

        this.light = normalize3d(new Point3D(-0.4, -0.6, 0.7));
    }

    #generatePoints() {
        const r = this.size / 2;
        return [
            new Point3D(-r, -r, -r),
            new Point3D(r, -r, -r),
            new Point3D(r, r, -r),
            new Point3D(-r, r, -r),
            new Point3D(-r, -r, r),
            new Point3D(r, -r, r),
            new Point3D(r, r, r),
            new Point3D(-r, r, r)
        ];
    }

    #generateFaces() {
        return [
            { indices: [4, 5, 6, 7], normal: new Point3D(0, 0, 1) },
            { indices: [1, 0, 3, 2], normal: new Point3D(0, 0, -1) },
            { indices: [5, 1, 2, 6], normal: new Point3D(1, 0, 0) },
            { indices: [0, 4, 7, 3], normal: new Point3D(-1, 0, 0) },
            { indices: [0, 1, 5, 4], normal: new Point3D(0, -1, 0) },
            { indices: [7, 6, 2, 3], normal: new Point3D(0, 1, 0) }
        ];
    }

    draw(ctx, viewport) {
        const rotated = this.points.map((p) => viewport.transform(p));

        for (const face of this.faces) {
            const normal = viewport.transform(face.normal);
            if (normal.z <= 0) {
                continue;
            }

            const brightness = Math.max(0, dot3d(normal, this.light));
            const value = Math.round(lerp(200, 245, brightness));
            const color = "rgb(" + value + "," + value + "," + value + ")";

            const poly = new Polygon(
                face.indices.map((i) => viewport.project(rotated[i]))
            );
            poly.draw(ctx, { fill: color, stroke: "#444", lineWidth: 2, join: "round" });
        }
    }
}