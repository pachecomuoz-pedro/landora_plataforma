import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function AnalyticsTracker() {
    const location = useLocation();

    useEffect(() => {
        window.gtag('config', 'G-V8W9QL176N', {
            page_path: location.pathname,
        });
    }, [location]);

    return null;
}