import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import IconButton from '../UI/IconButton/IconButton';
import { motionTokens, transitionWithA11y } from '../../utils/motion';
import '../../styles/components/auth-card.css';

const AuthLayout = ({ children, title, subtitle }) => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="auth-container">
      <div className="auth-blob auth-blob-1" />
      <div className="auth-blob auth-blob-2" />
      
      <motion.div 
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transitionWithA11y(shouldReduceMotion, 'slow')}
        className="auth-card"
      >
        <div className="auth-header">
          <IconButton 
            icon={<ArrowLeft size={20} />} 
            onClick={() => navigate('/')}
            ariaLabel="Volver al mapa"
            variant="ghost"
            className="auth-back-button"
          />
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>
        {children}
      </motion.div>
    </div>
  );
};

export default AuthLayout;
