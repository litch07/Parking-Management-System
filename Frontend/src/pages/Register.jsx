import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';
import { BookOpen } from 'lucide-react';
import { authService } from '../services/authService';

const Register = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'student',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    if (formData.password.length < 6) {
      addToast('Password must be at least 6 characters.', 'error');
      return;
    }

    setIsLoading(true);

    try {
      // Exclude confirmPassword from the payload
      const { confirmPassword, ...payload } = formData;
      await authService.register(payload);
      
      addToast('Registration successful! Please sign in.', 'success');
      navigate('/login');
    } catch (error) {
      addToast(error.response?.data?.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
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
          <h1 className="text-4xl font-bold tracking-tight">Join BRACU Parking</h1>
          <p className="text-lg text-white/80">
            Create an account to manage your parking permits, reserve slots, and view your parking records.
          </p>
        </div>
      </div>

      {/* Register Form Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-8 py-8">
          <div className="text-center lg:text-left space-y-2">
            {/* Show logo on mobile only */}
            <div className="mx-auto lg:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue lg:hidden mb-4">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-brand-ink">Create an account</h2>
            <p className="text-brand-silver">Enter your details to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Input
                label="Full Name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="user@bracu.ac.bd"
                required
              />
              <Input
                label="Phone Number"
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="01xxxxxxxxx"
              />
              <Select
                label="Role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="staff">Staff</option>
                <option value="visitor">Visitor</option>
              </Select>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full" isLoading={isLoading} size="lg">
              Register
            </Button>
          </form>

          <p className="text-center text-sm text-brand-silver">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-brand-blue hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
