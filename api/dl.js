const { insideRoot, configured } = require('./_drive');

module.exports = async (req, res) => {
  try {
    if (!configured()) return res.status(500).end('not configured');
    const id = String(req.query.id || '');
    if (!/^[\w-]{10,100}$/.test(id)) return res.status(400).end('bad id');
    if (!(await insideRoot(id))) return res.status(404).end('not found');
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`);
  } catch (e) {
    res.status(500).end('server error');
  }
};
