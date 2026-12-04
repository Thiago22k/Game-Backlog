import { invoke } from "@tauri-apps/api/core";

const STORAGE_KEY = "stackd_local_executables_v1";

function isTauriRuntime() {
    return typeof window !== "undefined" && Boolean(window.__TAURI_INTERNALS__);
}

function readMap() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function persistToDisk(map) {
    if (!isTauriRuntime()) return;
    invoke("save_linked_executables", { payload: JSON.stringify(map) }).catch(() => {
        // Silencioso fuera de Tauri o si falla escritura
    });
}

function writeMap(map) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Silencioso
    }
    persistToDisk(map);
}

/**
 * Sincroniza el mapa entre localStorage y AppData/linked_executables.json.
 * Si se instaló una nueva build y localStorage está vacío, restaura desde disco.
 */
export async function hydrateLinkedExecutables() {
    if (!isTauriRuntime()) return readMap();

    try {
        const rawDisk = await invoke("load_linked_executables");
        const diskMap = rawDisk ? JSON.parse(rawDisk) : {};
        const localMap = readMap();

        const merged = { ...diskMap, ...localMap };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        if (Object.keys(merged).length !== Object.keys(diskMap).length) {
            persistToDisk(merged);
        }

        window.dispatchEvent(new Event("stackd:executables-hydrated"));
        return merged;
    } catch {
        return readMap();
    }
}

export function getLinkedExecutable(igdbGameId) {
    if (!igdbGameId) return null;
    const map = readMap();
    return map[String(igdbGameId)] || null;
}

export function setLinkedExecutable(igdbGameId, data) {
    if (!igdbGameId) return;
    const map = readMap();
    map[String(igdbGameId)] = {
        ...data,
        linkedAt: new Date().toISOString(),
    };
    writeMap(map);
}

export function removeLinkedExecutable(igdbGameId) {
    if (!igdbGameId) return;
    const map = readMap();
    delete map[String(igdbGameId)];
    writeMap(map);
}

export function getAllLinkedExecutables() {
    return readMap();
}