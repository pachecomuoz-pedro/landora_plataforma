import { useState, useCallback } from "react";

export function useStepValidation(rules) {
    const [errors, setErrors] = useState({});

    // rules = { nombre_terreno: (val) => !val?.trim() ? "Nombre de Terreno requerido*" : "" }
    const validate = useCallback((formData) => {
        const newErrors = {};
        for (const [field, ruleFn] of Object.entries(rules)) {
            const msg = ruleFn(formData[field], formData);
            if (msg) newErrors[field] = msg;
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0; // true = válido
    }, []);

    const clearError = useCallback((field) => {
        setErrors((prev) => ({ ...prev, [field]: "" }));
    }, []);

    return { errors, validate, clearError };
}