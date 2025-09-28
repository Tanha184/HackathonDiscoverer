import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Zap, Bell, Plus } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function Header() {
  const [location] = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Submit Event', href: '/submit' },
    { name: 'Alerts', href: '/alerts' },
    { name: 'About', href: '#' },
  ];

  const isActive = (href: string) => location === href;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">HackDiscover</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`font-medium transition-colors hover:text-primary ${
                  isActive(item.href) ? 'text-primary' : 'text-muted-foreground'
                }`}
                data-testid={`link-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                {item.name}
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                href="/admin"
                className={`font-medium transition-colors hover:text-primary ${
                  location.startsWith('/admin') ? 'text-primary' : 'text-muted-foreground'
                }`}
                data-testid="link-admin"
              >
                Admin
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <Link href="/alerts">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex" data-testid="button-subscribe">
                <Bell className="w-4 h-4 mr-2" />
                Subscribe
              </Button>
            </Link>
            
            <Link href="/submit">
              <Button size="sm" data-testid="button-submit-event">
                <Plus className="w-4 h-4 mr-2" />
                Submit Event
              </Button>
            </Link>

            {isAuthenticated && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={logout}
                data-testid="button-logout"
              >
                Logout
              </Button>
            )}
            
            {/* Mobile menu button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <div className="flex flex-col space-y-4 mt-8">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`text-lg font-medium transition-colors hover:text-primary ${
                        isActive(item.href) ? 'text-primary' : 'text-muted-foreground'
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid={`mobile-link-${item.name.toLowerCase().replace(' ', '-')}`}
                    >
                      {item.name}
                    </Link>
                  ))}
                  {isAuthenticated && (
                    <Link
                      href="/admin"
                      className={`text-lg font-medium transition-colors hover:text-primary ${
                        location.startsWith('/admin') ? 'text-primary' : 'text-muted-foreground'
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-admin"
                    >
                      Admin
                    </Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
