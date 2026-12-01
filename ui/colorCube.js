class ColorCube extends Cube {
    static gray = { r: 190, g: 190, b: 190 };

    constructor(cubieSize = 70) {
        super(cubieSize);
        this.clear();
    }
    
    clear() {
        this.queue = [];
        this.current = null;
        for (const cubie of this.cubies) {
            for (const face of cubie.faces) {
                if (dot3d(cubie.grid, face.normal) == 1) {
                    face.color = ColorCube.gray;
                }
            }
        }
    }

    isComplete() {
        return this.cubies.every((cubie) =>
            cubie.faces.every((face) =>
                dot3d(cubie.grid, face.normal) != 1 || face.color !== ColorCube.gray
            )
        );
    }

    pick(point, viewport) {
        const camera = viewport.getCameraPosition();
        const transform = (p) => viewport.transform(p);

        for (const cubie of this.cubies) {
            const faces = cubie.getFaces(transform);
            for (let i = 0; i < faces.length; i++) {
                if (dot3d(cubie.faces[i].normal, cubie.grid) != 1) {
                    continue;
                }
                const toCamera = subtract3d(camera, faces[i].center);
                if (dot3d(faces[i].normal, toCamera) <= 0) {
                    continue;
                }
                const polygon = faces[i].points.map((p) => viewport.project(p));
                if (this.#contains(polygon, point)) {
                    return cubie.faces[i];
                }
            }
        }
        return null;
    }

    paint(point, viewport, color) {
        const face = this.pick(point, viewport);
        if (face) {
            face.color = color;
        }
    }

    #contains(polygon, point) {
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const a = polygon[i];
            const b = polygon[j];
            const crosses = (a.y > point.y) != (b.y > point.y);
            if (crosses && point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) {
                inside = !inside;
            }
        }
        return inside;
    }

    static letterOf(color) {
        for (const letter of Object.keys(ColorEditor.colors)) {
            const c = ColorEditor.colors[letter];
            if (c.r == color.r && c.g == color.g && c.b == color.b) {
                return letter;
            }
        }
        return null;
    }

    serialize() {
        const stickers = {};
        for (const cubie of this.cubies) {
            for (const face of cubie.faces) {
                if (dot3d(cubie.grid, face.normal) != 1) {
                    continue;
                }
                const key = [
                    cubie.grid.x, cubie.grid.y, cubie.grid.z,
                    face.normal.x, face.normal.y, face.normal.z
                ].join(",");
                stickers[key] = ColorCube.letterOf(face.color) || "?";
            }
        }
        return stickers;
    }

    restore(stickers) {
        this.cubies = new Cube(this.cubieSize).cubies;
        this.queue = [];
        this.current = null;
        for (const cubie of this.cubies) {
            for (const face of cubie.faces) {
                if (dot3d(cubie.grid, face.normal) != 1) {
                    continue;
                }
                const key = [
                    cubie.grid.x, cubie.grid.y, cubie.grid.z,
                    face.normal.x, face.normal.y, face.normal.z
                ].join(",");
                const letter = stickers[key];
                face.color = ColorEditor.colors[letter] || ColorCube.gray;
            }
        }
    }
}