class Viewport {
    constructor(canvas, zoom = 1) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.zoom = zoom;
        this.center = new Point(canvas.width / 2, canvas.height / 2);
        this.cameraDistance = 800;
        this.focal = 800;
        this.basis = [
            new Point3D(1, 0, 0),
            new Point3D(0, 1, 0),
            new Point3D(0, 0, 1)
        ].map((p) => rotateX(rotateY(p, 0.7), -0.5));

        this.drag = {
            active: false
        };

        this.#addEventListeners();
    }

    reset() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    getState() {
        return {
            basis: this.basis.map((p) => [p.x, p.y, p.z]),
            zoom: this.zoom
        };
    }

    setState(state) {
        this.basis = state.basis.map((p) => new Point3D(p[0], p[1], p[2]));
        this.zoom = Math.max(0.5, Math.min(3, state.zoom));
        this.#orthonormalize();
    }

    transform(point) {
        const [bx, by, bz] = this.basis;
        return add3d(
            add3d(scale3d(bx, point.x), scale3d(by, point.y)),
            scale3d(bz, point.z)
        );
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
        this.canvas.addEventListener("pointerdown", this.#handleMouseDown.bind(this));
        this.canvas.addEventListener("pointermove", this.#handleMouseMove.bind(this));
        this.canvas.addEventListener("pointerup", this.#handleMouseUp.bind(this));
        this.canvas.addEventListener("pointercancel", this.#handleMouseUp.bind(this));
    }

    #handleMouseDown(evt) {
        if (this.drag.active) {
            return;
        }
        if (evt.pointerType == "mouse" && evt.button != 0) {
            return;
        }
        this.drag.active = true;
        this.drag.id = evt.pointerId;
        this.drag.x = evt.clientX;
        this.drag.y = evt.clientY;
        this.canvas.setPointerCapture(evt.pointerId);
    }

    #handleMouseMove(evt) {
        if (!this.drag.active || evt.pointerId != this.drag.id) {
            return;
        }
        const sensitivity = 0.01;
        const angleY = (evt.clientX - this.drag.x) * sensitivity;
        const angleX = -(evt.clientY - this.drag.y) * sensitivity;
        this.drag.x = evt.clientX;
        this.drag.y = evt.clientY;
        this.basis = this.basis.map((p) => rotateX(rotateY(p, angleY), angleX));
        this.#orthonormalize();
    }

    #orthonormalize() {
        const x = normalize3d(this.basis[0]);
        const z = normalize3d(cross3d(x, this.basis[1]));
        const y = cross3d(z, x);
        this.basis = [x, y, z];
    }

    #handleMouseUp(evt) {
        if (evt.pointerId != this.drag.id) {
            return;
        }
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
