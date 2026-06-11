import { useEffect, useRef, useState } from "react";

export function useAddressAutocomplete({ isLoaded, onSelect }) {
    const inputRef = useRef(null);
    const autocompleteRef = useRef(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!isLoaded || !inputRef.current || ready) return;

        autocompleteRef.current = new window.google.maps.places.Autocomplete(
            inputRef.current,
            {
                componentRestrictions: { country: "mx" },
                fields: ["formatted_address", "geometry", "address_components"],
                types: ["geocode"],
                bounds: new window.google.maps.LatLngBounds(
                    new window.google.maps.LatLng(19.5, -90.5), // SW Yucatán
                    new window.google.maps.LatLng(21.7, -87.4) // NE Yucatán
                ),
                strictBounds: true,
            }
        );

        autocompleteRef.current.addListener("place_changed", () => {
            const place = autocompleteRef.current.getPlace();
            if (!place.geometry) return;

            const isYucatan = (place.address_components ?? []).some(
                (c) =>
                    c.types.includes("administrative_area_level_1") &&
                    c.long_name === "Yucatán"
            );

            if (!isYucatan) {
                inputRef.current.value = "";
                // dispara tu notificación aquí
                return;
            }

            onSelect({
                direccion: place.formatted_address,
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
                addressComponents: place.address_components ?? [],
            });
        });

        setReady(true);
    }, [isLoaded, inputRef.current]);

    return { inputRef };
}

// ── Helper: extrae componente por tipo ───────────────────────────────────
function getComp(components, ...types) {
    // Busca en el orden dado, pero retorna el primero que encuentre
    for (const type of types) {
        const match = components.find((c) => c.types.includes(type));
        if (match && match.long_name) return match.long_name;
    }
    return "";
}

// ── Helper para buscar en múltiples niveles jerárquicos ─────────────────
export function getMexicanAddressFields(addressComponents) {
    // Prioridades para México
    const colonia = getComp(addressComponents,
        "sublocality_level_1",
        "neighborhood",
        "sublocality",
        "sublocality_level_2"
    );

    const localidad = getComp(addressComponents,
        "locality",
        "sublocality_level_1"
    );

    const municipio = getComp(addressComponents,
        "administrative_area_level_2",
        "locality"
    );

    const estado = getComp(addressComponents,
        "administrative_area_level_1"
    );

    const codigo_postal = getComp(addressComponents,
        "postal_code"
    );

    const calle = getComp(addressComponents,
        "route"
    );

    return { calle, colonia, localidad, municipio, estado, codigo_postal };
}

// ── Geocoder mejorado con retry y timeout ────────────────────────────────
export function geocodeFallback(lat, lng, onResult) {
    if (!window.google?.maps?.Geocoder) {
        console.warn("Geocoder no disponible");
        return;
    }

    const geocoder = new window.google.maps.Geocoder();

    // Intentar con más opciones de ubicación
    const locations = [
        { location: { lat, lng } },  // Exacto
        { location: { lat: lat + 0.0001, lng: lng + 0.0001 } }, // Ligero offset
    ];

    let attempts = 0;

    function tryGeocode() {
        if (attempts >= locations.length) return;

        geocoder.geocode(locations[attempts], (results, status) => {
            if (status === "OK" && results?.length) {
                const found = { colonia: "", localidad: "", municipio: "", estado: "", codigo_postal: "", calle: "" };

                // Buscar en todos los resultados
                for (const result of results) {
                    const components = result.address_components;

                    if (!found.calle) found.calle = getComp(components, "route");
                    if (!found.colonia) {
                        found.colonia = getComp(components,
                            "sublocality_level_1",
                            "neighborhood",
                            "sublocality"
                        );
                    }
                    if (!found.localidad) {
                        found.localidad = getComp(components,
                            "locality",
                            "sublocality_level_1"
                        );
                    }
                    if (!found.municipio) {
                        found.municipio = getComp(components,
                            "administrative_area_level_2",
                            "locality"
                        );
                    }
                    if (!found.estado) {
                        found.estado = getComp(components,
                            "administrative_area_level_1"
                        );
                    }
                    if (!found.codigo_postal) {
                        found.codigo_postal = getComp(components,
                            "postal_code"
                        );
                    }

                    // Si ya tenemos todo, salir
                    if (Object.values(found).every(Boolean)) break;
                }

                onResult(found);
            } else {
                attempts++;
                tryGeocode();
            }
        });
    }

    tryGeocode();
}
