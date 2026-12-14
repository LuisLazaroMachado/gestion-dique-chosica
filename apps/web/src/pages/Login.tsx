import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Alert, Button, Center, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core';
import { useAuth } from '../auth';
import { ApiError } from '../api';

// Cuenta pública de demostración (opcional). Se define al compilar la web, por ejemplo en Render:
// VITE_DEMO_EMAIL y VITE_DEMO_PASSWORD. Si faltan, el botón de visitante no aparece.
const DEMO_EMAIL = (import.meta.env.VITE_DEMO_EMAIL as string | undefined) ?? '';
const DEMO_PASSWORD = (import.meta.env.VITE_DEMO_PASSWORD as string | undefined) ?? '';

export function LoginPage() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const signIn = async (mail: string, pass: string) => {
    setBusy(true); setError(null);
    try { await login(mail, pass); } catch (err) { setError(err instanceof ApiError ? err.full : (err as Error).message); }
    setBusy(false);
  };
  const submit = (e: React.FormEvent) => { e.preventDefault(); void signIn(email, password); };

  return (
    <Center mih="100vh" bg="gray.1" p="md">
      <Paper withBorder shadow="md" p="xl" w={420} component="form" onSubmit={submit}>
        <Stack>
          <Center><img src="/favicon.svg" width={56} alt="" /></Center>
          <Title order={2} ta="center">Priori Dique Chosica</Title>
          <Text c="dimmed" size="sm" ta="center">
            Gestión de inspecciones, priorización e intervenciones de estructuras de protección en Lurigancho-Chosica.
          </Text>
          {error && <Alert color="red">{error}</Alert>}
          <TextInput label="Correo" type="email" required value={email} onChange={(e) => setEmail(e.currentTarget.value)} autoComplete="username" />
          <PasswordInput label="Contraseña" required value={password} onChange={(e) => setPassword(e.currentTarget.value)} autoComplete="current-password" />
          <Button type="submit" loading={busy}>Ingresar</Button>
          {DEMO_EMAIL && DEMO_PASSWORD && (
            <Paper withBorder p="sm" bg="blue.0">
              <Stack gap={6}>
                <Text size="sm" fw={600}>¿Solo quieres ver el sistema?</Text>
                <Button variant="light" loading={busy} onClick={() => void signIn(DEMO_EMAIL, DEMO_PASSWORD)}>
                  Entrar como visitante
                </Button>
                <Text size="xs" c="dimmed">
                  Cuenta de demostración: {DEMO_EMAIL} · contraseña: {DEMO_PASSWORD}. Los datos son de prueba.
                </Text>
                <Text size="xs" c="dimmed">
                  El servidor gratuito puede tardar hasta un minuto en despertar la primera vez.
                </Text>
              </Stack>
            </Paper>
          )}
          <Text size="xs" c="dimmed" ta="center">
            Herramienta de apoyo a la decisión humana. No certifica seguridad estructural ni emite alertas oficiales.
          </Text>
        </Stack>
      </Paper>
    </Center>
  );
}
