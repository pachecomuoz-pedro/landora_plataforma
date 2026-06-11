import React from 'react';
import { useNavigate } from 'react-router-dom';
import ModalTipoEvaluo from './ModalTipoEvaluo';

/**
 * EvaluoFlow — Modal inicial de selección de tipo de evalúo.
 * Al elegir una opción navega a la ruta correspondiente como página nueva.
 *
 * Props:
 *   open      {bool}
 *   onClose   {func}
 *   idTerreno {number}
 *
 * Uso en DetallesTerreno.jsx:
 *   <EvaluoFlow open={evaluoOpen} onClose={() => setEvaluoOpen(false)} idTerreno={terreno.id} />
 */
const EvaluoFlow = ({ open, onClose, idTerreno }) => {
    const navigate = useNavigate();

    const handleSelectCertificado = () => {
        onClose();
        navigate(`/propietario/terreno/${idTerreno}/evaluo/valuadores`);
    };

    const handleSelectRapida = () => {
        onClose();
        navigate(`/propietario/terreno/${idTerreno}/evaluo/rapida`);
    };

    return (
        <ModalTipoEvaluo
            open={open}
            onClose={onClose}
            onSelectCertificado={handleSelectCertificado}
            onSelectRapida={handleSelectRapida}
            idTerreno={idTerreno}
        />
    );
};

export default EvaluoFlow;