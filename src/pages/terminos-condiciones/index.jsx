import React from "react";
import {
    Container,
    Typography,
    Box,
    Paper,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
} from "@mui/material";
import CircleIcon from '@mui/icons-material/Circle';

import Layout from "../../layouts/layout";
import LandoraFooter from "../../components/footer";

const TerminosCondiciones = () => {
    return (
        <>
            <Layout />
            
            <Container maxWidth="md">
                <Box sx={{ py: 6 }}>
                    <Paper sx={{ p: 4, borderRadius: 3 }} elevation={3}>
                        {/* Título */}
                        <Typography color="primary.main" variant="h3" fontWeight="bold" gutterBottom>
                            Términos y Condiciones
                        </Typography>

                        <Typography variant="body2" color="primary.main" gutterBottom align="left">
                            Agosto 2025
                        </Typography>

                        <Divider sx={{ my: 3 }} />

                        {/* Intro */}
                        <Typography paragraph align="left">
                            Al acceder y utilizar esta plataforma, aceptas cumplir con los
                            presentes Términos y Condiciones. Te recomendamos leerlos
                            detenidamente antes de hacer uso de nuestros servicios. Si no estás
                            de acuerdo con alguno de estos términos, por favor abstente de
                            utilizar la plataforma.
                        </Typography>

                        {/* Objetivo */}
                        <Typography variant="h6" gutterBottom align="left" color="secondary">
                            Objeto de la Plataforma
                        </Typography>

                        <Typography paragraph align="left">
                            El objetivo de esta plataforma digital denominada Landora es:
                        </Typography>

                        <List dense>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="La administración y visualización de terrenos propios del usuario." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="La oferta de cursos para la formación y certificación de asesores inmobiliarios en Yucatán." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="La difusión de noticias, artículos y contenido informativo relacionado con la venta y administración de terrenos en México." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                        </List>

                        <Typography paragraph align="left">
                            El acceso y uso de Landora implica la aceptación plena y sin reservas
                            de estos términos.
                        </Typography>

                        {/* Funcionalidades */}
                        <Typography variant="h6" color="secondary" gutterBottom align="left">
                            Funcionalidades
                        </Typography>

                        <Typography paragraph align="left">
                            Landora pone a disposición de sus usuarios las siguientes
                            funcionalidades:
                        </Typography>

                        <List dense>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Registro, carga, gestión y visualización de terrenos, documentos, medidas, ubicación y fotografías." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Acceso a cursos en línea para la formación y certificación de asesores inmobiliarios." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Acceso a noticias, artículos y contenido informativo del sector." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Herramientas de administración de cuenta y configuración personal." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                        </List>

                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }} align="left">
                            *Algunos productos o servicios pueden requerir un pago para su acceso o
                            visualización.
                        </Typography>

                        {/* Uso de la plataforma */}
                        <Typography variant="h6" color="secondary" gutterBottom sx={{ mt: 4 }} align="left">
                            Uso de la Plataforma
                        </Typography>

                        <List dense>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Para acceder a determinadas funciones es necesario registrarse proporcionando información veraz, completa y actualizada." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="El usuario es responsable de la confidencialidad de sus credenciales y de toda actividad que se realice desde su cuenta." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Landora podrá suspender o eliminar cuentas que incumplan estos términos o hagan uso fraudulento de la plataforma." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="En caso de autorización expresa, Landora podrá utilizar datos de forma anonimizada para estadísticas, análisis de mercado y dashboards." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                        </List>

                        {/* Contenido */}
                        <Typography variant="h6" color="secondary" gutterBottom sx={{ mt: 4 }} align="left">
                            Contenido del Usuario
                        </Typography>

                        <List dense>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="El usuario garantiza que la información y documentos cargados son legítimos y veraces." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Queda prohibido subir contenido ilegal, fraudulento u ofensivo." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                            <ListItem>
                                <ListItemIcon>
                                    <CircleIcon style={{ height: 10, color: 'black' }} />
                                </ListItemIcon>
                                <ListItemText primary="Landora podrá eliminar contenido que considere inapropiado." sx={{ marginLeft: '-20px' }}/>
                            </ListItem>
                        </List>

                        {/* Propiedad intelectual */}
                        <Typography variant="h6" color="secondary" gutterBottom sx={{ mt: 4 }} align="left">
                            Propiedad Intelectual
                        </Typography>

                        <Typography paragraph align="left">
                            El contenido original de Landora está protegido por derechos de autor.
                            El usuario podrá utilizarlo únicamente para fines personales o dentro
                            de la plataforma.
                        </Typography>

                        <Typography paragraph align="left">
                            Queda prohibida la reproducción o distribución sin autorización
                            previa.
                        </Typography>

                        {/* Responsabilidad */}
                        <Typography variant="h6" color="secondary" gutterBottom sx={{ mt: 4 }} align="left">
                            Responsabilidad
                        </Typography>

                        <Typography paragraph align="left">
                            La plataforma se proporciona "tal cual", sin garantías de
                            funcionamiento ininterrumpido.
                        </Typography>

                        <Typography paragraph align="left">
                            Landora no se hace responsable por daños derivados del uso o
                            imposibilidad de uso del servicio.
                        </Typography>

                        {/* Pagos */}
                        <Typography variant="h6" color="secondary" gutterBottom sx={{ mt: 4 }} align="left">
                            Pagos y Servicios
                        </Typography>

                        <Typography paragraph align="left">
                            Cuando un servicio sea de pago, las condiciones se mostrarán antes de
                            la contratación.
                        </Typography>

                        <Typography paragraph align="left">
                            Las políticas de reembolso estarán sujetas a la legislación aplicable.
                        </Typography>

                        {/* Privacidad */}
                        <Typography variant="h6" color="secondary" gutterBottom sx={{ mt: 4 }} align="left">
                            Privacidad
                        </Typography>

                        <Typography paragraph align="left">
                            Landora recopila y utiliza datos personales conforme a su Política de
                            Privacidad.
                        </Typography>

                        <Typography paragraph align="left">
                            El usuario podrá ejercer sus derechos conforme a la ley vigente.
                        </Typography>

                        {/* Final */}
                        <Divider sx={{ my: 4 }} />

                        <Typography paragraph align="left">
                            Landora podrá modificar estos términos en cualquier momento,
                            notificando oportunamente a los usuarios.
                        </Typography>

                        <Typography paragraph align="left">
                            El uso continuado de la plataforma implica la aceptación de dichos
                            cambios.
                        </Typography>

                        <Typography paragraph align="left">
                            Estos términos se rigen por las leyes del país donde Landora tiene su
                            sede legal.
                        </Typography>

                        <Typography paragraph align="left">
                            Para cualquier duda, puedes contactarnos en:
                            <strong> contacto@landora.com</strong>
                        </Typography>
                    </Paper>
                </Box>
            </Container>

            <LandoraFooter />
        </>
    );
};

export default TerminosCondiciones;