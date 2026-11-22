function lerp(a, b, t) {
    return a + (b - a) * t;
}

function lerp3d(A, B, t) {
    return new Point3D(lerp(A.x, B.x, t), lerp(A.y, B.y, t), lerp(A.z, B.z, t));
}

function dot3d(p1, p2) {
    return p1.x * p2.x + p1.y * p2.y + p1.z * p2.z;
}

function cross3d(p1, p2) {
    return new Point3D(
        p1.y * p2.z - p1.z * p2.y,
        p1.z * p2.x - p1.x * p2.z,
        p1.x * p2.y - p1.y * p2.x
    );
}

function add3d(p1, p2) {
    return new Point3D(p1.x + p2.x, p1.y + p2.y, p1.z + p2.z);
}

function subtract3d(p1, p2) {
    return new Point3D(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);
}

function scale3d(p, scaler) {
    return new Point3D(p.x * scaler, p.y * scaler, p.z * scaler);
}

function round3d(p) {
    return new Point3D(Math.round(p.x), Math.round(p.y), Math.round(p.z));
}

function magnitude3d(p) {
    return Math.hypot(p.x, p.y, p.z);
}

function normalize3d(p) {
    const m = magnitude3d(p);
    return new Point3D(p.x / m, p.y / m, p.z / m);
}

function rotateX(p, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return new Point3D(
        p.x,
        p.y * cos - p.z * sin,
        p.y * sin + p.z * cos
    );
}

function rotateY(p, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return new Point3D(
        p.x * cos + p.z * sin,
        p.y,
        -p.x * sin + p.z * cos
    );
}

function rotateZ(p, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return new Point3D(
        p.x * cos - p.y * sin,
        p.x * sin + p.y * cos,
        p.z
    );
}

function rotateAxis(p, axis, angle) {
    if (axis == "x") {
        return rotateX(p, angle);
    }
    if (axis == "y") {
        return rotateY(p, angle);
    }
    return rotateZ(p, angle);
}