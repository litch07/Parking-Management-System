import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { BookOpen } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      addToast('Logged in successfully', 'success');
      // Redirect to the originally requested page, or default based on role
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    } else {
      addToast(result.message || 'Login failed. Please try again.', 'error');
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-brand-bg">
      {/* Visual Brand Panel - Hidden on small screens */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-blue flex-col justify-center items-center text-white p-12 relative overflow-hidden">
        {/* Decorative background circle */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 text-center space-y-6 max-w-lg">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white shadow-lg">
            <BookOpen className="h-12 w-12" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">BRAC University Parking</h1>
          <p className="text-lg text-white/80">
            A centralized system for students, faculty, and staff to manage parking permits, reservations, and citations.
          </p>
        </div>
      </div>

      {/* Login Form Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left space-y-2">
            {/* Show logo on mobile only */}
            <div className="mx-auto lg:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue lg:hidden mb-4">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-brand-ink">Welcome back</h2>
            <p className="text-brand-silver">Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@bracu.ac.bd"
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <Button type="submit" className="w-full" isLoading={isLoading} size="lg">
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-brand-silver">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-brand-blue hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
