import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';

export default function AccessDenied() {
  const router = useRouter();

  return (
    <div style={styles.container}>
      <LockIcon style={styles.icon} />
      <h1 style={styles.title}>Access Denied</h1>
      <p style={styles.message}>You do not have permission to view this page.</p>
      <Button
        variant="contained"
        color="primary"
        onClick={() => router.push(process.env.HOME_URL)}
        style={styles.button}
      >
        Go to Home
      </Button>
    </div>
  );
}

// Inline styles
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    textAlign: 'center',
  },
  icon: {
    fontSize: 80,
    color: '#d32f2f',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: '10px',
  },
  message: {
    fontSize: '1.2rem',
    marginBottom: '20px',
  },
  button: {
    fontSize: '1rem',
    padding: '10px 20px',
  },
};
