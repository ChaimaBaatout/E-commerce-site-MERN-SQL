import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <form className="form" onSubmit={submit}>
      <h1>Inscription</h1>
      <label>Nom<input required value={form.name} onChange={set('name')} /></label>
      <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
      <label>Mot de passe<input type="password" required minLength={6} value={form.password} onChange={set('password')} /></label>
      {error && <p className="error">{error}</p>}
      <button>Créer mon compte</button>
      <p>Déjà inscrit ? <Link to="/login">Connectez-vous</Link></p>
    </form>
  );
}
