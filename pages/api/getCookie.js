// /api/getCookie.js

export default function handler(req, res) {
  const tasmacCookie = req.cookies.TASMAC;
//   console.log('cookies data:', tasmacCookie);

  if (!tasmacCookie) {
    return res.status(401).json({ error: 'Session expired' });
  }

  return res.status(200).json({ tasmacCookie });
}
