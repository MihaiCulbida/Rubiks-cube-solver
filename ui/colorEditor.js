class ColorEditor {
    static colors = {
        W: { r: 245, g: 245, b: 245 },
        Y: { r: 255, g: 213, b: 0 },
        R: { r: 183, g: 18, b: 52 },
        O: { r: 255, g: 88, b: 0 },
        G: { r: 0, g: 155, b: 72 },
        B: { r: 0, g: 70, b: 173 }
    };

    constructor(canvas, palette, cube, prevButton, nextButton) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.palette = palette;
        this.prevButton = prevButton;
        this.nextButton = nextButton;

        this.viewport = new FaceViewport(canvas);
        this.cube = cube;

        this.color = null;

        this.#setupPalette();
        this.#addEventListeners();
        this.#updateButtons();
        this.selectColor("W");
    }

    #setupPalette() {
        for (const button of this.palette.querySelectorAll("button[data-color]")) {
            const c = ColorEditor.colors[button.dataset.color];
            button.style.backgroundColor = "rgb(" + c.r + "," + c.g + "," + c.b + ")";
            button.addEventListener("click", () => this.selectColor(button.dataset.color));
        }
    }

    selectColor(letter) {
        this.letter = letter;
        this.color = ColorEditor.colors[letter];
        for (const button of this.palette.querySelectorAll("button[data-color]")) {
            button.classList.toggle("selected", button.dataset.color == letter);
        }
    }

    restart() {
        this.viewport.jump(0);
        this.#updateButtons();
        this.selectColor("W");
    }

    getState() {
        return { face: this.viewport.index, color: this.letter };
    }

    setState(state) {
        this.viewport.jump(state.face);
        this.#updateButtons();
        this.selectColor(state.color);
    }

    applyScan(letters) {
        if (this.viewport.progress < 1) {
            return;
        }
        const size = this.cube.cubieSize;
        const cell = this.viewport.project(new Point3D(size, 0, size * 1.5)).x - this.viewport.center.x;
        for (let i = 0; i < 9; i++) {
            const point = new Point(
                this.viewport.center.x + (i % 3 - 1) * cell,
                this.viewport.center.y + (Math.floor(i / 3) - 1) * cell
            );
            this.cube.paint(point, this.viewport, ColorEditor.colors[letters[i]]);
        }
    }

    #addEventListeners() {
        this.canvas.addEventListener("click", (evt) => {
            const rect = this.canvas.getBoundingClientRect();
            const point = new Point(
                (evt.clientX - rect.left) * this.canvas.width / rect.width,
                (evt.clientY - rect.top) * this.canvas.height / rect.height
            );
            this.cube.paint(point, this.viewport, this.color);
        });
        this.prevButton.addEventListener("click", () => {
            this.viewport.previous();
            this.#updateButtons();
        });
        this.nextButton.addEventListener("click", () => {
            this.viewport.next();
            this.#updateButtons();
        });
    }

    #updateButtons() {
        this.prevButton.disabled = this.viewport.isFirst();
        this.nextButton.disabled = this.viewport.isLast();
    }

    display() {
        this.viewport.update();
        this.viewport.reset();
        this.cube.draw(this.ctx, this.viewport);
    }
}