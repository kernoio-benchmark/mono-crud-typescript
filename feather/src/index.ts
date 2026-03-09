import express from 'express';
import { Sequelize, DataTypes, Model } from 'sequelize';

const sequelize = new Sequelize(process.env.DATABASE_URL!, { dialect: 'postgres', logging: false });

// Define Item model
class Item extends Model {}
Item.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { sequelize, tableName: 'items', timestamps: false });

// Simple service wrapping Sequelize
class ItemService {
  async find() { return Item.findAll({ order: [['id', 'ASC']] }); }
  async get(id: number) {
    const item = await Item.findByPk(id);
    if (!item) throw new Error('NOT_FOUND');
    return item;
  }
  async create(data: { name: string; description?: string }) {
    if (!data.name) throw new Error('BAD_REQUEST');
    return Item.create({ name: data.name, description: data.description ?? null });
  }
  async update(id: number, data: { name: string; description?: string }) {
    const item = await Item.findByPk(id);
    if (!item) throw new Error('NOT_FOUND');
    await item.update({ name: data.name, description: data.description ?? null });
    return item;
  }
  async remove(id: number) {
    const item = await Item.findByPk(id);
    if (!item) throw new Error('NOT_FOUND');
    await item.destroy();
    return item;
  }
}

async function start() {
  await sequelize.sync();

  const app = express();
  app.use(express.json());

  // Health endpoint
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // Wire up the service and manually add routes for standard REST behavior
  const svc = new ItemService();

  app.get('/items', async (_req, res) => {
    const items = await svc.find();
    res.json(items);
  });
  app.post('/items', async (req, res) => {
    try {
      const item = await svc.create(req.body);
      res.status(201).json(item);
    } catch (e: any) {
      if (e.message === 'BAD_REQUEST') return res.status(400).json({ error: 'name is required' });
      res.status(500).json({ error: 'internal error' });
    }
  });
  app.get('/items/:id', async (req, res) => {
    try {
      const item = await svc.get(Number(req.params.id));
      res.json(item);
    } catch { res.status(404).json({ error: 'not found' }); }
  });
  app.put('/items/:id', async (req, res) => {
    try {
      const item = await svc.update(Number(req.params.id), req.body);
      res.json(item);
    } catch { res.status(404).json({ error: 'not found' }); }
  });
  app.delete('/items/:id', async (req, res) => {
    try {
      await svc.remove(Number(req.params.id));
      res.status(204).send();
    } catch { res.status(404).json({ error: 'not found' }); }
  });

  app.listen(3000, () => console.log('Server running on port 3000'));
}

start().catch(console.error);
