import { Navigate } from 'react-router-dom';
import { getUsuarioSesion } from '../utils/session';

const ProtectedRoute = ({ children }) => {
    if (!getUsuarioSesion()) {
        return <Navigate to="/" replace />;
    }
    return children;
};

export default ProtectedRoute;
