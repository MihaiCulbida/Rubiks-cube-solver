class CameraScanner {
    constructor(modal, canvas, video, captureButton, closeButton, onCapture) {
        this.modal = modal;
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d", { willReadFrequently: true });
        this.video = video;
        this.onCapture = onCapture;
        this.stream = null;
        this.error = "";
        this.colors = new Array(9).fill(null);

        captureButton.addEventListener("click", () => this.#capture());
        closeButton.addEventListener("click", () => this.close());
    }

    static classify(r, g, b) {
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        const s = max == 0 ? 0 : d / max;
        const v = max / 255;
        if (s < 0.25 && v > 0.45) {
            return "W";
        }
        let h = 0;
        if (d != 0) {
            if (max == r) {
                h = 60 * (((g - b) / d + 6) % 6);
            } else if (max == g) {
                h = 60 * ((b - r) / d + 2);
            } else {
                h = 60 * ((r - g) / d + 4);
            }
        }
        if (h < 12 || h >= 340) {
            return "R";
        }
        if (h < 38) {
            return "O";
        }
        if (h < 75) {
            return "Y";
        }
        if (h < 170) {
            return "G";
        }
        return "B";
    }

    isOpen() {
        return this.modal.style.display == "flex";
    }

    async open() {
        this.modal.style.display = "flex";
        this.error = "";
        this.colors.fill(null);
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment" },
                audio: false
            });
            this.video.srcObject = this.stream;
            await this.video.play();
        } catch (e) {
            this.error = "Camera not available.";
        }
    }

    close() {
        if (this.stream) {
            for (const track of this.stream.getTracks()) {
                track.stop();
            }
        }
        this.stream = null;
        this.video.srcObject = null;
        this.modal.style.display = "none";
    }

    #capture() {
        if (this.colors.some((c) => c === null)) {
            return;
        }
        const result = this.colors.slice();
        this.close();
        this.onCapture(result);
    }

    update() {
        const w = this.canvas.width;
        const h = this.canvas.height;
        this.ctx.clearRect(0, 0, w, h);

        if (this.video.readyState < 2) {
            this.ctx.fillStyle = "#fff";
            this.ctx.font = "20px sans-serif";
            this.ctx.textAlign = "center";
            this.ctx.fillText(this.error || "Starting camera...", w / 2, h / 2);
            return;
        }

        const vw = this.video.videoWidth;
        const vh = this.video.videoHeight;
        const side = Math.min(vw, vh);
        this.ctx.drawImage(this.video, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, w, h);

        const grid = w * 0.75;
        const x0 = (w - grid) / 2;
        const cell = grid / 3;
        const sample = cell * 0.4;

        for (let i = 0; i < 9; i++) {
            const x = x0 + (i % 3) * cell + (cell - sample) / 2;
            const y = x0 + Math.floor(i / 3) * cell + (cell - sample) / 2;
            const data = this.ctx.getImageData(x, y, sample, sample).data;
            let r = 0;
            let g = 0;
            let b = 0;
            const count = data.length / 4;
            for (let p = 0; p < data.length; p += 4) {
                r += data[p];
                g += data[p + 1];
                b += data[p + 2];
            }
            this.colors[i] = CameraScanner.classify(r / count, g / count, b / count);
        }

        for (let i = 0; i < 9; i++) {
            const cx = x0 + (i % 3) * cell;
            const cy = x0 + Math.floor(i / 3) * cell;
            const c = ColorEditor.colors[this.colors[i]];
            const swatch = cell * 0.3;
            this.ctx.strokeStyle = "#fff";
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(cx, cy, cell, cell);
            this.ctx.fillStyle = "rgb(" + c.r + "," + c.g + "," + c.b + ")";
            this.ctx.fillRect(cx + (cell - swatch) / 2, cy + (cell - swatch) / 2, swatch, swatch);
            this.ctx.strokeStyle = "#000";
            this.ctx.strokeRect(cx + (cell - swatch) / 2, cy + (cell - swatch) / 2, swatch, swatch);
        }
    }
}