import { Router } from 'express';
import { Board, Card, User } from './models.js';

const rank = { viewer: 0, editor: 1, owner: 2 };
const fail = (res, code, error) => res.status(code).json({ error });
const roleOf = (board, userId) => board.members.find((m) => String(m.user._id ?? m.user) === userId)?.role;

export default function boards(io) {
  const r = Router();
  const changed = (id) => io.to(`board:${id}`).emit('board:changed', String(id));

  const access = (min) => async (req, res, next) => {
    const board = await Board.findById(req.params.id);
    const role = board && roleOf(board, req.userId);
    if (!role) return fail(res, 404, 'Board not found.');
    if (rank[role] < rank[min]) return fail(res, 403, 'You do not have permission to do that.');
    req.board = board; req.role = role; next();
  };
  const done = async (req, res) => { await req.board.save(); changed(req.board.id); res.json({ ok: true }); };

  r.get('/', async (req, res) => res.json(await Board.find({ 'members.user': req.userId }).select('title').sort('-updatedAt')));
  r.post('/', async (req, res) => res.status(201).json(await Board.create({
    title: String(req.body.title ?? ''),
    members: [{ user: req.userId, role: 'owner' }],
    lists: ['To do', 'In progress', 'Done'].map((title) => ({ title }))
  })));

  r.get('/:id', access('viewer'), async (req, res) => {
    await req.board.populate('members.user', 'name email');
    res.json({ board: req.board, role: req.role, cards: await Card.find({ board: req.board.id }).sort('order') });
  });
  r.delete('/:id', access('owner'), async (req, res) => {
    await Card.deleteMany({ board: req.board.id });
    await req.board.deleteOne();
    changed(req.board.id);
    res.json({ ok: true });
  });

  r.post('/:id/members', access('owner'), async (req, res) => {
    const user = await User.findOne({ email: String(req.body.email ?? '').toLowerCase().trim() });
    if (!user) return fail(res, 404, 'No account uses that email. Ask them to sign up first.');
    const role = req.body.role === 'viewer' ? 'viewer' : 'editor';
    const member = req.board.members.find((m) => String(m.user) === user.id);
    if (member?.role === 'owner') return fail(res, 400, 'The owner’s role cannot be changed.');
    if (member) member.role = role; else req.board.members.push({ user: user.id, role });
    await done(req, res);
  });
  r.delete('/:id/members/:userId', access('owner'), async (req, res) => {
    const { userId } = req.params;
    if (userId === req.userId) return fail(res, 400, 'The owner cannot be removed.');
    req.board.members = req.board.members.filter((m) => String(m.user) !== userId);
    io.in(`user:${userId}`).socketsLeave(`board:${req.board.id}`);
    await done(req, res);
  });

  r.post('/:id/lists', access('editor'), async (req, res) => {
    req.board.lists.push({ title: String(req.body.title ?? '') });
    await done(req, res);
  });
  r.delete('/:id/lists/:listId', access('editor'), async (req, res) => {
    const list = req.board.lists.id(req.params.listId);
    if (!list) return fail(res, 404, 'List not found.');
    await Card.deleteMany({ board: req.board.id, list: list.id });
    list.deleteOne();
    await done(req, res);
  });

  r.post('/:id/cards', access('editor'), async (req, res) => {
    const list = req.board.lists.id(req.body.list);
    if (!list) return fail(res, 404, 'List not found.');
    const order = await Card.countDocuments({ list: list.id });
    await Card.create({ board: req.board.id, list: list.id, title: String(req.body.title ?? ''), order });
    await done(req, res);
  });
  r.patch('/:id/cards/:cardId', access('editor'), async (req, res) => {
    const update = {};
    for (const key of ['title', 'description']) if (typeof req.body[key] === 'string') update[key] = req.body[key];
    const card = await Card.findOneAndUpdate({ _id: req.params.cardId, board: req.board.id }, update, { runValidators: true });
    if (!card) return fail(res, 404, 'Card not found.');
    await done(req, res);
  });
  r.delete('/:id/cards/:cardId', access('editor'), async (req, res) => {
    await Card.deleteOne({ _id: req.params.cardId, board: req.board.id });
    await done(req, res);
  });
  r.put('/:id/cards/:cardId/move', access('editor'), async (req, res) => {
    const list = req.board.lists.id(req.body.list);
    const card = await Card.findOne({ _id: req.params.cardId, board: req.board.id });
    if (!list || !card) return fail(res, 404, 'Card or list not found.');
    const cards = await Card.find({ list: list.id, _id: { $ne: card.id } }).sort('order');
    cards.splice(Math.max(0, Number(req.body.index) || 0), 0, card);
    await Card.bulkWrite(cards.map((c, order) => ({ updateOne: { filter: { _id: c._id }, update: { list: list._id, order } } })));
    await done(req, res);
  });
  return r;
}
