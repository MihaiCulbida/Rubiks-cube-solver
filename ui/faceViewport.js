class FaceViewport {
    static faces = [
        { ay: 0, ax: 0 },
        { ay: -Math.PI / 2, ax: 0 },
        { ay: Math.PI, ax: 0 },
        { ay: Math.PI / 2, ax: 0 },
        { ay: 0, ax: -Math.PI / 2 },
        { ay: 0, ax: Math.PI / 2 }
    ];

    constructor(canvas, zoom = 1.6) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.zoom = zoom;
        this.center = new Point(canvas.width / 2, canvas.height / 2);

        this.cameraDistance = 800;
        this.focal = 800;

        this.index = 0;
        this.angleX = 0;
        this.angleY = 0;
        this.startX = 0;
        this.startY = 0;
        this.targetX = 0;
        this.targetY = 0;

        this.duration = 50;
        this.progress = 1;
        this.staged = false;
        this.yFirst = true;
    }

    static #wrap(angle) {
        return Math.atan2(Math.sin(angle), Math.cos(angle));
    }

    show(index) {
        const last = FaceViewport.faces.length - 1;
        const forward = index > this.index;
        this.index = Math.max(0, Math.min(last, index));
        const face = FaceViewport.faces[this.index];
        this.startX = this.angleX;
        this.startY = this.angleY;
        this.targetX = this.angleX + FaceViewport.#wrap(face.ax - this.angleX);
        this.targetY = this.angleY + FaceViewport.#wrap(face.ay - this.angleY);
        this.staged = Math.abs(this.targetX - this.startX) > 0.001 &&
            Math.abs(this.targetY - this.startY) > 0.001;
        this.yFirst = forward;
        this.progress = 0;
    }

    jump(index) {
        this.show(index);
        this.angleX = this.targetX;
        this.angleY = this.targetY;
        this.progress = 1;
    }

    isFirst() {
        return this.index == 0;
    }

    isLast() {
        return this.index == FaceViewport.faces.length - 1;
    }

    next() {
        this.show(this.index + 1);
    }

    previous() {
        this.show(this.index - 1);
    }

    update() {
        if (this.progress >= 1) {
            return;
        }
        this.progress = Math.min(1, this.progress + 1 / this.duration);
        const ease = (t) => t * t * (3 - 2 * t);
        let tx = ease(this.progress);
        let ty = tx;
        if (this.staged) {
            const first = ease(Math.min(1, this.progress * 2));
            const second = ease(Math.max(0, this.progress * 2 - 1));
            tx = this.yFirst ? second : first;
            ty = this.yFirst ? first : second;
        }
        this.angleX = lerp(this.startX, this.targetX, tx);
        this.angleY = lerp(this.startY, this.targetY, ty);
    }

    reset() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    transform(point) {
        return rotateX(rotateY(point, this.angleY), this.angleX);
    }

    getCameraPosition() {
        return new Point3D(0, 0, this.cameraDistance);
    }

    project(point) {
        const scaler = (this.focal * this.zoom) / (this.cameraDistance - point.z);
        return new Point(
            this.center.x + point.x * scaler,
            this.center.y + point.y * scaler
        );
    }
}