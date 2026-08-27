// /api/getCurrentUser.js

export default function handler(req, res) {
  const tasmacCookie = req.cookies.TASMAC;

  if (!tasmacCookie) {
    return res.status(401).json({ error: 'User not found' });
  }

  return res.status(200).json({ tasmacCookie });
}
