// components/shared/validaciones.js
// Reglas de validación reutilizables entre los 3 formularios

import dayjs from 'dayjs'

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const PASSWORD_RULES = {
    minLength: 8,
    hasUppercase: /[A-Z]/,
    hasNumber: /[0-9]/,
}

// ─── Validadores individuales por campo ───────────────────────────────────────

export const validadores = {
    nombre_completo: (v) => {
        if (!v?.trim()) return '* El nombre completo es requerido'
        if (v.trim().length < 3) return '* El nombre debe tener al menos 3 caracteres'
        return ''
    },
    correo: (v) => {
        if (!v?.trim()) return '* El correo es requerido'
        if (!EMAIL_REGEX.test(v)) return '* Formato de correo inválido'
        return ''
    },
    telefono: (v) => {
        if (!v) return '* El teléfono es requerido'
        if (v.length !== 10) return '* El teléfono debe tener 10 dígitos'
        return ''
    },
    pais: (v) => {
        if (!v) return '* El país es requerido'
        return ''
    },
    estado: (v) => {
        if (!v) return '* El estado es requerido'
        return ''
    },
    fecha_nacimiento: (v) => {
        if (!v) return '* La fecha de nacimiento es requerida'
        const edad = dayjs().diff(dayjs(v), 'year')
        if (edad < 18) return '* Debes ser mayor de 18 años'
        if (edad > 120) return '* Fecha inválida'
        return ''
    },
    password: (v) => {
        if (!v) return '* La contraseña es requerida'
        if (v.length < PASSWORD_RULES.minLength)
            return `* Mínimo ${PASSWORD_RULES.minLength} caracteres`
        if (!PASSWORD_RULES.hasUppercase.test(v))
            return '* Debe contener al menos una mayúscula'
        if (!PASSWORD_RULES.hasNumber.test(v))
            return '* Debe contener al menos un número'
        return ''
    },
    confirmPassword: (v, password) => {
        if (!v) return '* Confirma tu contraseña'
        if (v !== password) return '* Las contraseñas no coinciden'
        return ''
    },
    // Valuador - documentos
    ine: (v) => (!v ? '* La INE es requerida' : ''),
    cedula: (v) => (!v ? '* La cédula profesional es requerida' : ''),
    constancia_fiscal: (v) => (!v ? '* La constancia de situación fiscal es requerida' : ''),
    comprobante_domicilio: (v) => (!v ? '* El comprobante de domicilio es requerido' : ''),
    // Proveedor
    categoria_principal: (v) => (!v ? '* Selecciona una categoría principal' : ''),
}

// ─── Helper: valida un objeto de campos y retorna los errores ─────────────────
// fields: { campo: valor } — si algún campo no tiene validador se omite silenciosamente

export function validarCampos(fields, extras = {}) {
    const errores = {}
    for (const [campo, valor] of Object.entries(fields)) {
        const fn = validadores[campo]
        if (!fn) continue
        const error = campo === 'confirmPassword'
            ? fn(valor, extras.password)
            : fn(valor)
        if (error) errores[campo] = error
    }
    return errores
}