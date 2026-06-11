import { useRef, forwardRef, useImperativeHandle, useState } from "react";
import {
	Box,
	Typography,
	IconButton,
	Tooltip,
} from "@mui/material";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

const MAX_IMAGES = 6;

const PasoImagenes = forwardRef(({ formData, updateForm, COLORS }, ref) => {
	const [error, setError] = useState("");
	const inputRef = useRef(null);
	const images = formData.imagenes || [];

	useImperativeHandle(ref, () => ({
		validate: () => {
			if (images.length === 0) {
				setError("Se requiere al menos una imagen del terreno*");
				return false;
			}
			setError("");
			return true;
		},
	}));

	const handleAdd = (e) => {
		const files = Array.from(e.target.files || []);
		const remaining = MAX_IMAGES - images.length;
		const toAdd = files.slice(0, remaining).map((file) => ({
			file,
			preview: URL.createObjectURL(file),
			name: file.name,
		}));
		updateForm("imagenes", [...images, ...toAdd]);
		if (inputRef.current) inputRef.current.value = "";
		setError("");
	};

	const handleRemove = (index) => {
		const img = images[index];
		if (img?.preview?.startsWith('blob:')) {
			URL.revokeObjectURL(img.preview);   // solo blobs locales
		}
		updateForm('imagenes', images.filter((_, i) => i !== index));
	};

	const slots = Array.from({ length: MAX_IMAGES }, (_, i) => images[i] || null);

	return (
		<Box>
			{/* Header */}
			<Box sx={{ mb: 3 }}>
				<Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
					<Box sx={{
						display: "flex", alignItems: "center", justifyContent: "center",
						width: 36, height: 36, borderRadius: 2,
						bgcolor: `${COLORS.primary}15`, color: COLORS.primary,
					}}>
						<PhotoLibraryIcon sx={{ fontSize: 20 }} />
					</Box>
					<Typography variant="h6" sx={{
						fontWeight: 700, color: COLORS.textPrimary,
						fontSize: { xs: "1.1rem", md: "1.25rem" },
					}}>
						Imágenes del Terreno
					</Typography>
				</Box>
				<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.875rem", ml: 6.5 }}>
					Suba fotografías de su terreno (máximo {MAX_IMAGES} imágenes)
				</Typography>
			</Box>

			{/* Counter */}
			<Box sx={{
				display: "flex", alignItems: "center", justifyContent: "space-between",
				mb: 2, px: 0.5,
			}}>
				<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.85rem" }}>
					<strong style={{ color: COLORS.primary }}>{images.length}</strong> de {MAX_IMAGES} imágenes
				</Typography>
				{images.length < MAX_IMAGES && (
					<Typography
						onClick={() => inputRef.current?.click()}
						sx={{
							color: COLORS.primary, fontWeight: 600,
							fontSize: "0.85rem", cursor: "pointer",
							"&:hover": { textDecoration: "underline" },
						}}
					>
						+ Agregar imagen
					</Typography>
				)}
			</Box>

			<input
				ref={inputRef}
				type="file"
				accept="image/*"
				multiple
				onChange={handleAdd}
				style={{ display: "none" }}
			/>

			{error && (
				<Box sx={{
					mt: 2, p: 1.5, borderRadius: 2, mb: 2,
					bgcolor: `${COLORS.error}08`,
					border: `1px solid ${COLORS.error}30`,
					display: "flex", alignItems: "center", gap: 1,
				}}>
					<Typography sx={{ color: "error.main", fontSize: "0.82rem", fontWeight: 500 }}>
						⚠ {error}
					</Typography>
				</Box>
			)}

			{/* Image grid */}
			<Box sx={{
				display: "grid",
				gridTemplateColumns: {
					xs: "repeat(2, 1fr)",
					sm: "repeat(3, 1fr)",
				},
				gap: 2,
			}}>
				{slots.map((img, index) => (
					<Box
						key={index}
						onClick={() => !img && images.length < MAX_IMAGES && inputRef.current?.click()}
						sx={{
							position: "relative",
							aspectRatio: "4/3",
							borderRadius: 2.5,
							overflow: "hidden",
							border: img
								? `2px solid ${COLORS.success}40`
								: error && index === 0
									? `2px dashed ${COLORS.error}`
									: `2px dashed ${COLORS.border}`,
							bgcolor: img ? "transparent"
								: error && index === 0
									? `${COLORS.error}05`
									: "#FAFAF5",
							cursor: img ? "default" : "pointer",
							transition: "all 0.2s",
							"&:hover": img ? {} : {
								borderColor: COLORS.primary,
								bgcolor: `${COLORS.primary}05`,
								transform: "translateY(-2px)",
								boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
							},
						}}
					>
						{img ? (
							<>
								<Box
									component="img"
									src={img.preview}
									alt={img.name}
									sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
								/>

								{/* Badge "Existente" si viene del back */}
								{img.file === null && (
									<Box sx={{
										position: 'absolute', bottom: 6, left: 6,
										bgcolor: 'rgba(26,74,58,0.85)', color: '#fff',
										borderRadius: 99, px: 1, py: 0.2,
										fontSize: '0.65rem', fontWeight: 700,
										letterSpacing: '0.04em',
									}}>
										Guardada
									</Box>
								)}

								{/* Overlay con botón eliminar — igual que antes */}
								<Box sx={{
									position: 'absolute', inset: 0,
									bgcolor: 'rgba(0,0,0,0.4)', opacity: 0,
									transition: 'opacity 0.2s',
									display: 'flex', alignItems: 'center', justifyContent: 'center',
									'&:hover': { opacity: 1 },
								}}>
									<Tooltip title="Eliminar imagen">
										<IconButton
											onClick={(e) => { e.stopPropagation(); handleRemove(index); }}
											sx={{ bgcolor: 'rgba(255,255,255,0.9)', color: COLORS.error, '&:hover': { bgcolor: '#fff' } }}
										>
											<DeleteOutlineIcon />
										</IconButton>
									</Tooltip>
								</Box>

								{/* Número */}
								<Box sx={{
									position: 'absolute', top: 8, left: 8,
									bgcolor: 'rgba(0,0,0,0.6)', color: '#fff',
									width: 24, height: 24, borderRadius: '50%',
									display: 'flex', alignItems: 'center', justifyContent: 'center',
									fontSize: '0.75rem', fontWeight: 700,
								}}>
									{index + 1}
								</Box>
							</>
						) : (
							<Box sx={{
								height: "100%",
								display: "flex", flexDirection: "column",
								alignItems: "center", justifyContent: "center",
								gap: 0.5,
							}}>
								<AddPhotoAlternateIcon sx={{
									fontSize: 32,
									color: COLORS.border,
								}} />
								<Typography sx={{
									color: COLORS.textSecondary,
									fontSize: "0.75rem",
									fontWeight: 500,
								}}>
									Imagen {index + 1}
								</Typography>
							</Box>
						)}
					</Box>
				))}
			</Box>

			{/* Tip */}
			<Box sx={{
				mt: 3, p: 2, borderRadius: 2,
				bgcolor: `${COLORS.accent}12`,
				border: `1px solid ${COLORS.accent}25`,
				display: "flex", gap: 1.5, alignItems: "flex-start",
			}}>
				<InfoOutlinedIcon sx={{ color: COLORS.accent, fontSize: 20, mt: 0.2 }} />
				<Typography sx={{ color: COLORS.textSecondary, fontSize: "0.82rem", lineHeight: 1.6 }}>
					Suba fotos claras que muestren el terreno desde diferentes ángulos.
					Las imágenes ayudan a los compradores e inversionistas a conocer mejor su propiedad.
					Puede agregar fotos de accesos, colindancias, y vistas generales.
				</Typography>
			</Box>
		</Box>
	);
});

export default PasoImagenes;