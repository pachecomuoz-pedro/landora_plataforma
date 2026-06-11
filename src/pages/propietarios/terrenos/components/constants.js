export const COLORS = {
	primary: "#2D6A4F",
	primaryLight: "#40916C",
	primaryDark: "#1B4332",
	accent: "#D4A373",
	accentLight: "#FAEDCD",
	bg: "#FAFAF5",
	surface: "#FFFFFF",
	textPrimary: "#1B4332",
	textSecondary: "#52796F",
	border: "#D8E2DC",
	success: "#40916C",
	error: "#E63946",
};

// Landora Design Tokens - consistent with existing app
export const LANDORA_COLORS = {
	// Primary
	darkGreen: '#1B4332',
	green: '#2D6A4F',
	lightGreen: '#40916C',

	// Background
	cream: '#F5F0E8',
	warmWhite: '#FEFCF6',
	cardBg: '#FFFFFF',

	// Accent
	gold: '#D4A017',
	amber: '#E8A923',
	lightGold: '#FDF3D1',

	// Text
	textPrimary: '#1A1A1A',
	textSecondary: '#5A5A5A',
	textMuted: '#8A8A8A',

	// Status
	success: '#2D6A4F',
	error: '#C62828',
	warning: '#E8A923',
	info: '#1565C0',

	// Borders
	border: '#E0DDD5',
	borderLight: '#F0EDE5',

	// Map
	mapAccent: '#D4A017',
	polygonFill: 'rgba(45, 106, 79, 0.2)',
	polygonStroke: '#2D6A4F',
};

export const STEPS = [
	{
		label: 'Información Básica',
		description: 'Nombre, dirección y descripción',
	},
	{
		label: 'Ubicación y Polígono',
		description: 'Dibuja o sube los límites',
	},
	{
		label: 'Características',
		description: 'Detalles del terreno',
	},
	{
		label: 'Documentos e Imágenes',
		description: 'Archivos de soporte',
	},
];

export const USO_SUELO_OPTIONS = [
	{ value: 'Residencial', label: 'Residencial' },
	{ value: 'Comercial', label: 'Comercial' },
	{ value: 'Industrial', label: 'Industrial' },
	{ value: 'Agricola', label: 'Agrícola' },
	{ value: 'Recreativo', label: 'Recreativo' },
	{ value: 'Conservacion', label: 'Conservación' },
	{ value: 'Otro', label: 'Otro' },
];

export const TIPO_PROPIEDAD_OPTIONS = [
	{ value: 'Urbano', label: 'Urbano' },
	{ value: 'Rural', label: 'Rural' },
	{ value: 'Industrial', label: 'Industrial' },
];

export const TOPOGRAFIA_OPTIONS = [
	{ value: 'Plano', label: 'Plano' },
	{ value: 'Ligera pendiente', label: 'Ligera pendiente' },
	{ value: 'Pendiente moderada', label: 'Pendiente moderada' },
	{ value: 'Irregular', label: 'Irregular' },
	{ value: 'Montañoso', label: 'Montañoso' },
];

export const SERVICIOS_OPTIONS = [
	{ value: 'Agua potable', label: 'Agua potable', icon: 'water' },
	{ value: 'Electricidad', label: 'Electricidad', icon: 'electric' },
	{ value: 'Drenaje y alcantarillado', label: 'Drenaje y alcantarillado', icon: 'drain' },
	{ value: 'Alumbrado público', label: 'Alumbrado público', icon: 'light' },
	{ value: 'Pavimentación y aceras', label: 'Pavimentación y aceras', icon: 'road' },
	{ value: 'Recolección de basura', label: 'Recolección de basura', icon: 'trash' },
	{ value: 'Accesibilidad', label: 'Accesibilidad', icon: 'access' },
	{ value: 'Transporte', label: 'Transporte', icon: 'bus' },
];
