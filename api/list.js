const { drive, resolve, FOLDER, configured } = require('./_drive');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
  try {
    if (!configured()) return res.status(500).json({ error: 'not configured' });
    const slug = String(req.query.slug || '');
    const sub = String(req.query.path || '');
    if (!slug || slug.length > 100) return res.status(400).json({ error: 'bad slug' });
    const id = await resolve(slug, sub);
    if (!id) return res.status(404).json({ error: 'not found' });
    const d = await drive('files', {
      q: `'${id}' in parents and trashed=false`,
      fields: 'files(id,name,mimeType,size)', pageSize: 1000, orderBy: 'name',
    });
    const folders = d.files.filter(f => f.mimeType === FOLDER).map(f => f.name);
    const files = d.files.filter(f => f.mimeType !== FOLDER && f.size)
      .map(f => ({ id: f.id, name: f.name, size: Number(f.size) }));
    res.status(200).json({ folders, files });
  } catch (e) {
    res.status(500).json({ error: 'server error' });
  }
};
