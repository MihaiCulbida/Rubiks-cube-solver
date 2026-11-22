class Point3D {
    constructor(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    equals(point) {
        return this.x === point.x && this.y === point.y && this.z === point.z;
    }
}