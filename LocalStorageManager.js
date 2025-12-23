class LocalStorageManager {
    constructor(appName) {
        this.appName = appName;
    }

    saveState(state) {
        try {
            const serializedState = JSON.stringify(state);
            localStorage.setItem(this.appName, serializedState);
        } catch (e) {
            console.error("Error saving state to localStorage:", e);
        }
    }

    loadState() {
        try {
            const serializedState = localStorage.getItem(this.appName);
            if (serializedState === null) {
                return undefined;
            }
            return JSON.parse(serializedState);
        } catch (e) {
            console.error("Error loading state from localStorage:", e);
            return undefined;
        }
    }

    clearState() {
        try {
            localStorage.removeItem(this.appName);
        } catch (e) {
            console.error("Error clearing state from localStorage:", e);
        }
    }
}
