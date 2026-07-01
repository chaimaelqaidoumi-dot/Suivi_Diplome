import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const IndexPage = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            const userData = JSON.parse(user);
            const roleRoutes = {
                'ADMIN': '/admin/dashboard',
                'RESPONSABLE_PRESIDENCE': '/responsable/dashboard',
                'VICE_PRESIDENT': '/vp/dashboard',
                'BO_ETABLISSEMENT': '/bo/dashboard',
                'BO_PRESIDENCE': '/presidence/dashboard'
            };
            navigate(roleRoutes[userData.role] || '/dashboard');
        } else {
            // Afficher la landing page
            navigate('/');
        }
    }, [navigate]);

    return null;
};

export default IndexPage;