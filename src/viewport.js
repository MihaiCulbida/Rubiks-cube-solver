class Viewport {
    constructor(canvas, zoom = 1) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.zoom = zoom;
        this.center = new Point(canvas.width / 2, canvas.height / 2);
        this.cameraDistance = 800;
        this.focal = 800;
        this.rotation = { x: -0.5, y: 0.7 };

        this.drag = {
            active: false
        };

        this.#addEventListeners();
    }

    reset() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    transform(point) {
        return rotateX(rotateY(point, this.rotation.y), this.rotation.x);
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

    #addEventListeners() {
        this.canvas.addEventListener("wheel", this.#handleMouseWheel.bind(this), { passive: false });
        this.canvas.addEventListener("mousedown", this.#handleMouseDown.bind(this));
        this.canvas.addEventListener("mousemove", this.#handleMouseMove.bind(this));
        this.canvas.addEventListener("mouseup", this.#handleMouseUp.bind(this));
        this.canvas.addEventListener("mouseleave", this.#handleMouseUp.bind(this));
    }

    #handleMouseDown(evt) {
        if (evt.button == 0) {
            this.drag.active = true;
        }
    }

    #handleMouseMove(evt) {
        if (this.drag.active) {
            const sensitivity = 0.01;
            this.rotation.y += evt.movementX * sensitivity;
            this.rotation.x -= evt.movementY * sensitivity;
            this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
        }
    }

    #handleMouseUp(evt) {
        this.drag.active = false;
    }

    #handleMouseWheel(evt) {
        evt.preventDefault();
        const dir = Math.sign(evt.deltaY);
        const step = 0.1;
        this.zoom -= dir * step;
        this.zoom = Math.max(0.5, Math.min(3, this.zoom));
    }
}