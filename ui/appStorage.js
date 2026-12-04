class AppStorage {
    static key = "rubik-solver-state";
    static version = 1;

    static load() {
        try {
            const raw = localStorage.getItem(AppStorage.key);
            if (!raw) {
                return null;
            }
            const data = JSON.parse(raw);
            if (!data || data.version != AppStorage.version) {
                return null;
            }
            return AppStorage.#clean(data);
        } catch (e) {
            return null;
        }
    }

    static save(data) {
        try {
            localStorage.setItem(
                AppStorage.key,
                JSON.stringify({ ...data, version: AppStorage.version })
            );
        } catch (e) {
        }
    }

    static #clean(data) {
        const clean = {};
        const isNumber = (n) => typeof n == "number" && Number.isFinite(n);

        if (data.cube && typeof data.cube == "object") {
            const values = Object.values(data.cube);
            const valid = values.every((v) =>
                typeof v == "string" && v.length == 1 && "WYROGB?".includes(v)
            );
            if (values.length == 54 && valid) {
                clean.cube = data.cube;
            }
        }

        const s = data.solution;
        if (clean.cube && s && Array.isArray(s.moves)
            && s.moves.every((m) => typeof m == "string" && /^[URFDLB][2']?$/.test(m))
            && Number.isInteger(s.index) && s.index >= 0 && s.index <= s.moves.length) {
            clean.solution = { moves: s.moves, index: s.index };
        }

        const e = data.editor;
        if (e && Number.isInteger(e.face) && e.face >= 0 && e.face <= 5
            && typeof e.color == "string" && e.color.length == 1 && "WYROGB".includes(e.color)) {
            clean.editor = { face: e.face, color: e.color, open: e.open === true };
        }

        const v = data.view;
        if (v && Array.isArray(v.basis) && v.basis.length == 3
            && v.basis.every((p) => Array.isArray(p) && p.length == 3 && p.every(isNumber))
            && isNumber(v.zoom)) {
            clean.view = { basis: v.basis, zoom: v.zoom };
        }

        const m = data.message;
        if (m && typeof m.text == "string" && m.text != "Solving...") {
            clean.message = { text: m.text, error: m.error === true };
        }

        const st = data.settings;
        if (st && typeof st.auto == "boolean" && isNumber(st.interval)
            && st.interval >= 1 && st.interval <= 30
            && [15, 30, 60].includes(st.frames) && typeof st.showMove == "boolean") {
            clean.settings = {
                auto: st.auto,
                interval: st.interval,
                frames: st.frames,
                showMove: st.showMove
            };
        }

        return clean;
    }
}