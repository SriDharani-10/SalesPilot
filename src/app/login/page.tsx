import LoginForm from '@/components/LoginForm';
import { isSupabaseConfigured } from '@/lib/config';

export default function LoginPage() {
  return <LoginForm demoMode={!isSupabaseConfigured()} />;
}
