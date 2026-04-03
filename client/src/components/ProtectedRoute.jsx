import { Navigate } from 'react-router-dom';
const ProtectedRoute = ({ children }) => {
    const usuario = localStorage.getItem('usuario_activo');
    if (!usuario) {
        return <Navigate to="/" replace />;
    }
    return children;
};

export default ProtectedRoute;