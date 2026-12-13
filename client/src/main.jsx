import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, values } from './api.js';
import Board from './Board.jsx';
import './styles.css';

function Auth() {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    try {
      const { token, user } = await api(`/auth/${signup ? 'register' : 'login'}`, 'POST', values(e));
      localStorage.setItem('token', token);
      localStorage.setItem('name', user.name);
      location.reload();
    } catch (err) { setError(err.message); }
  };
  return (
    <main className="panel">
      <h1>CollabBoard</h1>
      <p>Plan work together and see changes as they happen.</p>
      <form className="stack" onSubmit={submit}>
        {signup && <input name="name" placeholder="Name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={8} required />
        <button>{signup ? 'Create account' : 'Log in'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <button className="link" onClick={() => setSignup(!signup)}>{signup ? 'I already have an account' : 'Create an account'}</button>
    </main>
  );
}

function Home() {
  const [boards, setBoards] = useState([]);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/boards').then(setBoards).catch((e) => setError(e.message));
  useEffect(() => { if (!open) load(); }, [open]);
  if (open) return <Board id={open} onBack={() => setOpen(null)} />;
  const create = async (e) => {
    const form = e.target;
    try { setOpen((await api('/boards', 'POST', values(e)))._id); form.reset(); }
    catch (err) { setError(err.message); }
  };
  return (
    <main className="panel">
      <h1>{localStorage.getItem('name')}’s boards</h1>
      <form onSubmit={create}><input name="title" placeholder="New board name" required /><button>Create board</button></form>
      {error && <p role="alert">{error}</p>}
      {!boards.length && <p>Create your first board to start adding cards.</p>}
      <div className="stack">{boards.map((b) => <button className="tile" key={b._id} onClick={() => setOpen(b._id)}>{b.title}</button>)}</div>
      <button className="link" onClick={() => { localStorage.clear(); location.reload(); }}>Log out</button>
    </main>
  );
}

createRoot(document.getElementById('root')).render(localStorage.getItem('token') ? <Home /> : <Auth />);
