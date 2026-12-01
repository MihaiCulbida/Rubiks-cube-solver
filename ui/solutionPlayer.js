class SolutionPlayer {
    constructor(cube, prevButton, nextButton, counter) {
        this.cube = cube;
        this.prevButton = prevButton;
        this.nextButton = nextButton;
        this.counter = counter;

        this.moves = null;
        this.index = 0;

        this.prevButton.addEventListener("click", () => this.previous());
        this.nextButton.addEventListener("click", () => this.next());
    }

    isActive() {
        return this.moves !== null;
    }

    serialize() {
        return this.moves ? { moves: this.moves, index: this.index } : null;
    }

    restore(data) {
        this.moves = data.moves;
        this.index = data.index;
        this.#updateButtons();
    }

    getCurrentMove() {
        if (!this.isActive()) {
            return "";
        }
        return this.moves[this.index];
    }

    load(moves) {
        this.moves = moves;
        this.index = 0;
        this.#updateButtons();
    }

    clear() {
        this.moves = null;
        this.index = 0;
    }

    next() {
        if (!this.isActive() || this.index >= this.moves.length) {
            return;
        }
        this.#play(this.moves[this.index], false);
        this.index++;
        this.#updateButtons();
    }

    previous() {
        if (!this.isActive() || this.index <= 0) {
            return;
        }
        this.index--;
        this.#play(this.moves[this.index], true);
        this.#updateButtons();
    }

    #play(move, inverse) {
        const prime = move.endsWith("'") != inverse;
        const name = prime ? move[0] + "'" : move[0];
        this.cube.move(name);
        if (move.endsWith("2")) {
            this.cube.move(name);
        }
    }

    #updateButtons() {
        this.prevButton.disabled = this.index == 0;
        this.nextButton.disabled = this.index == this.moves.length;
        this.counter.textContent = this.index + " / " + this.moves.length;
    }
}