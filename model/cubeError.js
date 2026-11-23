class CubeError extends Error {
    constructor(message) {
        super(message);
        this.name = "CubeError";
    }
}