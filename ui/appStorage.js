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
            return data;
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
}