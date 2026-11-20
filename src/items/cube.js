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
        const white = { r: 245, g: 245, b: 245 };
        const yellow = { r: 255, g: 213, b: 0 };
        const red = { r: 183, g: 18, b: 52 };
        const orange = { r: 255, g: 88, b: 0 };
        const green = { r: 0, g: 155, b: 72 };
        const blue = { r: 0, g: 70, b: 173 };

        return [
            { indices: [4, 5, 6, 7], normal: new Point3D(0, 0, 1), color: green },
            { indices: [1, 0, 3, 2], normal: new Point3D(0, 0, -1), color: blue },
            { indices: [5, 1, 2, 6], normal: new Point3D(1, 0, 0), color: red },
            { indices: [0, 4, 7, 3], normal: new Point3D(-1, 0, 0), color: orange },
            { indices: [0, 1, 5, 4], normal: new Point3D(0, -1, 0), color: white },
            { indices: [7, 6, 2, 3], normal: new Point3D(0, 1, 0), color: yellow }
        ];
    }

    #drawLine(ctx, viewport, p1, p2) {
        const q1 = viewport.project(p1);
        const q2 = viewport.project(p2);
        ctx.beginPath();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2;
        ctx.moveTo(q1.x, q1.y);
        ctx.lineTo(q2.x, q2.y);
        ctx.stroke();
    }

    draw(ctx, viewport) {
        const rotated = this.points.map((p) => viewport.transform(p));
        const camera = viewport.getCameraPosition();

        for (const face of this.faces) {
            const normal = viewport.transform(face.normal);

            const faceCenter = scale3d(normal, this.size / 2);
            const toCamera = subtract3d(camera, faceCenter);
            if (dot3d(normal, toCamera) <= 0) {
                continue;
            }

            const brightness = Math.max(0, dot3d(normal, this.light));
            const shade = lerp(0.75, 1, brightness);
            const color = "rgb(" +
                Math.round(face.color.r * shade) + "," +
                Math.round(face.color.g * shade) + "," +
                Math.round(face.color.b * shade) + ")";

            const poly = new Polygon(
                face.indices.map((i) => viewport.project(rotated[i]))
            );
            poly.draw(ctx, { fill: color, stroke: "#000", lineWidth: 2, join: "round" });

            const [a, b, c, d] = face.indices.map((i) => rotated[i]);
            for (let i = 1; i < 3; i++) {
                const t = i / 3;
                this.#drawLine(ctx, viewport, lerp3d(a, d, t), lerp3d(b, c, t));
                this.#drawLine(ctx, viewport, lerp3d(a, b, t), lerp3d(d, c, t));
            }
        }
    }
}