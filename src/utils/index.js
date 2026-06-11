import dayjs from "dayjs";
import JSZip from "jszip";

dayjs.locale('es')

export function getInitials(nombreCompleto) {
    if (!nombreCompleto) return "";
    const partes = nombreCompleto.trim().split(" ");
    // Tomamos las dos primeras palabras
    const iniciales = partes.slice(0, 2).map(p => p[0].toUpperCase());
    return iniciales.join("");
}

export function getFullDateFormat(fecha) {
    const day = dayjs(fecha).format('DD')
    const month = dayjs(fecha).format('MMMM')
    const year = dayjs(fecha).format('YYYY')

    return `${day} de ${month} del ${year}`
}

export function formatPhoneNumber(numero) {
    // Elimina cualquier carácter que no sea dígito
    const digits = numero.replace(/\D/g, '')

    // Aplica el formato si tiene al menos 10 dígitos
    if (digits.length !== 10) {
        throw new Error('El número debe tener exactamente 10 dígitos')
    }

    // Usa substring para armar el formato
    const formatted = `${digits.substring(0, 3)}-${digits.substring(3, 6)}-${digits.substring(6, 8)}-${digits.substring(8, 10)}`

    return formatted
}

export function parseCoords(val){
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
};

export async function parseKMZorKML(file) {
    let kmlText;

    if (file.name.endsWith(".kmz")) {
        const zip = await JSZip.loadAsync(file);
        const kmlFile = Object.values(zip.files).find(f => f.name.endsWith(".kml"));
        if (!kmlFile) throw new Error("No se encontró archivo KML dentro del KMZ");
        kmlText = await kmlFile.async("text");
    } else {
        kmlText = await file.text();
    }

    const parser = new DOMParser();
    const kml = parser.parseFromString(kmlText, "text/xml");

    const coordsEl = kml.querySelector("Polygon coordinates, coordinates");
    if (!coordsEl) throw new Error("No se encontraron coordenadas en el archivo");

    const raw = coordsEl.textContent.trim();
    const points = raw.split(/\s+/)
        .map(pair => {
            const parts = pair.split(",").map(Number);
            const [lng, lat] = parts;
            return { lat, lng };
        })
        .filter(p => 
            typeof p.lat === "number" && isFinite(p.lat) &&   // ← isFinite en lugar de solo !isNaN
            typeof p.lng === "number" && isFinite(p.lng)
        );

    // Eliminar punto de cierre duplicado (KML cierra el polígono repitiendo el primer punto)
    if (points.length > 1) {
        const first = points[0];
        const last = points[points.length - 1];
        if (Math.abs(first.lat - last.lat) < 1e-9 && Math.abs(first.lng - last.lng) < 1e-9) {
            points.pop();
        }
    }

    return points;
}

// ─── Coordenadas: KML usa "lng,lat,alt" ──────────────────────────────────────
function parseCoordString(raw) {
    return raw
        .trim()
        .split(/\s+/)
        .map((token) => {
            const parts = token.split(",").map(Number);
            if (parts.length < 2 || parts.some(isNaN)) return null;
            const [lng, lat] = parts; // KML: lon primero
            return { lat, lng };
        })
        .filter(Boolean);
}

// ─── Obtener texto de un tag ──────────────────────────────────────────────────
function getTagText(el, tag) {
    const node = el.getElementsByTagName(tag)[0];
    return node ? node.textContent : null;
}

// ─── Parsear un elemento <Placemark> ─────────────────────────────────────────
function parsePlacemark(placemark) {
    const allPoints = [];

    // 1. Polygon → outerBoundaryIs → LinearRing → coordinates
    const polygons = placemark.getElementsByTagName("Polygon");
    for (const polygon of polygons) {
        const outer = polygon.getElementsByTagName("outerBoundaryIs")[0];
        const ring = outer
            ? outer.getElementsByTagName("LinearRing")[0]
            : polygon.getElementsByTagName("LinearRing")[0];
        if (ring) {
            const coordText = getTagText(ring, "coordinates");
            if (coordText) allPoints.push(...parseCoordString(coordText));
        }
    }

    // 2. LineString → coordinates  (curvas AutoCAD, polilíneas densas)
    const lineStrings = placemark.getElementsByTagName("LineString");
    for (const ls of lineStrings) {
        const coordText = getTagText(ls, "coordinates");
        if (coordText) allPoints.push(...parseCoordString(coordText));
    }

    // 3. Point → coordinates (para marcadores sueltos — generalmente ignorar)
    // No los agregamos para no contaminar el polígono.

    // 4. gx:Track → gx:coord  (formato "lng lat alt" separados por espacio)
    const tracks = placemark.getElementsByTagName("gx:Track");
    for (const track of tracks) {
        const coords = track.getElementsByTagName("gx:coord");
        for (const c of coords) {
            const parts = c.textContent.trim().split(/\s+/).map(Number);
            if (parts.length >= 2 && !parts.some(isNaN)) {
                allPoints.push({ lat: parts[1], lng: parts[0] });
            }
        }
    }

    return allPoints;
}

// ─── Función principal ────────────────────────────────────────────────────────
export async function parseKMZtoPoints(file) {
    let kmlText;

    if (file.name.toLowerCase().endsWith(".kmz")) {
        // KMZ = ZIP con un doc.kml adentro
        const zip = await JSZip.loadAsync(file);
        // Buscar el primer .kml dentro del ZIP
        const kmlEntry = Object.values(zip.files).find(
            (f) => f.name.toLowerCase().endsWith(".kml")
        );
        if (!kmlEntry) throw new Error("No se encontró un archivo .kml dentro del KMZ");
        kmlText = await kmlEntry.async("text");
    } else {
        // .kml plano
        kmlText = await file.text();
    }

    const parser = new DOMParser();
    const kml = parser.parseFromString(kmlText, "application/xml");

    // Verificar errores de parseo
    const parseError = kml.getElementsByTagName("parsererror");
    if (parseError.length > 0) {
        throw new Error("El archivo KML/KMZ no es válido o está corrupto");
    }

    const allPoints = [];

    // Recorrer todos los Placemarks
    const placemarks = kml.getElementsByTagName("Placemark");
    for (const pm of placemarks) {
        const pts = parsePlacemark(pm);
        allPoints.push(...pts);
    }

    if (allPoints.length === 0) {
        throw new Error(
            "No se encontraron coordenadas en el archivo. Verifique que el KMZ contenga un Polígono o una Línea."
        );
    }

    // Remover el último punto si duplica el primero (polígonos cerrados en KML)
    const first = allPoints[0];
    const last = allPoints[allPoints.length - 1];
    if (
        allPoints.length > 1 &&
        Math.abs(first.lat - last.lat) < 1e-9 &&
        Math.abs(first.lng - last.lng) < 1e-9
    ) {
        allPoints.pop();
    }

    return allPoints;
}

export function parseMonto(val) {
    if (val === null || val === undefined || val === 'null' || val === '0' || val === 0) return null;
    if (typeof val === 'string' && val.startsWith('$')) return val;
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Number(val));
}
