import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Clock, CreditCard, Bell, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Navbar from '../components/layout/Navbar';

const Landing = () => {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-brand-blue text-white py-20 px-6 relative overflow-hidden">
          {/* Abstract background grid */}
          <div className="absolute inset-0 opacity-10" 
               style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
          </div>
          <div className="max-w-6xl mx-auto relative z-10 grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
                Campus Parking, <br className="hidden md:block" /> Simplified.
              </h2>
              <p className="text-lg md:text-xl text-blue-100 max-w-lg">
                The official BRAC University Parking Management System. Seamlessly reserve slots, manage permits, and pay fees online for students, faculty, staff, and visitors.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link to="/login">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto font-semibold">
                    Login to Dashboard
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto bg-blue-700 hover:bg-blue-800 border border-blue-600 font-semibold">
                    Create an Account
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden md:flex justify-center items-center">
              {/* Abstract hero visual tying into parking/zones */}
              <div className="relative w-72 h-72 rounded-2xl bg-white/5 border border-white/20 shadow-2xl p-6 backdrop-blur-sm transform rotate-3">
                <div className="absolute top-0 right-0 p-4 opacity-50">
                  <BookOpen className="w-16 h-16" />
                </div>
                <div className="grid grid-cols-2 gap-4 h-full pt-8">
                  <div className="bg-status-success/20 border-2 border-status-success/50 rounded-lg flex items-center justify-center text-status-success font-bold">A-01</div>
                  <div className="bg-status-danger/20 border-2 border-status-danger/50 rounded-lg flex items-center justify-center text-status-danger font-bold">A-02</div>
                  <div className="bg-status-warning/20 border-2 border-status-warning/50 rounded-lg flex items-center justify-center text-status-warning font-bold">A-03</div>
                  <div className="bg-white/10 border-2 border-white/20 rounded-lg flex items-center justify-center text-white font-bold">A-04</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-6 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-brand-ink mb-4">Everything You Need</h2>
              <p className="text-brand-silver max-w-2xl mx-auto">
                A modern, fully integrated system designed to make parking at BRAC University frictionless and fair.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="border-brand-silver/10 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-brand-blue/10 rounded-lg flex items-center justify-center text-brand-blue mb-4">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <CardTitle>Real-Time Availability</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Check live occupancy across student, faculty, and visitor zones before you even arrive on campus.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-brand-silver/10 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-brand-blue/10 rounded-lg flex items-center justify-center text-brand-blue mb-4">
                    <Clock className="w-6 h-6" />
                  </div>
                  <CardTitle>Advance Reservations</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Secure your parking slot up to a week in advance. Guaranteed parking when you need it most.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-brand-silver/10 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-brand-blue/10 rounded-lg flex items-center justify-center text-brand-blue mb-4">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <CardTitle>Permit Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Apply for, renew, or cancel your long-term parking permits entirely online with digital approvals.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-brand-silver/10 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-brand-blue/10 rounded-lg flex items-center justify-center text-brand-blue mb-4">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <CardTitle>Online Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Pay parking fees and settle any fines instantly through our secure online payment gateway.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-brand-silver/10 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-brand-blue/10 rounded-lg flex items-center justify-center text-brand-blue mb-4">
                    <Bell className="w-6 h-6" />
                  </div>
                  <CardTitle>Smart Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    Receive timely alerts for expiring permits, upcoming reservations, and system announcements.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How it Works / Roles Section */}
        <section className="py-20 px-6 bg-brand-bg">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-brand-ink text-center mb-12">Built for the Campus Community</h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div className="p-6">
                <div className="w-16 h-16 mx-auto bg-brand-blue text-white rounded-full flex items-center justify-center text-xl font-bold mb-6">1</div>
                <h3 className="text-xl font-semibold text-brand-ink mb-3">Register Your Profile</h3>
                <p className="text-brand-silver">
                  Sign up as a student, faculty, staff, or visitor and add your vehicle details to the system.
                </p>
              </div>
              <div className="p-6">
                <div className="w-16 h-16 mx-auto bg-brand-blue text-white rounded-full flex items-center justify-center text-xl font-bold mb-6">2</div>
                <h3 className="text-xl font-semibold text-brand-ink mb-3">Book or Arrive</h3>
                <p className="text-brand-silver">
                  Reserve a slot ahead of time, or simply check live availability and drive into an open zone.
                </p>
              </div>
              <div className="p-6">
                <div className="w-16 h-16 mx-auto bg-brand-blue text-white rounded-full flex items-center justify-center text-xl font-bold mb-6">3</div>
                <h3 className="text-xl font-semibold text-brand-ink mb-3">Park & Pay</h3>
                <p className="text-brand-silver">
                  Check out digitally when you leave and pay your automatically calculated fee online.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-brand-silver/20 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-brand-blue">
            <BookOpen className="w-5 h-5" />
            <span className="font-semibold tracking-tight">BRACU Parking System</span>
          </div>
          <p className="text-sm text-brand-silver text-center md:text-left">
            CSE370 Academic Project &copy; {new Date().getFullYear()} BRAC University.
          </p>
          <div className="flex gap-4 text-sm font-medium">
            <Link to="/login" className="text-brand-silver hover:text-brand-blue transition-colors">Login</Link>
            <Link to="/register" className="text-brand-silver hover:text-brand-blue transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
