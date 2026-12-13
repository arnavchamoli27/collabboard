import { useCallback, useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { io } from 'socket.io-client';
import { api, values } from './api.js';

export default function Board({ id, onBack }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => api(`/boards/${id}`).then(setData).catch(onBack), [id]);
  useEffect(() => {
    const socket = io({ auth: { token: localStorage.getItem('token') } });
    socket.on('connect', () => { socket.emit('board:join', id); load(); });
    socket.on('board:changed', load);
    load();
    return () => socket.disconnect();
  }, [id, load]);

  if (!data) return <main className="panel">Loading board…</main>;
  const { board, cards, role } = data;
  const canEdit = role !== 'viewer';
  const inList = (list) => cards.filter((c) => c.list === list).sort((a, b) => a.order - b.order);

  const send = async (path, method, body) => {
    setError('');
    try { await api(`/boards/${id}${path}`, method, body); } catch (e) { setError(e.message); }
    await load();
  };
  const add = (path, extra) => (e) => { const form = e.target; send(path, 'POST', { ...values(e), ...extra }); form.reset(); };

  const onDragEnd = ({ draggableId, source, destination }) => {
    if (!destination) return;
    const moved = { ...cards.find((c) => c._id === draggableId), list: destination.droppableId };
    const target = inList(destination.droppableId).filter((c) => c._id !== draggableId);
    target.splice(destination.index, 0, moved);
    const next = target.map((c, order) => ({ ...c, order }));
    setData({ ...data, cards: [...cards.filter((c) => c._id !== draggableId && c.list !== destination.droppableId), ...next] });
    send(`/cards/${draggableId}/move`, 'PUT', { list: destination.droppableId, index: destination.index });
  };

  return (
    <div className="board">
      <header>
        <button onClick={onBack}>All boards</button>
        <h1>{board.title}</h1>
        {role === 'owner' && <button onClick={() => confirm('Delete this board?') && send('', 'DELETE')}>Delete board</button>}
      </header>
      {error && <p role="alert">{error}</p>}
      <details>
        <summary>Members ({board.members.length})</summary>
        {board.members.map((m) => (
          <p key={m.user._id}>{m.user.name}, {m.role}{' '}
            {role === 'owner' && m.role !== 'owner' && <button onClick={() => send(`/members/${m.user._id}`, 'DELETE')}>Remove</button>}
          </p>
        ))}
        {role === 'owner' && (
          <form onSubmit={add('/members')}>
            <input name="email" type="email" placeholder="Teammate’s email" required />
            <select name="role"><option value="editor">Editor</option><option value="viewer">Viewer</option></select>
            <button>Add member</button>
          </form>
        )}
      </details>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="lists">
          {board.lists.map((list) => (
            <section key={list._id}>
              <h2>{list.title}{canEdit && <button className="link" aria-label={`Delete ${list.title}`} onClick={() => confirm('Delete this list and its cards?') && send(`/lists/${list._id}`, 'DELETE')}>×</button>}</h2>
              <Droppable droppableId={list._id}>
                {(p) => (
                  <div className="cards" ref={p.innerRef} {...p.droppableProps}>
                    {inList(list._id).map((card, i) => (
                      <Draggable key={card._id} draggableId={card._id} index={i} isDragDisabled={!canEdit}>
                        {(d) => (
                          <article ref={d.innerRef} {...d.draggableProps} {...d.dragHandleProps} onClick={() => setEditing(card)}>
                            {card.title}
                            {card.description && <small>{card.description}</small>}
                          </article>
                        )}
                      </Draggable>
                    ))}
                    {p.placeholder}
                  </div>
                )}
              </Droppable>
              {canEdit && <form onSubmit={add('/cards', { list: list._id })}><input name="title" placeholder="Card title" required /><button>Add</button></form>}
            </section>
          ))}
          {canEdit && <section><form onSubmit={add('/lists')}><input name="title" placeholder="List name" required /><button>Add list</button></form></section>}
        </div>
      </DragDropContext>
      {editing && canEdit && (
        <div className="overlay">
          <form className="stack panel" onSubmit={(e) => { send(`/cards/${editing._id}`, 'PATCH', values(e)); setEditing(null); }}>
            <input name="title" defaultValue={editing.title} required />
            <textarea name="description" rows="5" maxLength="2000" placeholder="Description" defaultValue={editing.description} />
            <button>Save card</button>
            <button type="button" onClick={() => { send(`/cards/${editing._id}`, 'DELETE'); setEditing(null); }}>Delete card</button>
            <button type="button" className="link" onClick={() => setEditing(null)}>Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
}
