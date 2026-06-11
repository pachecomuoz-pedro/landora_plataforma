import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1A4A3A',       // Dark forest green
            light: '#2D6B52',
            dark: '#0F2D22',
            contrastText: '#FAFAF0',
        },
        secondary: {
            main: '#F5A623',       // Warm amber/orange CTA
            light: '#F7BC5A',
            dark: '#D4891A',
            contrastText: '#1A1A1A',
        },
        background: {
            default: '#F4F5E8',    // Warm off-white/cream
            paper: '#FFFFFF',
        },
        text: {
            primary: '#1A1A1A',
            secondary: '#4A5568',
        },
        success: {
            main: '#2D6B52',
        },
        divider: 'rgba(26, 74, 58, 0.12)',
        // Custom tokens available as theme.palette.custom.*
        custom: {
            cream: '#F4F5E8',
            darkGreen: '#1A4A3A',
            midGreen: '#2D6B52',
            amber: '#F5A623',
            cardBg: '#F9FAF0',
            darkSectionBg: '#1A4A3A',
            borderLight: 'rgba(26, 74, 58, 0.15)',
        },
    },

    typography: {
        fontFamily: '"Fraunces", "Georgia", serif',
        fontFamilySans: '"DM Sans", "Helvetica Neue", sans-serif',

        h1: {
            fontFamily: '"Fraunces", "Georgia", serif',
            fontWeight: 700,
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            color: '#1A4A3A',
        },
        h2: {
            fontFamily: '"Fraunces", "Georgia", serif',
            fontWeight: 600,
            fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)',
            lineHeight: 1.15,
            letterSpacing: '-0.015em',
            color: '#1A1A1A',
        },
        h3: {
            fontFamily: '"Fraunces", "Georgia", serif',
            fontWeight: 600,
            fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)',
            lineHeight: 1.25,
            color: '#1A1A1A',
        },
        h4: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontWeight: 700,
            fontSize: '1.25rem',
            letterSpacing: '-0.01em',
        },
        h5: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontWeight: 600,
            fontSize: '1.1rem',
        },
        h6: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontWeight: 600,
            fontSize: '1rem',
        },
        body1: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontSize: '1rem',
            lineHeight: 1.65,
            color: '#4A5568',
        },
        body2: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontSize: '0.875rem',
            lineHeight: 1.6,
            color: '#6B7280',
        },
        subtitle1: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontWeight: 500,
            fontSize: '1rem',
            letterSpacing: '0.01em',
        },
        subtitle2: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontWeight: 500,
            fontSize: '0.8rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
        },
        button: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontWeight: 600,
            letterSpacing: '0.02em',
            textTransform: 'none',
        },
        caption: {
            fontFamily: '"DM Sans", "Helvetica Neue", sans-serif',
            fontSize: '0.75rem',
            color: '#9CA3AF',
        },
    },

    shape: {
        borderRadius: 12,
    },

    spacing: 8, // 1 unit = 8px

    shadows: [
        'none',
        '0 1px 3px rgba(26,74,58,0.06), 0 1px 2px rgba(26,74,58,0.04)',
        '0 4px 6px rgba(26,74,58,0.07), 0 2px 4px rgba(26,74,58,0.05)',
        '0 10px 15px rgba(26,74,58,0.08), 0 4px 6px rgba(26,74,58,0.05)',
        '0 20px 25px rgba(26,74,58,0.10), 0 8px 10px rgba(26,74,58,0.06)',
        '0 25px 50px rgba(26,74,58,0.15)',
        ...Array(19).fill('none'),
    ],

    components: {
        MuiCssBaseline: {
            styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background-color: #F4F5E8; }
      `,
        },

        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 50,
                    // paddingTop: 12,
                    // paddingBottom: 12,
                    paddingLeft: 10,
                    paddingRight: 10,
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                },
                containedPrimary: {
                    backgroundColor: '#1A4A3A',
                    color: '#FAFAF0',
                    boxShadow: 'none',
                    '&:hover': {
                        backgroundColor: '#0F2D22',
                        boxShadow: '0 8px 20px rgba(26,74,58,0.25)',
                        transform: 'translateY(-1px)',
                    },
                },
                containedSecondary: {
                    backgroundColor: '#F5A623',
                    color: '#1A1A1A',
                    boxShadow: 'none',
                    '&:hover': {
                        backgroundColor: '#D4891A',
                        boxShadow: '0 8px 20px rgba(245,166,35,0.35)',
                        transform: 'translateY(-1px)',
                    },
                },
                outlinedPrimary: {
                    borderColor: '#1A4A3A',
                    borderWidth: 2,
                    color: '#1A4A3A',
                    '&:hover': {
                        borderWidth: 2,
                        backgroundColor: 'rgba(26,74,58,0.06)',
                    },
                },
                outlinedSecondary: {
                    borderColor: '#FAFAF0',
                    borderWidth: 2,
                    color: '#FAFAF0',
                    '&:hover': {
                        borderWidth: 2,
                        backgroundColor: 'rgba(250,250,240,0.10)',
                    },
                },
                textPrimary: {
                    color: '#F5A623',
                    fontWeight: 600,
                    padding: '4px 0',
                    '&:hover': {
                        backgroundColor: 'transparent',
                        textDecoration: 'underline',
                    },
                },
            },
        },

        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#F4F5E8',
                    color: '#1A1A1A',
                    boxShadow: 'none',
                    borderBottom: '1px solid rgba(26,74,58,0.08)',
                },
            },
        },

        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    boxShadow: '0 4px 6px rgba(26,74,58,0.07), 0 2px 4px rgba(26,74,58,0.05)',
                    border: '1px solid rgba(26,74,58,0.08)',
                    transition: 'box-shadow 0.22s ease, transform 0.22s ease',
                    '&:hover': {
                        boxShadow: '0 12px 24px rgba(26,74,58,0.12)',
                        transform: 'translateY(-2px)',
                    },
                },
            },
        },

        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                        backgroundColor: '#FFFFFF',
                        '& fieldset': {
                            borderColor: 'rgba(26,74,58,0.2)',
                        },
                        '&:hover fieldset': {
                            borderColor: '#2D6B52',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: '#1A4A3A',
                        },
                    },
                },
            },
        },

        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 50,
                    fontFamily: '"DM Sans", sans-serif',
                    fontWeight: 500,
                    fontSize: '0.75rem',
                    letterSpacing: '0.05em',
                },
                colorPrimary: {
                    backgroundColor: 'rgba(26,74,58,0.1)',
                    color: '#1A4A3A',
                },
            },
        },

        MuiDivider: {
            styleOverrides: {
                root: {
                    borderColor: 'rgba(26,74,58,0.1)',
                },
            },
        },

        MuiLink: {
            styleOverrides: {
                root: {
                    color: '#1A4A3A',
                    fontWeight: 600,
                    textDecorationColor: 'rgba(26,74,58,0.3)',
                    '&:hover': {
                        color: '#F5A623',
                    },
                },
            },
        },

        MuiCssBaseline: {
            styleOverrides: `
                input:-webkit-autofill,
                input:-webkit-autofill:hover,
                input:-webkit-autofill:focus,
                textarea:-webkit-autofill,
                select:-webkit-autofill {
                -webkit-box-shadow: 0 0 0px 1000px #FFFFFF inset !important;
                -webkit-text-fill-color: #1A1A1A !important;
                transition: background-color 5000s ease-in-out 0s;
                }
            `,
        },

        MuiAutocomplete: {
            styleOverrides: {
                paper: {
                    borderRadius: 8,
                    border: '1px solid rgba(26,74,58,0.15)',
                    boxShadow: '0 10px 25px rgba(26,74,58,0.15)',
                },
                option: {
                    fontFamily: '"DM Sans", sans-serif',
                    '&[aria-selected="true"]': {
                        backgroundColor: 'rgba(26,74,58,0.08)',
                    },
                    '&:hover': {
                        backgroundColor: 'rgba(26,74,58,0.12)',
                    },
                },
            },
        },
    },
});

export default theme;